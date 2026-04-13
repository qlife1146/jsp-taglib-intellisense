import * as path from "path";

export type TaglibInfo = {
  prefix: string;
  uri: string;
  canonicalUri: string;
};

export type TagSpec = {
  name: string;
  snippet?: string;
  description?: string;
};

export type JspFileMetadata = {
  taglibs: TaglibInfo[];
  includePaths: string[];
};

export type CompletionContext = {
  typedPrefix: string;
  typedTagPart: string;
  hasOpeningBracket: boolean;
};

export type BuiltinTaglibDefinition = {
  canonicalUri: string;
  defaultPrefix: string;
  description: string;
  uris: readonly string[];
};

export type TaglibDirectiveStyle = "classic" | "xml";

export type TaglibDirectiveCompletionContext =
  | {
      kind: "directiveName";
      style: TaglibDirectiveStyle;
      typedText: string;
    }
  | {
      kind: "directiveAttributes";
      style: TaglibDirectiveStyle;
    }
  | {
      kind: "uriValue";
      style: TaglibDirectiveStyle;
      typedText: string;
      currentPrefix?: string;
    }
  | {
      kind: "prefixValue";
      style: TaglibDirectiveStyle;
      typedText: string;
      currentUri?: string;
    };

export type TaglibCollectorOptions = {
  entryFilePath: string;
  entryText: string;
  workspaceRoot?: string;
  readFile: (filePath: string) => Promise<string | undefined>;
};

const JSP_FILE_EXTENSIONS = new Set([
  ".jsp",
  ".jspf",
  ".jspx",
  ".tag",
  ".tagx",
]);

export const TAGS_BY_URI: Record<string, TagSpec[]> = {
  "jakarta.tags.core": [
    {
      name: "catch",
      snippet: 'catch var="${1:error}">\n\t$0\n</{{prefix}}:catch>',
      description: "Catch an exception from the tag body.",
    },
    {
      name: "choose",
      snippet: "choose>\n\t$0\n</{{prefix}}:choose>",
      description: "Group mutually exclusive conditional branches.",
    },
    {
      name: "if",
      snippet: 'if test="${1}">\n\t$0\n</{{prefix}}:if>',
      description: "Render the body when the condition is true.",
    },
    {
      name: "import",
      snippet: 'import url="${1}" var="${2}">\n\t$0\n</{{prefix}}:import>',
      description: "Load content from a URL or resource.",
    },
    {
      name: "forEach",
      snippet:
        'forEach items="${1}" var="${2:item}">\n\t$0\n</{{prefix}}:forEach>',
      description: "Iterate over a collection.",
    },
    {
      name: "forTokens",
      snippet:
        'forTokens items="${1}" delims="${2:,}" var="${3:token}">\n\t$0\n</{{prefix}}:forTokens>',
      description: "Iterate over tokenized text.",
    },
    {
      name: "out",
      snippet: 'out value="${1}" default="${2}" />',
      description: "Write a value to the response.",
    },
    {
      name: "otherwise",
      snippet: "otherwise>\n\t$0\n</{{prefix}}:otherwise>",
      description: "Fallback branch for choose/when.",
    },
    {
      name: "param",
      snippet: 'param name="${1}" value="${2}" />',
      description: "Add a parameter to url, import, or redirect.",
    },
    {
      name: "redirect",
      snippet: 'redirect url="${1}">\n\t$0\n</{{prefix}}:redirect>',
      description: "Send a redirect with optional parameters.",
    },
    {
      name: "remove",
      snippet: 'remove var="${1}" scope="${2:request}" />',
      description: "Remove a scoped variable.",
    },
    {
      name: "set",
      snippet: 'set var="${1}" value="${2}" scope="${3:page}" />',
      description: "Store a value in a scoped variable.",
    },
    {
      name: "url",
      snippet: 'url value="${1}" var="${2}">\n\t$0\n</{{prefix}}:url>',
      description: "Build a URL with optional parameters.",
    },
    {
      name: "when",
      snippet: 'when test="${1}">\n\t$0\n</{{prefix}}:when>',
      description: "Conditional branch inside choose.",
    },
  ],
  "http://www.springframework.org/tags/form": [
    {
      name: "button",
      snippet: 'button name="${1}" value="${2}">$0</{{prefix}}:button>',
      description: "Render an HTML button bound to the form context.",
    },
    {
      name: "form",
      snippet:
        'form modelAttribute="${1}" method="${2:post}">\n\t$0\n</{{prefix}}:form>',
      description: "Spring form root tag",
    },
    {
      name: "checkbox",
      snippet: 'checkbox path="${1}" />',
      description: "Render a single checkbox input.",
    },
    {
      name: "checkboxes",
      snippet:
        'checkboxes path="${1}" items="${2}" itemValue="${3}" itemLabel="${4}" />',
      description: "Render multiple checkbox inputs from a collection.",
    },
    {
      name: "input",
      snippet: 'input path="${1}" />',
      description: "Spring form input",
    },
    {
      name: "password",
      snippet: 'password path="${1}" />',
      description: "Spring form password",
    },
    {
      name: "hidden",
      snippet: 'hidden path="${1}" />',
      description: "Spring hidden input",
    },
    {
      name: "textarea",
      snippet: 'textarea path="${1}">$0</{{prefix}}:textarea>',
      description: "Spring textarea",
    },
    {
      name: "select",
      snippet: 'select path="${1}">\n\t$0\n</{{prefix}}:select>',
      description: "Spring select",
    },
    {
      name: "option",
      snippet: 'option value="${1}">$0</{{prefix}}:option>',
      description: "Spring option",
    },
    {
      name: "options",
      snippet: 'options items="${1}" />',
      description: "Spring options from collection",
    },
    {
      name: "errors",
      snippet: 'errors path="${1}" cssClass="${2:error}" />',
      description: "Validation error output",
    },
    {
      name: "label",
      snippet: 'label path="${1}">$0</{{prefix}}:label>',
      description: "Spring label",
    },
    {
      name: "radiobutton",
      snippet: 'radiobutton path="${1}" value="${2}" />',
      description: "Render a single radio input.",
    },
    {
      name: "radiobuttons",
      snippet:
        'radiobuttons path="${1}" items="${2}" itemValue="${3}" itemLabel="${4}" />',
      description: "Render multiple radio inputs from a collection.",
    },
  ],
};

const BUILTIN_TAGLIBS: readonly BuiltinTaglibDefinition[] = [
  {
    canonicalUri: "jakarta.tags.core",
    defaultPrefix: "c",
    description: "Jakarta Standard Tag Library core tags.",
    uris: [
      "jakarta.tags.core",
      "http://java.sun.com/jsp/jstl/core",
      "http://xmlns.jcp.org/jsp/jstl/core",
    ],
  },
  {
    canonicalUri: "http://www.springframework.org/tags/form",
    defaultPrefix: "form",
    description: "Spring MVC form binding tags.",
    uris: [
      "http://www.springframework.org/tags/form",
      "https://www.springframework.org/tags/form",
    ],
  },
];

const TAGLIB_URI_ALIASES: Record<string, string> = Object.fromEntries(
  BUILTIN_TAGLIBS.flatMap((taglib) =>
    taglib.uris
      .filter((uri) => uri !== taglib.canonicalUri)
      .map((uri) => [uri, taglib.canonicalUri]),
  ),
);

export function getBuiltinTaglibDefinitions(): readonly BuiltinTaglibDefinition[] {
  return BUILTIN_TAGLIBS;
}

export function getBuiltinTaglibDefinitionByUri(
  uri: string | undefined,
): BuiltinTaglibDefinition | undefined {
  if (!uri) {
    return undefined;
  }

  const canonicalUri = normalizeTaglibUri(uri);

  return BUILTIN_TAGLIBS.find((taglib) => taglib.canonicalUri === canonicalUri);
}

export function getBuiltinTaglibDefinitionByPrefix(
  prefix: string,
): BuiltinTaglibDefinition | undefined {
  return BUILTIN_TAGLIBS.find((taglib) => taglib.defaultPrefix === prefix);
}

export function resolveTagCompletionTaglib(
  typedPrefix: string,
  taglibs: ReadonlyMap<string, TaglibInfo>,
): { taglib: TaglibInfo; shouldInsertDirective: boolean } | undefined {
  const existingTaglib = taglibs.get(typedPrefix);
  if (existingTaglib) {
    return {
      taglib: existingTaglib,
      shouldInsertDirective: false,
    };
  }

  const builtinTaglib = getBuiltinTaglibDefinitionByPrefix(typedPrefix);
  if (!builtinTaglib) {
    return undefined;
  }

  return {
    taglib: {
      prefix: typedPrefix,
      uri: builtinTaglib.canonicalUri,
      canonicalUri: builtinTaglib.canonicalUri,
    },
    shouldInsertDirective: true,
  };
}

export function normalizeTaglibUri(uri: string): string {
  const trimmedUri = uri.trim();

  return TAGLIB_URI_ALIASES[trimmedUri] ?? trimmedUri;
}

export function parseJspFileMetadata(text: string): JspFileMetadata {
  const taglibs: TaglibInfo[] = [];
  const includePaths: string[] = [];

  for (const attrs of findDirectiveAttributes(text, [
    /<%@\s*taglib\b([\s\S]*?)%>/g,
    /<jsp:directive\.taglib\b([\s\S]*?)\/>/g,
  ])) {
    const prefix = readAttribute(attrs, "prefix");
    const uri = readAttribute(attrs, "uri");

    if (!prefix || !uri) {
      continue;
    }

    taglibs.push({
      prefix,
      uri,
      canonicalUri: normalizeTaglibUri(uri),
    });
  }

  for (const attrs of findDirectiveAttributes(text, [
    /<%@\s*include\b([\s\S]*?)%>/g,
    /<jsp:directive\.include\b([\s\S]*?)\/>/g,
  ])) {
    const includePath = readAttribute(attrs, "file");

    if (includePath) {
      includePaths.push(includePath);
    }
  }

  return { taglibs, includePaths };
}

export function parseTagCompletionContext(
  linePrefix: string,
): CompletionContext | undefined {
  const match = linePrefix.match(
    /(?:^|[^/\w:-])(<)?([A-Za-z_][\w.-]*):([\w-]*)$/,
  );
  if (!match) {
    return undefined;
  }

  return {
    hasOpeningBracket: match[1] === "<",
    typedPrefix: match[2],
    typedTagPart: match[3] ?? "",
  };
}

export function parseTaglibDirectiveCompletionContext(
  linePrefix: string,
): TaglibDirectiveCompletionContext | undefined {
  const directiveNameContext = parseTaglibDirectiveNameContext(linePrefix);
  if (directiveNameContext) {
    return directiveNameContext;
  }

  for (const [style, pattern] of [
    ["classic", /<%@\s*taglib\b([\s\S]*)$/],
    ["xml", /<jsp:directive\.taglib\b([\s\S]*)$/],
  ] as const) {
    const match = linePrefix.match(pattern);
    if (!match) {
      continue;
    }

    const attrs = match[1] ?? "";
    const typedUri = readOpenAttributeValue(attrs, "uri");
    if (typedUri !== undefined) {
      return {
        kind: "uriValue",
        style,
        typedText: typedUri,
        currentPrefix: readAttribute(attrs, "prefix"),
      };
    }

    const typedPrefix = readOpenAttributeValue(attrs, "prefix");
    if (typedPrefix !== undefined) {
      return {
        kind: "prefixValue",
        style,
        typedText: typedPrefix,
        currentUri: readAttribute(attrs, "uri"),
      };
    }

    if (/^\s*$/.test(attrs)) {
      return {
        kind: "directiveAttributes",
        style,
      };
    }
  }

  return undefined;
}

export function getTagSpecsForTaglib(taglib: TaglibInfo): readonly TagSpec[] {
  return TAGS_BY_URI[taglib.canonicalUri] ?? [];
}

export function renderTagSnippet(snippet: string, prefix: string): string {
  return snippet.replaceAll("{{prefix}}", prefix);
}

export function buildTagCompletionInsertText(
  tag: TagSpec,
  prefix: string,
  hasOpeningBracket: boolean,
): string {
  const tagBody = tag.snippet ? renderTagSnippet(tag.snippet, prefix) : tag.name;

  return `${hasOpeningBracket ? "" : "<"}${prefix}:${tagBody}`;
}

export function inferPreferredTaglibDirectiveStyle(
  filePath: string,
  text: string,
): TaglibDirectiveStyle {
  const extension = path.extname(filePath).toLowerCase();
  if (extension === ".jspx" || extension === ".tagx") {
    return "xml";
  }

  if (/<jsp:directive\.(?:page|taglib|include)\b/.test(text)) {
    return "xml";
  }

  return "classic";
}

export function buildTaglibDirective(
  style: TaglibDirectiveStyle,
  prefix: string,
  uri: string,
): string {
  return style === "xml"
    ? `<jsp:directive.taglib prefix="${prefix}" uri="${uri}" />`
    : `<%@ taglib prefix="${prefix}" uri="${uri}" %>`;
}

export function findTaglibDirectiveInsertOffset(text: string): number {
  const bomOffset = text.startsWith("\uFEFF") ? 1 : 0;
  const topDirectiveBlockPattern =
    /(?:[ \t]*(?:<%@[\s\S]*?%>|<jsp:directive\.(?:page|taglib|include)\b[\s\S]*?\/>)[ \t]*(?:\r\n|\r|\n|$)|[ \t]*(?:\r\n|\r|\n))/y;

  let offset = bomOffset;

  while (offset <= text.length) {
    topDirectiveBlockPattern.lastIndex = offset;
    const match = topDirectiveBlockPattern.exec(text);
    if (!match) {
      break;
    }

    offset = topDirectiveBlockPattern.lastIndex;
  }

  return offset;
}

export function isJspLikePath(filePath: string): boolean {
  return JSP_FILE_EXTENSIONS.has(path.extname(filePath).toLowerCase());
}

export function resolveIncludeTarget(
  currentFilePath: string,
  includePath: string,
  workspaceRoot?: string,
): string | undefined {
  const trimmedIncludePath = includePath.trim();
  if (!trimmedIncludePath) {
    return undefined;
  }

  if (trimmedIncludePath.startsWith("/")) {
    if (!workspaceRoot) {
      return undefined;
    }

    return path.normalize(
      path.join(workspaceRoot, trimmedIncludePath.replace(/^[/\\]+/, "")),
    );
  }

  return path.normalize(
    path.resolve(path.dirname(currentFilePath), trimmedIncludePath),
  );
}

export async function collectTaglibs(
  options: TaglibCollectorOptions,
): Promise<Map<string, TaglibInfo>> {
  const visited = new Set<string>();

  return collectTaglibsInternal(
    options.entryFilePath,
    options.entryText,
    options.workspaceRoot,
    options.readFile,
    visited,
  );
}

async function collectTaglibsInternal(
  currentFilePath: string,
  currentText: string,
  workspaceRoot: string | undefined,
  readFile: (filePath: string) => Promise<string | undefined>,
  visited: Set<string>,
): Promise<Map<string, TaglibInfo>> {
  const normalizedPath = path.normalize(currentFilePath);
  if (visited.has(normalizedPath)) {
    return new Map();
  }

  visited.add(normalizedPath);

  const metadata = parseJspFileMetadata(currentText);
  const result = new Map<string, TaglibInfo>();

  for (const includePath of metadata.includePaths) {
    const resolvedPath = resolveIncludeTarget(
      currentFilePath,
      includePath,
      workspaceRoot,
    );
    if (!resolvedPath || !isJspLikePath(resolvedPath)) {
      continue;
    }

    const includeText = await readFile(resolvedPath);
    if (!includeText) {
      continue;
    }

    const includedTaglibs = await collectTaglibsInternal(
      resolvedPath,
      includeText,
      workspaceRoot,
      readFile,
      visited,
    );

    for (const [prefix, taglib] of includedTaglibs) {
      if (!result.has(prefix)) {
        result.set(prefix, taglib);
      }
    }
  }

  for (const taglib of metadata.taglibs) {
    result.set(taglib.prefix, taglib);
  }

  return result;
}

function findDirectiveAttributes(text: string, patterns: RegExp[]): string[] {
  const matches: string[] = [];

  for (const pattern of patterns) {
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(text)) !== null) {
      matches.push(match[1]);
    }
  }

  return matches;
}

function readAttribute(attrs: string, name: string): string | undefined {
  const attributeRegex = new RegExp(
    `\\b${escapeRegExp(name)}\\s*=\\s*(['"])([\\s\\S]*?)\\1`,
    "i",
  );
  const match = attrs.match(attributeRegex);

  return match?.[2]?.trim();
}

function parseTaglibDirectiveNameContext(
  linePrefix: string,
): TaglibDirectiveCompletionContext | undefined {
  for (const [style, pattern] of [
    ["classic", /<%@\s*([A-Za-z]*)$/],
    ["xml", /<jsp:directive\.([A-Za-z]*)$/],
  ] as const) {
    const match = linePrefix.match(pattern);
    if (!match) {
      continue;
    }

    const typedText = match[1] ?? "";
    if ("taglib".startsWith(typedText.toLowerCase())) {
      return {
        kind: "directiveName",
        style,
        typedText,
      };
    }
  }

  return undefined;
}

function readOpenAttributeValue(attrs: string, name: string): string | undefined {
  const attributeRegex = new RegExp(
    `\\b${escapeRegExp(name)}\\s*=\\s*(['"])([^'"]*)$`,
    "i",
  );
  const match = attrs.match(attributeRegex);

  return match?.[2];
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
