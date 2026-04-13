import * as path from "path";

export type TaglibInfo = {
  prefix: string;
  uri: string;
  canonicalUri: string;
};

export type TagSpec = {
  name: string;
  snippet?: string;
  description?: LocalizedText;
  attributes?: readonly TagAttributeSpec[];
  notes?: readonly LocalizedText[];
};

export type TagAttributeSpec = {
  name: string;
  description: LocalizedText;
  required?: boolean;
  defaultValue?: LocalizedText;
};

export type TagNameMatch = {
  prefix: string;
  tagName: string;
  start: number;
  end: number;
  isClosingTag: boolean;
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
  description: LocalizedText;
  uris: readonly string[];
};

export type SupportedLocale = "en" | "ko";

export type LocalizedText = {
  en: string;
  ko: string;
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

function localize(ko: string, en: string): LocalizedText {
  return { ko, en };
}

function optionalAttribute(
  name: string,
  description: LocalizedText,
  options: Pick<TagAttributeSpec, "defaultValue"> = {},
): TagAttributeSpec {
  return {
    name,
    description,
    ...options,
  };
}

function requiredAttribute(
  name: string,
  description: LocalizedText,
  options: Pick<TagAttributeSpec, "defaultValue"> = {},
): TagAttributeSpec {
  return {
    name,
    description,
    required: true,
    ...options,
  };
}

function eventAttribute(
  name: string,
  description: LocalizedText,
): TagAttributeSpec {
  return optionalAttribute(name, description);
}

export function resolveLocale(language: string | undefined): SupportedLocale {
  return language?.toLowerCase().startsWith("ko") ? "ko" : "en";
}

export function localizeText(
  text: LocalizedText | undefined,
  locale: SupportedLocale,
  fallback = "",
): string {
  if (!text) {
    return fallback;
  }

  return text[locale];
}

const ACCESSKEY_ATTRIBUTE = optionalAttribute(
  "accesskey",
  localize("접근 키를 지정합니다.", "Specifies the access key."),
);
const ACTION_ATTRIBUTE = optionalAttribute(
  "action",
  localize("폼을 제출할 대상 URL입니다.", "Target URL for form submission."),
);
const ACCEPT_CHARSET_ATTRIBUTE = optionalAttribute(
  "acceptCharset",
  localize(
    "서버가 처리할 수 있는 문자 인코딩 목록입니다.",
    "List of character encodings accepted by the server.",
  ),
);
const ALT_ATTRIBUTE = optionalAttribute(
  "alt",
  localize(
    "이미지형 입력 등에 사용할 대체 텍스트입니다.",
    "Alternative text for image-style inputs.",
  ),
);
const AUTOCOMPLETE_ATTRIBUTE = optionalAttribute(
  "autocomplete",
  localize(
    "브라우저 자동완성 동작을 제어합니다.",
    "Controls browser autocomplete behavior.",
  ),
);
const COLS_ATTRIBUTE = optionalAttribute(
  "cols",
  localize(
    "textarea의 열 수입니다. HTML에서는 사실상 필수에 가깝습니다.",
    "Number of textarea columns. In practice this is close to required in HTML.",
  ),
);
const CONTEXT_ATTRIBUTE = optionalAttribute(
  "context",
  localize(
    "다른 컨텍스트 경로의 리소스를 상대 경로로 참조할 때 사용할 context path입니다.",
    "Context path used when resolving a relative URL in another web context.",
  ),
);
const CSS_CLASS_ATTRIBUTE = optionalAttribute(
  "cssClass",
  localize(
    "렌더링된 HTML의 `class` 속성입니다.",
    "`class` attribute on the rendered HTML.",
  ),
);
const CSS_ERROR_CLASS_ATTRIBUTE = optionalAttribute(
  "cssErrorClass",
  localize(
    "바인딩된 필드에 오류가 있을 때 적용할 `class` 속성입니다.",
    "`class` attribute applied when the bound field has errors.",
  ),
);
const CSS_STYLE_ATTRIBUTE = optionalAttribute(
  "cssStyle",
  localize(
    "렌더링된 HTML의 `style` 속성입니다.",
    "`style` attribute on the rendered HTML.",
  ),
);
const DELIMITER_NONE_ATTRIBUTE = optionalAttribute(
  "delimiter",
  localize(
    "반복 렌더링 항목 사이에 넣을 구분자입니다.",
    "Delimiter inserted between repeated rendered items.",
  ),
  { defaultValue: localize("없음", "none") },
);
const DELIMS_ATTRIBUTE = requiredAttribute(
  "delims",
  localize(
    "토큰을 구분할 구분자 문자 집합입니다.",
    "Set of delimiter characters used to split tokens.",
  ),
);
const DIR_ATTRIBUTE = optionalAttribute(
  "dir",
  localize(
    "텍스트 방향(`dir`)을 지정합니다.",
    "Specifies the text direction (`dir`).",
  ),
);
const DISABLED_ATTRIBUTE = optionalAttribute(
  "disabled",
  localize(
    "렌더링된 HTML 요소를 비활성화합니다.",
    "Disables the rendered HTML element.",
  ),
);
const ELEMENT_ATTRIBUTE = optionalAttribute(
  "element",
  localize(
    "렌더링 결과를 감쌀 HTML 요소입니다.",
    "HTML element used to wrap the rendered output.",
  ),
);
const ELEMENT_SPAN_ATTRIBUTE = optionalAttribute(
  "element",
  localize(
    "각 항목을 감쌀 HTML 요소입니다.",
    "HTML element used to wrap each rendered item.",
  ),
  { defaultValue: localize("span", "span") },
);
const ENCTYPE_ATTRIBUTE = optionalAttribute(
  "enctype",
  localize(
    "폼 전송 시 사용할 인코딩 타입입니다.",
    "Encoding type used when submitting the form.",
  ),
);
const FOR_ATTRIBUTE = optionalAttribute(
  "for",
  localize(
    "렌더링된 label의 `for` 대상 id입니다.",
    "Target id for the rendered label's `for` attribute.",
  ),
);
const HTML_ESCAPE_ATTRIBUTE = optionalAttribute(
  "htmlEscape",
  localize(
    "렌더링되는 값을 HTML escape 처리할지 결정합니다.",
    "Controls whether rendered values are HTML-escaped.",
  ),
);
const ID_ATTRIBUTE = optionalAttribute(
  "id",
  localize(
    "렌더링된 HTML의 `id` 속성입니다.",
    "`id` attribute on the rendered HTML.",
  ),
);
const ITEMS_OPTIONAL_ATTRIBUTE = optionalAttribute(
  "items",
  localize(
    "반복 또는 선택 항목을 생성할 Collection, Map, 배열 또는 문자열입니다.",
    "Collection, Map, array, or string used to generate iteration or selection items.",
  ),
);
const ITEMS_REQUIRED_ATTRIBUTE = requiredAttribute(
  "items",
  localize(
    "반복 또는 선택 항목을 생성할 Collection, Map, 배열 또는 문자열입니다.",
    "Collection, Map, array, or string used to generate iteration or selection items.",
  ),
);
const ITEM_LABEL_ATTRIBUTE = optionalAttribute(
  "itemLabel",
  localize(
    "각 항목에서 화면에 표시할 텍스트로 사용할 프로퍼티명입니다.",
    "Property name used as the display text for each item.",
  ),
);
const ITEM_VALUE_ATTRIBUTE = optionalAttribute(
  "itemValue",
  localize(
    "각 항목에서 `value`로 사용할 프로퍼티명입니다.",
    "Property name used as the `value` for each item.",
  ),
);
const LABEL_ATTRIBUTE = optionalAttribute(
  "label",
  localize(
    "화면에 표시할 레이블 텍스트입니다.",
    "Label text displayed to the user.",
  ),
);
const LANG_ATTRIBUTE = optionalAttribute(
  "lang",
  localize(
    "렌더링된 HTML의 `lang` 속성입니다.",
    "`lang` attribute on the rendered HTML.",
  ),
);
const MAXLENGTH_ATTRIBUTE = optionalAttribute(
  "maxlength",
  localize(
    "입력 가능한 최대 글자 수입니다.",
    "Maximum number of characters allowed.",
  ),
);
const METHOD_ATTRIBUTE = optionalAttribute(
  "method",
  localize("폼 전송 메서드입니다.", "HTTP method used to submit the form."),
);
const METHOD_PARAM_ATTRIBUTE = optionalAttribute(
  "methodParam",
  localize(
    "GET/POST 이외 메서드를 보낼 때 사용할 숨은 파라미터 이름입니다.",
    "Hidden parameter name used for HTTP methods other than GET and POST.",
  ),
  { defaultValue: localize("_method", "_method") },
);
const MODEL_ATTRIBUTE_ATTRIBUTE = optionalAttribute(
  "modelAttribute",
  localize(
    "폼 객체가 노출된 모델 속성 이름입니다.",
    "Model attribute name under which the form object is exposed.",
  ),
  { defaultValue: localize("command", "command") },
);
const MULTIPLE_ATTRIBUTE = optionalAttribute(
  "multiple",
  localize(
    "여러 항목을 동시에 선택할 수 있게 합니다.",
    "Allows selecting multiple items.",
  ),
);
const NAME_ATTRIBUTE = optionalAttribute(
  "name",
  localize(
    "렌더링된 HTML의 `name` 속성입니다.",
    "`name` attribute on the rendered HTML.",
  ),
);
const PATH_ATTRIBUTE = requiredAttribute(
  "path",
  localize(
    "데이터 바인딩할 프로퍼티 경로입니다.",
    "Property path used for data binding.",
  ),
);
const PROPERTY_ATTRIBUTE = optionalAttribute(
  "property",
  localize(
    "설정하거나 읽을 JavaBean/Map 프로퍼티 이름입니다.",
    "JavaBean or Map property name to read or write.",
  ),
);
const READONLY_ATTRIBUTE = optionalAttribute(
  "readonly",
  localize(
    "렌더링된 HTML 요소를 읽기 전용으로 만듭니다.",
    "Makes the rendered element read-only.",
  ),
);
const ROWS_ATTRIBUTE = optionalAttribute(
  "rows",
  localize(
    "textarea의 행 수입니다. HTML에서는 사실상 필수에 가깝습니다.",
    "Number of textarea rows. In practice this is close to required in HTML.",
  ),
);
const SCOPE_ATTRIBUTE = optionalAttribute(
  "scope",
  localize(
    "내보낸 변수(`var`)를 저장할 범위입니다.",
    "Scope used to store the exported `var` variable.",
  ),
  { defaultValue: localize("page", "page") },
);
const SELECTED_ATTRIBUTE = optionalAttribute(
  "selected",
  localize(
    "해당 옵션을 선택된 상태로 렌더링할지 지정합니다.",
    "Controls whether this option is rendered as selected.",
  ),
);
const SERVLET_RELATIVE_ACTION_ATTRIBUTE = optionalAttribute(
  "servletRelativeAction",
  localize(
    "현재 servlet 경로를 기준으로 해석할 action 경로입니다.",
    "Action path resolved relative to the current servlet path.",
  ),
);
const SHOW_PASSWORD_ATTRIBUTE = optionalAttribute(
  "showPassword",
  localize(
    "기존 비밀번호 값을 다시 렌더링할지 지정합니다.",
    "Controls whether the existing password value is rendered again.",
  ),
  { defaultValue: localize("false", "false") },
);
const SIZE_ATTRIBUTE = optionalAttribute(
  "size",
  localize(
    "입력창 또는 select의 표시 크기입니다.",
    "Display size of the input or select element.",
  ),
);
const STEP_ATTRIBUTE = optionalAttribute(
  "step",
  localize(
    "반복 시 건너뛸 간격입니다.",
    "Step interval used during iteration.",
  ),
  { defaultValue: localize("1", "1") },
);
const TABINDEX_ATTRIBUTE = optionalAttribute(
  "tabindex",
  localize(
    "키보드 탭 이동 순서를 지정합니다.",
    "Specifies keyboard tab navigation order.",
  ),
);
const TARGET_ATTRIBUTE = optionalAttribute(
  "target",
  localize(
    "폼 제출 결과를 열 대상 프레임/창입니다.",
    "Target frame or window for the form submission result.",
  ),
);
const TARGET_OBJECT_ATTRIBUTE = optionalAttribute(
  "target",
  localize(
    "값을 설정할 대상 객체입니다. JavaBean 또는 Map이어야 합니다.",
    "Target object to update. Must be a JavaBean or Map.",
  ),
);
const TEST_ATTRIBUTE = requiredAttribute(
  "test",
  localize(
    "본문을 렌더링할지 결정하는 조건식입니다.",
    "Condition that decides whether the tag body is rendered.",
  ),
);
const TITLE_ATTRIBUTE = optionalAttribute(
  "title",
  localize(
    "보조 설명을 위한 `title` 속성입니다.",
    "`title` attribute for supplemental help text.",
  ),
);
const URL_ATTRIBUTE = requiredAttribute(
  "url",
  localize("가져오거나 이동할 대상 URL입니다.", "URL of the target resource."),
);
const URL_OPTIONAL_ATTRIBUTE = optionalAttribute(
  "url",
  localize("가져오거나 이동할 대상 URL입니다.", "URL of the target resource."),
);
const VALUE_ATTRIBUTE = optionalAttribute(
  "value",
  localize(
    "렌더링하거나 바인딩에 사용할 값입니다.",
    "Value used for rendering or binding.",
  ),
);
const VAR_ATTRIBUTE = optionalAttribute(
  "var",
  localize(
    "내보낼 scoped 변수 이름입니다.",
    "Name of the scoped variable to export.",
  ),
);
const VAR_READER_ATTRIBUTE = optionalAttribute(
  "varReader",
  localize(
    "가져온 내용을 `Reader`로 노출할 scoped 변수 이름입니다.",
    "Name of the scoped variable that exposes imported content as a `Reader`.",
  ),
);
const VAR_STATUS_ATTRIBUTE = optionalAttribute(
  "varStatus",
  localize(
    "반복 상태를 담을 scoped 변수 이름입니다.",
    "Name of the scoped variable that stores iteration status.",
  ),
);

const BLUR_CHANGE_MOUSE_KEY_EVENTS = [
  eventAttribute(
    "onblur",
    localize(
      "포커스를 잃을 때 실행할 이벤트 핸들러입니다.",
      "Event handler fired when focus is lost.",
    ),
  ),
  eventAttribute(
    "onchange",
    localize(
      "값이 바뀔 때 실행할 이벤트 핸들러입니다.",
      "Event handler fired when the value changes.",
    ),
  ),
  eventAttribute(
    "onclick",
    localize(
      "클릭 시 실행할 이벤트 핸들러입니다.",
      "Event handler fired on click.",
    ),
  ),
  eventAttribute(
    "ondblclick",
    localize(
      "더블클릭 시 실행할 이벤트 핸들러입니다.",
      "Event handler fired on double click.",
    ),
  ),
  eventAttribute(
    "onfocus",
    localize(
      "포커스를 얻을 때 실행할 이벤트 핸들러입니다.",
      "Event handler fired when focus is gained.",
    ),
  ),
  eventAttribute(
    "onkeydown",
    localize(
      "키를 누를 때 실행할 이벤트 핸들러입니다.",
      "Event handler fired when a key is pressed.",
    ),
  ),
  eventAttribute(
    "onkeypress",
    localize(
      "문자 입력 키 처리 시 실행할 이벤트 핸들러입니다.",
      "Event handler fired during keypress processing.",
    ),
  ),
  eventAttribute(
    "onkeyup",
    localize(
      "키를 뗄 때 실행할 이벤트 핸들러입니다.",
      "Event handler fired when a key is released.",
    ),
  ),
  eventAttribute(
    "onmousedown",
    localize(
      "마우스 버튼을 누를 때 실행할 이벤트 핸들러입니다.",
      "Event handler fired when the mouse button is pressed.",
    ),
  ),
  eventAttribute(
    "onmousemove",
    localize(
      "마우스를 움직일 때 실행할 이벤트 핸들러입니다.",
      "Event handler fired when the mouse moves.",
    ),
  ),
  eventAttribute(
    "onmouseout",
    localize(
      "마우스가 요소를 벗어날 때 실행할 이벤트 핸들러입니다.",
      "Event handler fired when the mouse leaves the element.",
    ),
  ),
  eventAttribute(
    "onmouseover",
    localize(
      "마우스가 요소 위로 올라올 때 실행할 이벤트 핸들러입니다.",
      "Event handler fired when the mouse enters the element.",
    ),
  ),
  eventAttribute(
    "onmouseup",
    localize(
      "마우스 버튼을 뗄 때 실행할 이벤트 핸들러입니다.",
      "Event handler fired when the mouse button is released.",
    ),
  ),
] as const;

const CLICK_MOUSE_KEY_EVENTS = [
  eventAttribute(
    "onclick",
    localize(
      "클릭 시 실행할 이벤트 핸들러입니다.",
      "Event handler fired on click.",
    ),
  ),
  eventAttribute(
    "ondblclick",
    localize(
      "더블클릭 시 실행할 이벤트 핸들러입니다.",
      "Event handler fired on double click.",
    ),
  ),
  eventAttribute(
    "onkeydown",
    localize(
      "키를 누를 때 실행할 이벤트 핸들러입니다.",
      "Event handler fired when a key is pressed.",
    ),
  ),
  eventAttribute(
    "onkeypress",
    localize(
      "문자 입력 키 처리 시 실행할 이벤트 핸들러입니다.",
      "Event handler fired during keypress processing.",
    ),
  ),
  eventAttribute(
    "onkeyup",
    localize(
      "키를 뗄 때 실행할 이벤트 핸들러입니다.",
      "Event handler fired when a key is released.",
    ),
  ),
  eventAttribute(
    "onmousedown",
    localize(
      "마우스 버튼을 누를 때 실행할 이벤트 핸들러입니다.",
      "Event handler fired when the mouse button is pressed.",
    ),
  ),
  eventAttribute(
    "onmousemove",
    localize(
      "마우스를 움직일 때 실행할 이벤트 핸들러입니다.",
      "Event handler fired when the mouse moves.",
    ),
  ),
  eventAttribute(
    "onmouseout",
    localize(
      "마우스가 요소를 벗어날 때 실행할 이벤트 핸들러입니다.",
      "Event handler fired when the mouse leaves the element.",
    ),
  ),
  eventAttribute(
    "onmouseover",
    localize(
      "마우스가 요소 위로 올라올 때 실행할 이벤트 핸들러입니다.",
      "Event handler fired when the mouse enters the element.",
    ),
  ),
  eventAttribute(
    "onmouseup",
    localize(
      "마우스 버튼을 뗄 때 실행할 이벤트 핸들러입니다.",
      "Event handler fired when the mouse button is released.",
    ),
  ),
] as const;

const FORM_EVENTS = [
  ...CLICK_MOUSE_KEY_EVENTS,
  eventAttribute(
    "onreset",
    localize(
      "폼이 reset 될 때 실행할 이벤트 핸들러입니다.",
      "Event handler fired when the form is reset.",
    ),
  ),
  eventAttribute(
    "onsubmit",
    localize(
      "폼이 submit 될 때 실행할 이벤트 핸들러입니다.",
      "Event handler fired when the form is submitted.",
    ),
  ),
] as const;

const TEXT_INPUT_ATTRIBUTES = [
  ACCESSKEY_ATTRIBUTE,
  CSS_CLASS_ATTRIBUTE,
  CSS_ERROR_CLASS_ATTRIBUTE,
  CSS_STYLE_ATTRIBUTE,
  DIR_ATTRIBUTE,
  DISABLED_ATTRIBUTE,
  HTML_ESCAPE_ATTRIBUTE,
  ID_ATTRIBUTE,
  LANG_ATTRIBUTE,
  MAXLENGTH_ATTRIBUTE,
  ...BLUR_CHANGE_MOUSE_KEY_EVENTS,
  PATH_ATTRIBUTE,
  READONLY_ATTRIBUTE,
  SIZE_ATTRIBUTE,
  TABINDEX_ATTRIBUTE,
  TITLE_ATTRIBUTE,
] as const;

const EXTENDED_TEXT_INPUT_ATTRIBUTES = [
  ...TEXT_INPUT_ATTRIBUTES,
  ALT_ATTRIBUTE,
  AUTOCOMPLETE_ATTRIBUTE,
  eventAttribute(
    "onselect",
    localize(
      "텍스트 선택 시 실행할 이벤트 핸들러입니다.",
      "Event handler fired when text is selected.",
    ),
  ),
] as const;

const OPTION_ITEM_ATTRIBUTES = [
  CSS_CLASS_ATTRIBUTE,
  CSS_ERROR_CLASS_ATTRIBUTE,
  CSS_STYLE_ATTRIBUTE,
  DIR_ATTRIBUTE,
  DISABLED_ATTRIBUTE,
  HTML_ESCAPE_ATTRIBUTE,
  ID_ATTRIBUTE,
  ITEM_LABEL_ATTRIBUTE,
  ITEMS_REQUIRED_ATTRIBUTE,
  ITEM_VALUE_ATTRIBUTE,
  LANG_ATTRIBUTE,
  ...CLICK_MOUSE_KEY_EVENTS,
  TITLE_ATTRIBUTE,
] as const;

const JSTL_CATCH_ATTRIBUTES = [VAR_ATTRIBUTE] as const;
const JSTL_IF_ATTRIBUTES = [
  TEST_ATTRIBUTE,
  optionalAttribute(
    "var",
    localize(
      "조건식 평가 결과(Boolean)를 저장할 scoped 변수 이름입니다.",
      "Name of the scoped variable that stores the Boolean result of the condition.",
    ),
  ),
  SCOPE_ATTRIBUTE,
] as const;
const JSTL_IMPORT_ATTRIBUTES = [
  URL_ATTRIBUTE,
  VAR_ATTRIBUTE,
  SCOPE_ATTRIBUTE,
  VAR_READER_ATTRIBUTE,
  CONTEXT_ATTRIBUTE,
  optionalAttribute(
    "charEncoding",
    localize(
      "가져올 리소스의 문자 인코딩입니다.",
      "Character encoding of the resource being imported.",
    ),
  ),
] as const;
const JSTL_FOR_EACH_ATTRIBUTES = [
  ITEMS_OPTIONAL_ATTRIBUTE,
  optionalAttribute(
    "begin",
    localize(
      "반복 시작 인덱스입니다. `items`가 없으면 시작 숫자로 사용됩니다.",
      "Start index for iteration. If `items` is omitted, this becomes the starting number.",
    ),
  ),
  optionalAttribute(
    "end",
    localize(
      "반복 종료 인덱스입니다. `items`가 있으면 inclusive 기준입니다.",
      "End index for iteration. Inclusive when `items` is provided.",
    ),
  ),
  STEP_ATTRIBUTE,
  optionalAttribute(
    "var",
    localize(
      "현재 반복 항목을 담을 scoped 변수 이름입니다.",
      "Name of the scoped variable for the current iterated item.",
    ),
  ),
  VAR_STATUS_ATTRIBUTE,
] as const;
const JSTL_FOR_TOKENS_ATTRIBUTES = [
  ITEMS_REQUIRED_ATTRIBUTE,
  DELIMS_ATTRIBUTE,
  optionalAttribute(
    "begin",
    localize(
      "토큰 반복 시작 인덱스입니다.",
      "Start index for token iteration.",
    ),
  ),
  optionalAttribute(
    "end",
    localize(
      "토큰 반복 종료 인덱스입니다(inclusive).",
      "End index for token iteration (inclusive).",
    ),
  ),
  STEP_ATTRIBUTE,
  optionalAttribute(
    "var",
    localize(
      "현재 토큰을 담을 scoped 변수 이름입니다.",
      "Name of the scoped variable for the current token.",
    ),
  ),
  VAR_STATUS_ATTRIBUTE,
] as const;
const JSTL_OUT_ATTRIBUTES = [
  requiredAttribute(
    "value",
    localize("출력할 표현식 결과입니다.", "Expression result to render."),
  ),
  optionalAttribute(
    "default",
    localize(
      "`value`가 null일 때 대신 출력할 기본값입니다.",
      "Fallback value rendered when `value` is null.",
    ),
  ),
  optionalAttribute(
    "escapeXml",
    localize(
      "특수 문자를 HTML/XML 엔티티로 이스케이프할지 결정합니다.",
      "Controls whether special characters are escaped as HTML/XML entities.",
    ),
    { defaultValue: localize("true", "true") },
  ),
] as const;
const JSTL_PARAM_ATTRIBUTES = [
  requiredAttribute(
    "name",
    localize(
      "쿼리 문자열 파라미터 이름입니다.",
      "Query string parameter name.",
    ),
  ),
  optionalAttribute(
    "value",
    localize("쿼리 문자열 파라미터 값입니다.", "Query string parameter value."),
  ),
] as const;
const JSTL_REDIRECT_ATTRIBUTES = [
  URL_OPTIONAL_ATTRIBUTE,
  CONTEXT_ATTRIBUTE,
] as const;
const JSTL_REMOVE_ATTRIBUTES = [
  requiredAttribute(
    "var",
    localize(
      "제거할 scoped 변수 이름입니다.",
      "Name of the scoped variable to remove.",
    ),
  ),
  SCOPE_ATTRIBUTE,
] as const;
const JSTL_SET_ATTRIBUTES = [
  VAR_ATTRIBUTE,
  VALUE_ATTRIBUTE,
  TARGET_OBJECT_ATTRIBUTE,
  PROPERTY_ATTRIBUTE,
  SCOPE_ATTRIBUTE,
] as const;
const JSTL_URL_ATTRIBUTES = [
  VAR_ATTRIBUTE,
  SCOPE_ATTRIBUTE,
  optionalAttribute(
    "value",
    localize("가공할 URL입니다.", "URL to be processed and encoded."),
  ),
  CONTEXT_ATTRIBUTE,
] as const;
const JSTL_WHEN_ATTRIBUTES = [TEST_ATTRIBUTE] as const;

const SPRING_BUTTON_ATTRIBUTES = [
  DISABLED_ATTRIBUTE,
  ID_ATTRIBUTE,
  NAME_ATTRIBUTE,
  VALUE_ATTRIBUTE,
] as const;
const SPRING_CHECKBOX_ATTRIBUTES = [
  ACCESSKEY_ATTRIBUTE,
  CSS_CLASS_ATTRIBUTE,
  CSS_ERROR_CLASS_ATTRIBUTE,
  CSS_STYLE_ATTRIBUTE,
  DIR_ATTRIBUTE,
  DISABLED_ATTRIBUTE,
  HTML_ESCAPE_ATTRIBUTE,
  ID_ATTRIBUTE,
  LABEL_ATTRIBUTE,
  LANG_ATTRIBUTE,
  ...BLUR_CHANGE_MOUSE_KEY_EVENTS,
  PATH_ATTRIBUTE,
  TABINDEX_ATTRIBUTE,
  TITLE_ATTRIBUTE,
  VALUE_ATTRIBUTE,
] as const;
const SPRING_CHECKBOXES_ATTRIBUTES = [
  ACCESSKEY_ATTRIBUTE,
  CSS_CLASS_ATTRIBUTE,
  CSS_ERROR_CLASS_ATTRIBUTE,
  CSS_STYLE_ATTRIBUTE,
  DELIMITER_NONE_ATTRIBUTE,
  DIR_ATTRIBUTE,
  DISABLED_ATTRIBUTE,
  ELEMENT_SPAN_ATTRIBUTE,
  HTML_ESCAPE_ATTRIBUTE,
  ID_ATTRIBUTE,
  ITEM_LABEL_ATTRIBUTE,
  ITEMS_REQUIRED_ATTRIBUTE,
  ITEM_VALUE_ATTRIBUTE,
  LANG_ATTRIBUTE,
  ...BLUR_CHANGE_MOUSE_KEY_EVENTS,
  PATH_ATTRIBUTE,
  TABINDEX_ATTRIBUTE,
  TITLE_ATTRIBUTE,
] as const;
const SPRING_ERRORS_ATTRIBUTES = [
  CSS_CLASS_ATTRIBUTE,
  CSS_STYLE_ATTRIBUTE,
  optionalAttribute(
    "delimiter",
    localize(
      "여러 오류 메시지 사이에 넣을 구분자입니다.",
      "Delimiter inserted between multiple error messages.",
    ),
    { defaultValue: localize("<br/>", "<br/>") },
  ),
  DIR_ATTRIBUTE,
  ELEMENT_ATTRIBUTE,
  HTML_ESCAPE_ATTRIBUTE,
  ID_ATTRIBUTE,
  LANG_ATTRIBUTE,
  ...CLICK_MOUSE_KEY_EVENTS,
  optionalAttribute(
    "path",
    localize(
      "오류를 조회할 바인딩 경로입니다. 생략하면 객체 수준 오류를 표시할 수 있습니다.",
      "Binding path used to resolve errors. If omitted, object-level errors can be shown.",
    ),
  ),
  TABINDEX_ATTRIBUTE,
  TITLE_ATTRIBUTE,
] as const;
const SPRING_FORM_ATTRIBUTES = [
  ACCEPT_CHARSET_ATTRIBUTE,
  ACTION_ATTRIBUTE,
  CSS_CLASS_ATTRIBUTE,
  CSS_STYLE_ATTRIBUTE,
  DIR_ATTRIBUTE,
  ENCTYPE_ATTRIBUTE,
  HTML_ESCAPE_ATTRIBUTE,
  ID_ATTRIBUTE,
  LANG_ATTRIBUTE,
  METHOD_ATTRIBUTE,
  METHOD_PARAM_ATTRIBUTE,
  MODEL_ATTRIBUTE_ATTRIBUTE,
  NAME_ATTRIBUTE,
  ...FORM_EVENTS,
  SERVLET_RELATIVE_ACTION_ATTRIBUTE,
  TARGET_ATTRIBUTE,
  TITLE_ATTRIBUTE,
] as const;
const SPRING_HIDDEN_ATTRIBUTES = [
  HTML_ESCAPE_ATTRIBUTE,
  ID_ATTRIBUTE,
  PATH_ATTRIBUTE,
] as const;
const SPRING_INPUT_ATTRIBUTES = [...EXTENDED_TEXT_INPUT_ATTRIBUTES] as const;
const SPRING_LABEL_ATTRIBUTES = [
  CSS_CLASS_ATTRIBUTE,
  CSS_ERROR_CLASS_ATTRIBUTE,
  CSS_STYLE_ATTRIBUTE,
  DIR_ATTRIBUTE,
  FOR_ATTRIBUTE,
  HTML_ESCAPE_ATTRIBUTE,
  ID_ATTRIBUTE,
  LANG_ATTRIBUTE,
  ...CLICK_MOUSE_KEY_EVENTS,
  requiredAttribute(
    "path",
    localize(
      "레이블을 연결할 바인딩 경로입니다.",
      "Binding path the label should be associated with.",
    ),
  ),
  TITLE_ATTRIBUTE,
] as const;
const SPRING_OPTION_ATTRIBUTES = [
  CSS_CLASS_ATTRIBUTE,
  CSS_ERROR_CLASS_ATTRIBUTE,
  CSS_STYLE_ATTRIBUTE,
  DIR_ATTRIBUTE,
  HTML_ESCAPE_ATTRIBUTE,
  ID_ATTRIBUTE,
  LABEL_ATTRIBUTE,
  LANG_ATTRIBUTE,
  ...CLICK_MOUSE_KEY_EVENTS,
  requiredAttribute(
    "value",
    localize(
      "이 옵션이 대표하는 값입니다.",
      "Value represented by this option.",
    ),
  ),
  TITLE_ATTRIBUTE,
] as const;
const SPRING_OPTIONS_ATTRIBUTES = OPTION_ITEM_ATTRIBUTES;
const SPRING_PASSWORD_ATTRIBUTES = [
  ...EXTENDED_TEXT_INPUT_ATTRIBUTES,
  SHOW_PASSWORD_ATTRIBUTE,
] as const;
const SPRING_RADIOBUTTON_ATTRIBUTES = [
  ACCESSKEY_ATTRIBUTE,
  CSS_CLASS_ATTRIBUTE,
  CSS_ERROR_CLASS_ATTRIBUTE,
  CSS_STYLE_ATTRIBUTE,
  DIR_ATTRIBUTE,
  DISABLED_ATTRIBUTE,
  HTML_ESCAPE_ATTRIBUTE,
  ID_ATTRIBUTE,
  LABEL_ATTRIBUTE,
  LANG_ATTRIBUTE,
  ...BLUR_CHANGE_MOUSE_KEY_EVENTS,
  PATH_ATTRIBUTE,
  TABINDEX_ATTRIBUTE,
  TITLE_ATTRIBUTE,
  requiredAttribute(
    "value",
    localize(
      "이 radio 버튼이 대표하는 값입니다.",
      "Value represented by this radio button.",
    ),
  ),
] as const;
const SPRING_RADIOBUTTONS_ATTRIBUTES = [
  ACCESSKEY_ATTRIBUTE,
  CSS_CLASS_ATTRIBUTE,
  CSS_ERROR_CLASS_ATTRIBUTE,
  CSS_STYLE_ATTRIBUTE,
  DELIMITER_NONE_ATTRIBUTE,
  DIR_ATTRIBUTE,
  DISABLED_ATTRIBUTE,
  ELEMENT_SPAN_ATTRIBUTE,
  HTML_ESCAPE_ATTRIBUTE,
  ID_ATTRIBUTE,
  ITEM_LABEL_ATTRIBUTE,
  ITEMS_REQUIRED_ATTRIBUTE,
  ITEM_VALUE_ATTRIBUTE,
  LANG_ATTRIBUTE,
  ...BLUR_CHANGE_MOUSE_KEY_EVENTS,
  PATH_ATTRIBUTE,
  TABINDEX_ATTRIBUTE,
  TITLE_ATTRIBUTE,
] as const;
const SPRING_SELECT_ATTRIBUTES = [
  ACCESSKEY_ATTRIBUTE,
  CSS_CLASS_ATTRIBUTE,
  CSS_ERROR_CLASS_ATTRIBUTE,
  CSS_STYLE_ATTRIBUTE,
  DIR_ATTRIBUTE,
  DISABLED_ATTRIBUTE,
  HTML_ESCAPE_ATTRIBUTE,
  ID_ATTRIBUTE,
  ITEM_LABEL_ATTRIBUTE,
  ITEMS_OPTIONAL_ATTRIBUTE,
  ITEM_VALUE_ATTRIBUTE,
  LANG_ATTRIBUTE,
  MULTIPLE_ATTRIBUTE,
  ...BLUR_CHANGE_MOUSE_KEY_EVENTS,
  PATH_ATTRIBUTE,
  SIZE_ATTRIBUTE,
  TABINDEX_ATTRIBUTE,
  TITLE_ATTRIBUTE,
] as const;
const SPRING_TEXTAREA_ATTRIBUTES = [
  ACCESSKEY_ATTRIBUTE,
  COLS_ATTRIBUTE,
  CSS_CLASS_ATTRIBUTE,
  CSS_ERROR_CLASS_ATTRIBUTE,
  CSS_STYLE_ATTRIBUTE,
  DIR_ATTRIBUTE,
  DISABLED_ATTRIBUTE,
  HTML_ESCAPE_ATTRIBUTE,
  ID_ATTRIBUTE,
  LANG_ATTRIBUTE,
  ...BLUR_CHANGE_MOUSE_KEY_EVENTS,
  eventAttribute(
    "onselect",
    localize(
      "텍스트 선택 시 실행할 이벤트 핸들러입니다.",
      "Event handler fired when text is selected.",
    ),
  ),
  PATH_ATTRIBUTE,
  READONLY_ATTRIBUTE,
  ROWS_ATTRIBUTE,
  TABINDEX_ATTRIBUTE,
  TITLE_ATTRIBUTE,
] as const;

export const TAGS_BY_URI: Record<string, TagSpec[]> = {
  "jakarta.tags.core": [
    {
      name: "catch",
      snippet: 'catch var="${1:error}">\n\t$0\n</{{prefix}}:catch>',
      description: localize(
        "태그 본문에서 발생한 예외를 잡습니다.",
        "Catch an exception from the tag body.",
      ),
      attributes: JSTL_CATCH_ATTRIBUTES,
      notes: [
        localize(
          "`var`는 page scope에 중첩 가시성으로 노출됩니다.",
          "`var` is exposed with nested visibility in page scope.",
        ),
        localize(
          "예외가 발생하지 않으면 `var`는 제거됩니다.",
          "`var` is removed when no exception occurs.",
        ),
      ],
    },
    {
      name: "choose",
      snippet: "choose>\n\t$0\n</{{prefix}}:choose>",
      description: localize(
        "서로 배타적인 조건 분기를 묶습니다.",
        "Group mutually exclusive conditional branches.",
      ),
      attributes: [],
      notes: [
        localize(
          "`<c:when>`과 선택적으로 `<c:otherwise>`를 자식으로 둡니다.",
          "Use child `<c:when>` tags and an optional `<c:otherwise>` tag.",
        ),
      ],
    },
    {
      name: "if",
      snippet: 'if test="${1}">\n\t$0\n</{{prefix}}:if>',
      description: localize(
        "조건이 참일 때만 본문을 렌더링합니다.",
        "Render the body when the condition is true.",
      ),
      attributes: JSTL_IF_ATTRIBUTES,
    },
    {
      name: "import",
      snippet: 'import url="${1}" var="${2}">\n\t$0\n</{{prefix}}:import>',
      description: localize(
        "URL 또는 리소스의 내용을 가져옵니다.",
        "Load content from a URL or resource.",
      ),
      attributes: JSTL_IMPORT_ATTRIBUTES,
      notes: [
        localize(
          "`var`를 쓰면 문자열 결과가 저장되고, `varReader`를 쓰면 `Reader`로 접근할 수 있습니다.",
          "Use `var` to store the imported content as a string, or `varReader` to access it as a `Reader`.",
        ),
      ],
    },
    {
      name: "forEach",
      snippet:
        'forEach items="${1}" var="${2:item}">\n\t$0\n</{{prefix}}:forEach>',
      description: localize(
        "컬렉션을 반복 순회합니다.",
        "Iterate over a collection.",
      ),
      attributes: JSTL_FOR_EACH_ATTRIBUTES,
    },
    {
      name: "forTokens",
      snippet:
        'forTokens items="${1}" delims="${2:,}" var="${3:token}">\n\t$0\n</{{prefix}}:forTokens>',
      description: localize(
        "문자열을 토큰으로 나눠 반복합니다.",
        "Iterate over tokenized text.",
      ),
      attributes: JSTL_FOR_TOKENS_ATTRIBUTES,
    },
    {
      name: "out",
      snippet: 'out value="${1}" default="${2}" />',
      description: localize(
        "응답에 값을 출력합니다.",
        "Write a value to the response.",
      ),
      attributes: JSTL_OUT_ATTRIBUTES,
    },
    {
      name: "otherwise",
      snippet: "otherwise>\n\t$0\n</{{prefix}}:otherwise>",
      description: localize(
        "choose/when에서 기본 분기로 사용됩니다.",
        "Fallback branch for choose/when.",
      ),
      attributes: [],
    },
    {
      name: "param",
      snippet: 'param name="${1}" value="${2}" />',
      description: localize(
        "url, import, redirect 태그에 파라미터를 추가합니다.",
        "Add a parameter to url, import, or redirect.",
      ),
      attributes: JSTL_PARAM_ATTRIBUTES,
      notes: [
        localize(
          "`value`를 생략하면 태그 본문을 파라미터 값으로 사용할 수 있습니다.",
          "If `value` is omitted, the tag body can be used as the parameter value.",
        ),
      ],
    },
    {
      name: "redirect",
      snippet: 'redirect url="${1}">\n\t$0\n</{{prefix}}:redirect>',
      description: localize(
        "선택적 파라미터와 함께 redirect를 보냅니다.",
        "Send a redirect with optional parameters.",
      ),
      attributes: JSTL_REDIRECT_ATTRIBUTES,
    },
    {
      name: "remove",
      snippet: 'remove var="${1}" scope="${2:request}" />',
      description: localize(
        "scoped 변수를 제거합니다.",
        "Remove a scoped variable.",
      ),
      attributes: JSTL_REMOVE_ATTRIBUTES,
    },
    {
      name: "set",
      snippet: 'set var="${1}" value="${2}" scope="${3:page}" />',
      description: localize(
        "값을 scoped 변수나 객체 프로퍼티에 저장합니다.",
        "Store a value in a scoped variable.",
      ),
      attributes: JSTL_SET_ATTRIBUTES,
      notes: [
        localize(
          "`var`를 쓰면 scoped 변수에 저장하고, `target`과 `property`를 쓰면 객체 프로퍼티에 값을 씁니다.",
          "Use `var` to store into a scoped variable, or `target` with `property` to write into an object property.",
        ),
        localize(
          "`value`를 생략하면 태그 본문 결과를 값으로 사용합니다.",
          "If `value` is omitted, the tag body result is used as the value.",
        ),
      ],
    },
    {
      name: "url",
      snippet: 'url value="${1}" var="${2}">\n\t$0\n</{{prefix}}:url>',
      description: localize(
        "선택적 파라미터를 포함한 URL을 생성합니다.",
        "Build a URL with optional parameters.",
      ),
      attributes: JSTL_URL_ATTRIBUTES,
    },
    {
      name: "when",
      snippet: 'when test="${1}">\n\t$0\n</{{prefix}}:when>',
      description: localize(
        "choose 내부의 조건 분기입니다.",
        "Conditional branch inside choose.",
      ),
      attributes: JSTL_WHEN_ATTRIBUTES,
    },
  ],
  "http://www.springframework.org/tags/form": [
    {
      name: "button",
      snippet: 'button name="${1}" value="${2}">$0</{{prefix}}:button>',
      description: localize(
        "폼 컨텍스트에 바인딩된 HTML button을 렌더링합니다.",
        "Render an HTML button bound to the form context.",
      ),
      attributes: SPRING_BUTTON_ATTRIBUTES,
    },
    {
      name: "form",
      snippet:
        'form modelAttribute="${1}" method="${2:post}">\n\t$0\n</{{prefix}}:form>',
      description: localize(
        "Spring form 루트 태그입니다.",
        "Spring form root tag.",
      ),
      attributes: SPRING_FORM_ATTRIBUTES,
    },
    {
      name: "checkbox",
      snippet: 'checkbox path="${1}" />',
      description: localize(
        "단일 checkbox input을 렌더링합니다.",
        "Render a single checkbox input.",
      ),
      attributes: SPRING_CHECKBOX_ATTRIBUTES,
    },
    {
      name: "checkboxes",
      snippet:
        'checkboxes path="${1}" items="${2}" itemValue="${3}" itemLabel="${4}" />',
      description: localize(
        "컬렉션에서 여러 checkbox input을 렌더링합니다.",
        "Render multiple checkbox inputs from a collection.",
      ),
      attributes: SPRING_CHECKBOXES_ATTRIBUTES,
    },
    {
      name: "input",
      snippet: 'input path="${1}" />',
      description: localize(
        "Spring form input 태그입니다.",
        "Spring form input.",
      ),
      attributes: SPRING_INPUT_ATTRIBUTES,
    },
    {
      name: "password",
      snippet: 'password path="${1}" />',
      description: localize(
        "Spring form password 태그입니다.",
        "Spring form password.",
      ),
      attributes: SPRING_PASSWORD_ATTRIBUTES,
    },
    {
      name: "hidden",
      snippet: 'hidden path="${1}" />',
      description: localize(
        "Spring hidden input 태그입니다.",
        "Spring hidden input.",
      ),
      attributes: SPRING_HIDDEN_ATTRIBUTES,
    },
    {
      name: "textarea",
      snippet: 'textarea path="${1}">$0</{{prefix}}:textarea>',
      description: localize("Spring textarea 태그입니다.", "Spring textarea."),
      attributes: SPRING_TEXTAREA_ATTRIBUTES,
    },
    {
      name: "select",
      snippet: 'select path="${1}">\n\t$0\n</{{prefix}}:select>',
      description: localize("Spring select 태그입니다.", "Spring select."),
      attributes: SPRING_SELECT_ATTRIBUTES,
      notes: [
        localize(
          "`items`를 직접 넘기거나 내부에 `<form:option>` 또는 `<form:options>`를 둘 수 있습니다.",
          "You can pass `items` directly or place `<form:option>` / `<form:options>` tags inside it.",
        ),
      ],
    },
    {
      name: "option",
      snippet: 'option value="${1}">$0</{{prefix}}:option>',
      description: localize("Spring option 태그입니다.", "Spring option."),
      attributes: SPRING_OPTION_ATTRIBUTES,
    },
    {
      name: "options",
      snippet: 'options items="${1}" />',
      description: localize(
        "컬렉션 기반 Spring options 태그입니다.",
        "Spring options from a collection.",
      ),
      attributes: SPRING_OPTIONS_ATTRIBUTES,
    },
    {
      name: "errors",
      snippet: 'errors path="${1}" cssClass="${2:error}" />',
      description: localize(
        "검증 오류를 출력합니다.",
        "Validation error output.",
      ),
      attributes: SPRING_ERRORS_ATTRIBUTES,
    },
    {
      name: "label",
      snippet: 'label path="${1}">$0</{{prefix}}:label>',
      description: localize("Spring label 태그입니다.", "Spring label."),
      attributes: SPRING_LABEL_ATTRIBUTES,
    },
    {
      name: "radiobutton",
      snippet: 'radiobutton path="${1}" value="${2}" />',
      description: localize(
        "단일 radio input을 렌더링합니다.",
        "Render a single radio input.",
      ),
      attributes: SPRING_RADIOBUTTON_ATTRIBUTES,
    },
    {
      name: "radiobuttons",
      snippet:
        'radiobuttons path="${1}" items="${2}" itemValue="${3}" itemLabel="${4}" />',
      description: localize(
        "컬렉션에서 여러 radio input을 렌더링합니다.",
        "Render multiple radio inputs from a collection.",
      ),
      attributes: SPRING_RADIOBUTTONS_ATTRIBUTES,
    },
  ],
};

const BUILTIN_TAGLIBS: readonly BuiltinTaglibDefinition[] = [
  {
    canonicalUri: "jakarta.tags.core",
    defaultPrefix: "c",
    description: localize(
      "Jakarta Standard Tag Library core 태그들입니다.",
      "Jakarta Standard Tag Library core tags.",
    ),
    uris: [
      "jakarta.tags.core",
      "http://java.sun.com/jsp/jstl/core",
      "http://xmlns.jcp.org/jsp/jstl/core",
    ],
  },
  {
    canonicalUri: "http://www.springframework.org/tags/form",
    defaultPrefix: "form",
    description: localize(
      "Spring MVC form 바인딩 태그들입니다.",
      "Spring MVC form binding tags.",
    ),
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

export function findTagNameAtOffset(
  lineText: string,
  offset: number,
): TagNameMatch | undefined {
  const tagPattern = /<\/?([A-Za-z_][\w.-]*):([\w-]+)/g;
  let match: RegExpExecArray | null;

  while ((match = tagPattern.exec(lineText)) !== null) {
    const fullMatch = match[0];
    const prefix = match[1];
    const tagName = match[2];
    const isClosingTag = fullMatch.startsWith("</");
    const start = match.index + (isClosingTag ? 2 : 1);
    const end = start + `${prefix}:${tagName}`.length;

    if (offset >= start && offset < end) {
      return {
        prefix,
        tagName,
        start,
        end,
        isClosingTag,
      };
    }
  }

  return undefined;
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

export function getTagSpec(
  taglib: TaglibInfo,
  tagName: string,
): TagSpec | undefined {
  return getTagSpecsForTaglib(taglib).find((tag) => tag.name === tagName);
}

export function renderTagDocumentation(
  taglib: TaglibInfo,
  tag: TagSpec,
  prefix = taglib.prefix,
  locale: SupportedLocale = "en",
): string {
  const title = `**\`${prefix}:${tag.name}\`**`;
  const description = localizeText(
    tag.description,
    locale,
    locale === "ko" ? "JSP 태그" : "JSP tag",
  );
  const lines = [
    title,
    "",
    description,
    "",
    `${locale === "ko" ? "URI" : "URI"}: \`${taglib.uri}\``,
  ];

  if (taglib.canonicalUri !== taglib.uri) {
    lines.push(
      `${locale === "ko" ? "정규 URI" : "Canonical URI"}: \`${taglib.canonicalUri}\``,
    );
  }

  if (tag.attributes && tag.attributes.length > 0) {
    lines.push(
      "",
      locale === "ko"
        ? "| 속성 | 필수 | 기본값 | 설명 |"
        : "| Attribute | Required | Default | Description |",
      "| --- | --- | --- | --- |",
    );

    for (const attribute of tag.attributes) {
      lines.push(
        `| \`${escapeMarkdownTableCell(attribute.name)}\` | ${
          attribute.required ? "Y" : "N"
        } | ${
          attribute.defaultValue
            ? `\`${escapeMarkdownTableCell(localizeText(attribute.defaultValue, locale))}\``
            : "-"
        } | ${escapeMarkdownTableCell(localizeText(attribute.description, locale))} |`,
      );
    }
  } else {
    lines.push(
      "",
      locale === "ko"
        ? "이 태그에는 정의된 속성이 없습니다."
        : "This tag has no defined attributes.",
    );
  }

  if (tag.notes && tag.notes.length > 0) {
    lines.push("", locale === "ko" ? "**참고**" : "**Notes**");

    for (const note of tag.notes) {
      lines.push(`- ${localizeText(note, locale)}`);
    }
  }

  return lines.join("\n");
}

export function renderTagSnippet(snippet: string, prefix: string): string {
  return snippet.replaceAll("{{prefix}}", prefix);
}

export function buildTagCompletionInsertText(
  tag: TagSpec,
  prefix: string,
  hasOpeningBracket: boolean,
): string {
  const tagBody = tag.snippet
    ? renderTagSnippet(tag.snippet, prefix)
    : tag.name;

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

function readOpenAttributeValue(
  attrs: string,
  name: string,
): string | undefined {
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

function escapeMarkdownTableCell(value: string): string {
  return value.replace(/\|/g, "\\|").replace(/\n/g, "<br/>");
}
