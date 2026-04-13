import * as assert from "assert";

import {
  buildTagCompletionInsertText,
  buildTaglibDirective,
  collectTaglibs,
  findTagNameAtOffset,
  findTaglibDirectiveInsertOffset,
  getBuiltinTaglibDefinitions,
  getTagSpec,
  getTagSpecsForTaglib,
  inferPreferredTaglibDirectiveStyle,
  parseJspFileMetadata,
  parseTagCompletionContext,
  parseTaglibDirectiveCompletionContext,
  resolveLocale,
  renderTagDocumentation,
  resolveIncludeTarget,
  resolveTagCompletionTaglib,
} from "../taglib";

suite("Taglib Support", () => {
  test("parses classic and XML directives with URI aliases", () => {
    const metadata = parseJspFileMetadata(`
      <%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
      <jsp:directive.taglib prefix='form' uri='http://www.springframework.org/tags/form' />
      <%@ include file="/WEB-INF/jsp/common/taglibs.jspf" %>
      <jsp:directive.include file="../shared/more.jspf" />
    `);

    assert.deepStrictEqual(metadata.includePaths, [
      "/WEB-INF/jsp/common/taglibs.jspf",
      "../shared/more.jspf",
    ]);
    assert.deepStrictEqual(
      metadata.taglibs.map((taglib) => ({
        prefix: taglib.prefix,
        uri: taglib.uri,
        canonicalUri: taglib.canonicalUri,
      })),
      [
        {
          prefix: "c",
          uri: "http://java.sun.com/jsp/jstl/core",
          canonicalUri: "jakarta.tags.core",
        },
        {
          prefix: "form",
          uri: "http://www.springframework.org/tags/form",
          canonicalUri: "http://www.springframework.org/tags/form",
        },
      ],
    );
  });

  test("completes in opening tag and bare prefix contexts", () => {
    assert.deepStrictEqual(parseTagCompletionContext("<c:if"), {
      hasOpeningBracket: true,
      typedPrefix: "c",
      typedTagPart: "if",
    });
    assert.deepStrictEqual(parseTagCompletionContext("<form:"), {
      hasOpeningBracket: true,
      typedPrefix: "form",
      typedTagPart: "",
    });
    assert.deepStrictEqual(parseTagCompletionContext("c:if"), {
      hasOpeningBracket: false,
      typedPrefix: "c",
      typedTagPart: "if",
    });
    assert.deepStrictEqual(parseTagCompletionContext("  form:"), {
      hasOpeningBracket: false,
      typedPrefix: "form",
      typedTagPart: "",
    });
    assert.strictEqual(parseTagCompletionContext("</c:if"), undefined);
    assert.strictEqual(parseTagCompletionContext("</c:"), undefined);
  });

  test("finds tag names for hover ranges in opening and closing tags", () => {
    assert.deepStrictEqual(findTagNameAtOffset('<c:forEach items="${items}">', 4), {
      prefix: "c",
      tagName: "forEach",
      start: 1,
      end: 10,
      isClosingTag: false,
    });
    assert.deepStrictEqual(findTagNameAtOffset("</form:select>", 8), {
      prefix: "form",
      tagName: "select",
      start: 2,
      end: 13,
      isClosingTag: true,
    });
    assert.strictEqual(findTagNameAtOffset("<div>", 2), undefined);
  });

  test("builds tag completion text with or without a typed opening bracket", () => {
    const forEachTag = getTagSpecsForTaglib({
      prefix: "c",
      uri: "jakarta.tags.core",
      canonicalUri: "jakarta.tags.core",
    }).find((tag) => tag.name === "forEach");

    assert.ok(forEachTag);
    assert.strictEqual(
      buildTagCompletionInsertText(forEachTag, "c", true),
      'c:forEach items="${1}" var="${2:item}">\n\t$0\n</c:forEach>',
    );
    assert.strictEqual(
      buildTagCompletionInsertText(forEachTag, "c", false),
      '<c:forEach items="${1}" var="${2:item}">\n\t$0\n</c:forEach>',
    );
    assert.strictEqual(
      buildTagCompletionInsertText({ name: "custom" }, "demo", false),
      "<demo:custom",
    );
  });

  test("renders hover documentation with attribute tables", () => {
    const forEachTag = getTagSpec(
      {
        prefix: "c",
        uri: "jakarta.tags.core",
        canonicalUri: "jakarta.tags.core",
      },
      "forEach",
    );

    assert.ok(forEachTag);

    const documentation = renderTagDocumentation(
      {
        prefix: "c",
        uri: "jakarta.tags.core",
        canonicalUri: "jakarta.tags.core",
      },
      forEachTag,
    );

    assert.match(documentation, /\*\*`c:forEach`\*\*/);
    assert.match(documentation, /\| Attribute \| Required \| Default \| Description \|/);
    assert.match(documentation, /\| `items` \| N \| - \|/);
    assert.match(documentation, /\| `step` \| N \| `1` \|/);
    assert.match(documentation, /`varStatus`/);
  });

  test("renders hover documentation in Korean when locale is ko", () => {
    const forEachTag = getTagSpec(
      {
        prefix: "c",
        uri: "jakarta.tags.core",
        canonicalUri: "jakarta.tags.core",
      },
      "forEach",
    );

    assert.ok(forEachTag);

    const documentation = renderTagDocumentation(
      {
        prefix: "c",
        uri: "jakarta.tags.core",
        canonicalUri: "jakarta.tags.core",
      },
      forEachTag,
      "c",
      resolveLocale("ko-KR"),
    );

    assert.match(documentation, /\| 속성 \| 필수 \| 기본값 \| 설명 \|/);
    assert.match(documentation, /\| `step` \| N \| `1` \| 반복 시 건너뛸 간격입니다\./);
    assert.match(documentation, /컬렉션을 반복 순회합니다\./);
  });

  test("detects taglib declaration completion contexts", () => {
    assert.deepStrictEqual(parseTaglibDirectiveCompletionContext("<%@ "), {
      kind: "directiveName",
      style: "classic",
      typedText: "",
    });
    assert.deepStrictEqual(parseTaglibDirectiveCompletionContext("<%@ tagl"), {
      kind: "directiveName",
      style: "classic",
      typedText: "tagl",
    });
    assert.deepStrictEqual(
      parseTaglibDirectiveCompletionContext("<%@ taglib "),
      {
        kind: "directiveAttributes",
        style: "classic",
      },
    );
    assert.deepStrictEqual(
      parseTaglibDirectiveCompletionContext('<%@ taglib prefix="c" uri="jakarta'),
      {
        kind: "uriValue",
        style: "classic",
        typedText: "jakarta",
        currentPrefix: "c",
      },
    );
    assert.deepStrictEqual(
      parseTaglibDirectiveCompletionContext(
        '<jsp:directive.taglib uri="http://www.springframework.org/tags/form" prefix="fo',
      ),
      {
        kind: "prefixValue",
        style: "xml",
        typedText: "fo",
        currentUri: "http://www.springframework.org/tags/form",
      },
    );
    assert.deepStrictEqual(parseTaglibDirectiveCompletionContext("<jsp:directive."), {
      kind: "directiveName",
      style: "xml",
      typedText: "",
    });
  });

  test("resolves relative and workspace-root includes", () => {
    assert.strictEqual(
      resolveIncludeTarget(
        "/workspace/views/home.jsp",
        "../common/taglibs.jspf",
        "/workspace",
      ),
      "/workspace/common/taglibs.jspf",
    );
    assert.strictEqual(
      resolveIncludeTarget(
        "/workspace/views/home.jsp",
        "/WEB-INF/jsp/common/taglibs.jspf",
        "/workspace",
      ),
      "/workspace/WEB-INF/jsp/common/taglibs.jspf",
    );
  });

  test("resolves undeclared builtin prefixes and marks them for insertion", () => {
    const existingTaglibs = new Map([
      [
        "form",
        {
          prefix: "form",
          uri: "http://www.springframework.org/tags/form",
          canonicalUri: "http://www.springframework.org/tags/form",
        },
      ],
    ]);

    assert.deepStrictEqual(resolveTagCompletionTaglib("form", existingTaglibs), {
      taglib: {
        prefix: "form",
        uri: "http://www.springframework.org/tags/form",
        canonicalUri: "http://www.springframework.org/tags/form",
      },
      shouldInsertDirective: false,
    });
    assert.deepStrictEqual(resolveTagCompletionTaglib("c", existingTaglibs), {
      taglib: {
        prefix: "c",
        uri: "jakarta.tags.core",
        canonicalUri: "jakarta.tags.core",
      },
      shouldInsertDirective: true,
    });
    assert.strictEqual(resolveTagCompletionTaglib("unknown", existingTaglibs), undefined);
  });

  test("builds and places inserted taglib directives near the top of the file", () => {
    const text = [
      '<%@ page contentType="text/html" %>',
      '<%@ include file="/WEB-INF/jsp/common.jspf" %>',
      "",
      "<html>",
    ].join("\n");

    assert.strictEqual(
      findTaglibDirectiveInsertOffset(text),
      text.indexOf("<html>"),
    );
    assert.strictEqual(
      buildTaglibDirective("classic", "c", "jakarta.tags.core"),
      '<%@ taglib prefix="c" uri="jakarta.tags.core" %>',
    );
    assert.strictEqual(
      buildTaglibDirective("xml", "c", "jakarta.tags.core"),
      '<jsp:directive.taglib prefix="c" uri="jakarta.tags.core" />',
    );
  });

  test("infers directive style from file type and existing syntax", () => {
    assert.strictEqual(
      inferPreferredTaglibDirectiveStyle(
        "/workspace/views/home.jsp",
        '<%@ page contentType="text/html" %>',
      ),
      "classic",
    );
    assert.strictEqual(
      inferPreferredTaglibDirectiveStyle(
        "/workspace/views/home.jspx",
        "<root />",
      ),
      "xml",
    );
    assert.strictEqual(
      inferPreferredTaglibDirectiveStyle(
        "/workspace/views/home.jsp",
        '<jsp:directive.page contentType="text/html" />',
      ),
      "xml",
    );
  });

  test("collects taglibs recursively and lets the current file override includes", async () => {
    const files = new Map<string, string>([
      [
        "/workspace/views/home.jsp",
        `
          <%@ include file="/WEB-INF/jsp/common/taglibs.jspf" %>
          <%@ taglib prefix="c" uri="jakarta.tags.core" %>
        `,
      ],
      [
        "/workspace/WEB-INF/jsp/common/taglibs.jspf",
        `
          <%@ include file="../shared/more.jspf" %>
          <%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
          <%@ taglib prefix="form" uri="http://www.springframework.org/tags/form" %>
        `,
      ],
      [
        "/workspace/WEB-INF/jsp/shared/more.jspf",
        `<%@ taglib prefix="legacy" uri="http://java.sun.com/jsp/jstl/core" %>`,
      ],
    ]);

    const taglibs = await collectTaglibs({
      entryFilePath: "/workspace/views/home.jsp",
      entryText: files.get("/workspace/views/home.jsp") ?? "",
      workspaceRoot: "/workspace",
      readFile: async (filePath) => files.get(filePath),
    });

    assert.strictEqual(taglibs.get("c")?.uri, "jakarta.tags.core");
    assert.strictEqual(
      taglibs.get("form")?.canonicalUri,
      "http://www.springframework.org/tags/form",
    );
    assert.strictEqual(taglibs.get("legacy")?.canonicalUri, "jakarta.tags.core");
  });

  test("exposes the full supported tag set for built-in taglibs", () => {
    assert.deepStrictEqual(
      getBuiltinTaglibDefinitions().map((taglib) => ({
        prefix: taglib.defaultPrefix,
        canonicalUri: taglib.canonicalUri,
      })),
      [
        {
          prefix: "c",
          canonicalUri: "jakarta.tags.core",
        },
        {
          prefix: "form",
          canonicalUri: "http://www.springframework.org/tags/form",
        },
      ],
    );

    assert.deepStrictEqual(
      getTagSpecsForTaglib({
        prefix: "c",
        uri: "jakarta.tags.core",
        canonicalUri: "jakarta.tags.core",
      }).map((tag) => tag.name),
      [
        "catch",
        "choose",
        "if",
        "import",
        "forEach",
        "forTokens",
        "out",
        "otherwise",
        "param",
        "redirect",
        "remove",
        "set",
        "url",
        "when",
      ],
    );

    assert.deepStrictEqual(
      getTagSpecsForTaglib({
        prefix: "form",
        uri: "http://www.springframework.org/tags/form",
        canonicalUri: "http://www.springframework.org/tags/form",
      }).map((tag) => tag.name),
      [
        "button",
        "form",
        "checkbox",
        "checkboxes",
        "input",
        "password",
        "hidden",
        "textarea",
        "select",
        "option",
        "options",
        "errors",
        "label",
        "radiobutton",
        "radiobuttons",
      ],
    );
  });
});
