import * as vscode from "vscode";

import {
  buildTagCompletionInsertText,
  buildTaglibDirective,
  collectTaglibs,
  findTaglibDirectiveInsertOffset,
  findTagNameAtOffset,
  getBuiltinTaglibDefinitionByUri,
  getBuiltinTaglibDefinitions,
  getTagSpec,
  getTagSpecsForTaglib,
  inferPreferredTaglibDirectiveStyle,
  isJspLikePath,
  localizeText,
  parseTagCompletionContext,
  parseTaglibDirectiveCompletionContext,
  renderTagDocumentation,
  resolveLocale,
  resolveTagCompletionTaglib,
  type BuiltinTaglibDefinition,
  type TagSpec,
  type SupportedLocale,
  type TaglibDirectiveCompletionContext,
} from "./taglib";

const DOCUMENT_SELECTOR: vscode.DocumentSelector = [
  { language: "jsp" },
  { language: "html", scheme: "file", pattern: "**/*.jsp" },
  { language: "html", scheme: "file", pattern: "**/*.jspf" },
  { language: "html", scheme: "file", pattern: "**/*.jspx" },
  { language: "html", scheme: "file", pattern: "**/*.tag" },
  { language: "html", scheme: "file", pattern: "**/*.tagx" },
];

export function activate(context: vscode.ExtensionContext) {
  const completionProvider = vscode.languages.registerCompletionItemProvider(
    DOCUMENT_SELECTOR,
    {
      async provideCompletionItems(document, position) {
        if (!isJspDocument(document)) {
          return [];
        }

        const locale = getCurrentLocale();

        const lineText = document.lineAt(position).text;
        const linePrefix = lineText.slice(0, position.character);
        const directiveContext = parseTaglibDirectiveCompletionContext(linePrefix);
        if (directiveContext) {
          return provideTaglibDirectiveCompletions(directiveContext, position, locale);
        }

        const completionContext = parseTagCompletionContext(linePrefix);
        if (!completionContext) {
          return [];
        }

        const taglibs = await loadTaglibsForDocument(document);
        const typedPrefix = completionContext.typedPrefix;
        const typedTagPart = completionContext.typedTagPart;
        const resolvedTaglib = resolveTagCompletionTaglib(typedPrefix, taglibs);
        if (!resolvedTaglib) {
          return [];
        }

        const taglib = resolvedTaglib.taglib;
        const tagSpecs = getTagSpecsForTaglib(taglib);
        if (tagSpecs.length === 0) {
          return [];
        }

        const replaceStart = position.translate(
          0,
          -(typedPrefix.length + 1 + typedTagPart.length),
        );
        const replaceRange = new vscode.Range(replaceStart, position);

        return tagSpecs.map((tag) => {
          const item = new vscode.CompletionItem(
            `${typedPrefix}:${tag.name}`,
            vscode.CompletionItemKind.Snippet,
          );

          item.range = replaceRange;
          item.filterText = `${typedPrefix}:${tag.name}`;
          item.sortText = `000_${tag.name}`;
          item.detail = resolvedTaglib.shouldInsertDirective
            ? `${typedPrefix}:${tag.name} (${taglib.uri}, ${
                locale === "ko" ? "taglib 지시어 추가" : "adds taglib directive"
              })`
            : `${typedPrefix}:${tag.name} (${taglib.uri})`;
          item.documentation = new vscode.MarkdownString(
            buildTagSummaryDocumentation(taglib, tag, locale),
          );

          item.insertText = new vscode.SnippetString(
            buildTagCompletionInsertText(
              tag,
              typedPrefix,
              completionContext.hasOpeningBracket,
            ),
          );

          if (resolvedTaglib.shouldInsertDirective) {
            item.additionalTextEdits = [
              createMissingTaglibDirectiveEdit(document, taglib.prefix, taglib.uri),
            ];
          }

          return item;
        });
      },
    },
    ":",
    "@",
    ".",
    " ",
    '"',
    "'",
  );

  const hoverProvider = vscode.languages.registerHoverProvider(
    DOCUMENT_SELECTOR,
    {
      async provideHover(document, position) {
        if (!isJspDocument(document)) {
          return undefined;
        }

        const locale = getCurrentLocale();

        const lineText = document.lineAt(position.line).text;
        const tagMatch = findTagNameAtOffset(lineText, position.character);
        if (!tagMatch) {
          return undefined;
        }

        const taglibs = await loadTaglibsForDocument(document);
        const resolvedTaglib = resolveTagCompletionTaglib(tagMatch.prefix, taglibs);
        if (!resolvedTaglib) {
          return undefined;
        }

        const tag = getTagSpec(resolvedTaglib.taglib, tagMatch.tagName);
        if (!tag) {
          return undefined;
        }

        const markdown = new vscode.MarkdownString(
          renderTagDocumentation(
            resolvedTaglib.taglib,
            tag,
            tagMatch.prefix,
            locale,
          ),
        );
        const range = new vscode.Range(
          new vscode.Position(position.line, tagMatch.start),
          new vscode.Position(position.line, tagMatch.end),
        );

        return new vscode.Hover(markdown, range);
      },
    },
  );

  context.subscriptions.push(completionProvider, hoverProvider);
}

export function deactivate() {}

function isJspDocument(document: vscode.TextDocument): boolean {
  return document.languageId === "jsp" || isJspLikePath(document.fileName);
}

async function loadTaglibsForDocument(
  document: vscode.TextDocument,
): Promise<Map<string, { prefix: string; uri: string; canonicalUri: string }>> {
  const workspaceFolder = vscode.workspace.getWorkspaceFolder(document.uri);
  const entryFilePath =
    document.uri.scheme === "file" ? document.uri.fsPath : document.fileName;

  return collectTaglibs({
    entryFilePath,
    entryText: document.getText(),
    workspaceRoot: workspaceFolder?.uri.fsPath,
    readFile: async (filePath) => readTextFromWorkspace(filePath),
  });
}

async function readTextFromWorkspace(
  filePath: string,
): Promise<string | undefined> {
  const openDocument = vscode.workspace.textDocuments.find(
    (document) =>
      document.uri.scheme === "file" && document.uri.fsPath === filePath,
  );
  if (openDocument) {
    return openDocument.getText();
  }

  try {
    const fileData = await vscode.workspace.fs.readFile(vscode.Uri.file(filePath));
    return new TextDecoder("utf-8").decode(fileData);
  } catch {
    return undefined;
  }
}

function provideTaglibDirectiveCompletions(
  context: TaglibDirectiveCompletionContext,
  position: vscode.Position,
  locale: SupportedLocale,
): vscode.CompletionItem[] {
  switch (context.kind) {
    case "directiveName":
      return getBuiltinTaglibDefinitions().map((taglib, index) =>
        createDirectiveSnippetItem(
          context,
          taglib,
          locale,
          new vscode.Range(
            position.translate(0, -context.typedText.length),
            position,
          ),
          index,
        ),
      );
    case "directiveAttributes":
      return getBuiltinTaglibDefinitions().map((taglib, index) =>
        createDirectiveAttributesItem(context, taglib, position, index, locale),
      );
    case "uriValue":
      return createDirectiveUriItems(context, position, locale);
    case "prefixValue":
      return createDirectivePrefixItems(context, position, locale);
  }
}

function createDirectiveSnippetItem(
  context: Extract<TaglibDirectiveCompletionContext, { kind: "directiveName" }>,
  taglib: BuiltinTaglibDefinition,
  locale: SupportedLocale,
  range: vscode.Range,
  index: number,
): vscode.CompletionItem {
  const item = new vscode.CompletionItem(
    `taglib (${taglib.defaultPrefix})`,
    vscode.CompletionItemKind.Snippet,
  );

  item.range = range;
  item.insertText = new vscode.SnippetString(
    buildDirectiveSnippet(context.style, taglib, true),
  );
  item.filterText = `taglib ${taglib.defaultPrefix} ${taglib.canonicalUri}`;
  item.sortText = `000_${String(index).padStart(2, "0")}_${taglib.defaultPrefix}`;
  item.detail = `${taglib.defaultPrefix} -> ${taglib.canonicalUri}`;
  item.documentation = new vscode.MarkdownString(
    `${localizeText(taglib.description, locale)}\n\nURI: \`${taglib.canonicalUri}\``,
  );

  return item;
}

function createDirectiveAttributesItem(
  context: Extract<
    TaglibDirectiveCompletionContext,
    { kind: "directiveAttributes" }
  >,
  taglib: BuiltinTaglibDefinition,
  position: vscode.Position,
  index: number,
  locale: SupportedLocale,
): vscode.CompletionItem {
  const item = new vscode.CompletionItem(
    `${taglib.defaultPrefix} taglib`,
    vscode.CompletionItemKind.Snippet,
  );

  item.range = new vscode.Range(position, position);
  item.insertText = new vscode.SnippetString(
    buildDirectiveSnippet(context.style, taglib, false),
  );
  item.sortText = `000_${String(index).padStart(2, "0")}_${taglib.defaultPrefix}`;
  item.detail = `${taglib.defaultPrefix} -> ${taglib.canonicalUri}`;
  item.documentation = new vscode.MarkdownString(
    `${localizeText(taglib.description, locale)}\n\nURI: \`${taglib.canonicalUri}\``,
  );

  return item;
}

function createDirectiveUriItems(
  context: Extract<TaglibDirectiveCompletionContext, { kind: "uriValue" }>,
  position: vscode.Position,
  locale: SupportedLocale,
): vscode.CompletionItem[] {
  const range = new vscode.Range(
    position.translate(0, -context.typedText.length),
    position,
  );
  const preferredPrefix = context.currentPrefix?.trim();
  const taglibs = prioritizeBuiltinTaglibsByPrefix(preferredPrefix);

  return taglibs.flatMap((taglib, taglibIndex) =>
    taglib.uris.map((uri, uriIndex) => {
      const item = new vscode.CompletionItem(
        uri,
        vscode.CompletionItemKind.Value,
      );

      item.range = range;
      item.insertText = uri;
      item.sortText = `${uriIndex === 0 ? "000" : "100"}_${String(
        taglibIndex,
      ).padStart(2, "0")}_${uri}`;
      item.detail = `${taglib.defaultPrefix} prefix`;
      item.documentation = new vscode.MarkdownString(
        `${localizeText(taglib.description, locale)}\n\n${
          locale === "ko" ? "정규 URI" : "Canonical URI"
        }: \`${taglib.canonicalUri}\``,
      );
      item.preselect = Boolean(
        preferredPrefix && preferredPrefix === taglib.defaultPrefix && uriIndex === 0,
      );

      return item;
    }),
  );
}

function createDirectivePrefixItems(
  context: Extract<TaglibDirectiveCompletionContext, { kind: "prefixValue" }>,
  position: vscode.Position,
  locale: SupportedLocale,
): vscode.CompletionItem[] {
  const range = new vscode.Range(
    position.translate(0, -context.typedText.length),
    position,
  );
  const preferredTaglib = getBuiltinTaglibDefinitionByUri(context.currentUri);
  const taglibs = preferredTaglib
    ? [
        preferredTaglib,
        ...getBuiltinTaglibDefinitions().filter(
          (taglib) => taglib.canonicalUri !== preferredTaglib.canonicalUri,
        ),
      ]
    : getBuiltinTaglibDefinitions();

  return taglibs.map((taglib, index) => {
    const item = new vscode.CompletionItem(
      taglib.defaultPrefix,
      vscode.CompletionItemKind.Value,
    );

    item.range = range;
    item.insertText = taglib.defaultPrefix;
    item.sortText = `000_${String(index).padStart(2, "0")}_${taglib.defaultPrefix}`;
    item.detail = taglib.canonicalUri;
    item.documentation = new vscode.MarkdownString(
      `${localizeText(taglib.description, locale)}\n\nURI: \`${taglib.canonicalUri}\``,
    );
    item.preselect = preferredTaglib?.canonicalUri === taglib.canonicalUri;

    return item;
  });
}

function buildDirectiveSnippet(
  style: "classic" | "xml",
  taglib: BuiltinTaglibDefinition,
  includeDirectiveName: boolean,
): string {
  const prefixAndUri =
    `prefix="\${1:${taglib.defaultPrefix}}" uri="\${2:${taglib.canonicalUri}}"`;

  if (style === "classic") {
    return includeDirectiveName
      ? `taglib ${prefixAndUri} %>`
      : `${prefixAndUri} %>`;
  }

  return includeDirectiveName
    ? `taglib ${prefixAndUri} />`
    : `${prefixAndUri} />`;
}

function prioritizeBuiltinTaglibsByPrefix(
  prefix: string | undefined,
): readonly BuiltinTaglibDefinition[] {
  if (!prefix) {
    return getBuiltinTaglibDefinitions();
  }

  const matching = getBuiltinTaglibDefinitions().find(
    (taglib) => taglib.defaultPrefix === prefix,
  );
  if (!matching) {
    return getBuiltinTaglibDefinitions();
  }

  return [
    matching,
    ...getBuiltinTaglibDefinitions().filter(
      (taglib) => taglib.canonicalUri !== matching.canonicalUri,
    ),
  ];
}

function createMissingTaglibDirectiveEdit(
  document: vscode.TextDocument,
  prefix: string,
  uri: string,
): vscode.TextEdit {
  const text = document.getText();
  const style = inferPreferredTaglibDirectiveStyle(document.fileName, text);
  const offset = findTaglibDirectiveInsertOffset(text);
  const insertPosition = document.positionAt(offset);
  const newline = document.eol === vscode.EndOfLine.CRLF ? "\r\n" : "\n";
  const directiveText = `${buildTaglibDirective(style, prefix, uri)}${newline}`;

  return vscode.TextEdit.insert(insertPosition, directiveText);
}

function getCurrentLocale(): SupportedLocale {
  return resolveLocale(vscode.env.language);
}

function buildTagSummaryDocumentation(
  taglib: { uri: string; canonicalUri: string },
  tag: Pick<TagSpec, "description">,
  locale: SupportedLocale,
): string {
  const description = localizeText(
    tag.description,
    locale,
    locale === "ko" ? "JSP 태그" : "JSP tag",
  );

  if (taglib.canonicalUri === taglib.uri) {
    return `${description}\n\nURI: \`${taglib.uri}\``;
  }

  return `${description}\n\nURI: \`${taglib.uri}\`\n${
    locale === "ko" ? "정규 URI" : "Canonical URI"
  }: \`${taglib.canonicalUri}\``;
}
