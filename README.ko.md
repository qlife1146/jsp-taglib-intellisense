# jsp-taglib-intellisense

원문은 [README.md](README.md)에서 확인할 수 있습니다.

`jsp-taglib-intellisense`는 JSP 프로젝트에서 `taglib` 선언을 읽고, prefix를 인식하는 태그 자동완성과 hover 문서를 제공하는 VS Code 확장입니다.

현재 JSTL core 태그와 Spring form 태그에 대한 내장 메타데이터를 포함하며, hover 내용은 영어와 한국어로 현지화되어 있습니다.

## 기능

- `jakarta.tags.core` URI와 레거시 JSTL core URI를 동일한 내장 태그 세트로 정규화합니다.
- 내장 JSTL core 태그 전체를 지원합니다:
  `catch`, `choose`, `if`, `import`, `forEach`, `forTokens`, `out`, `otherwise`, `param`, `redirect`, `remove`, `set`, `url`, `when`
- 내장 Spring form 태그 전체를 지원합니다:
  `button`, `checkbox`, `checkboxes`, `errors`, `form`, `hidden`, `input`, `label`, `option`, `options`, `password`, `radiobutton`, `radiobuttons`, `select`, `textarea`
- 전통적인 JSP 문법(`<%@ taglib ... %>`)과 XML 문법(`<jsp:directive.taglib ... />`) 모두에서 taglib 지시어 자동완성을 제공합니다.
- taglib 지시어를 작성할 때 `uri`와 `prefix` 값 자동완성을 제공합니다.
- `<%@ include file="..." %>` 및 `<jsp:directive.include ... />` 같은 정적 include를 따라가며 관련 파일 전체에서 선언된 taglib를 수집합니다.
- 일반 텍스트에서 불필요한 제안이 나오지 않도록 `<c:` 같은 실제 태그 시작 문맥에서만 자동완성을 제공합니다.
- `.jsp`, `.jspf`, `.jspx`, `.tag`, `.tagx`를 JSP 관련 파일로 등록하여 확장을 활성화합니다.
- 지원되는 태그 이름에 hover 문서를 표시하며, 다음 정보를 제공합니다:
  `Y` / `N` 필수 여부, 기본값, 속성 설명, 그리고 제공 가능한 경우 태그별 참고 사항
- VS Code UI 언어에 맞춰 hover 문서를 표시합니다:
  한국어 UI에서는 한국어 콘텐츠를, 영어 UI에서는 영어 콘텐츠를 보여줍니다

## 버전 이력

### 0.1.1

- VS Code UI 언어를 기준으로 영어/한국어 현지화 hover 문서를 추가했습니다.
- hover 속성 표의 필수 여부 표시를 `Y` / `N`으로 변경했습니다.
- `0.1.1` 릴리스를 반영하도록 릴리스 노트와 프로젝트 문서를 업데이트했습니다.

### 0.1.0

- 지원되는 태그 이름에 대한 hover 문서를 추가했습니다.
- 태그별 속성 표에 필수 여부, 기본값, 설명을 추가했습니다.
- 현재 기능 구성을 반영하도록 프로젝트 문서를 업데이트했습니다.

### 0.0.2

- 최초 공개 릴리스입니다.
- JSTL core 태그에 대한 prefix 기반 자동완성을 추가했습니다.
- Spring form 태그에 대한 prefix 기반 자동완성을 추가했습니다.
- 전통적인 JSP 문법과 XML 지시어 문법 모두에 대해 taglib 지시어 자동완성을 추가했습니다.
- taglib 수집을 위한 정적 include 순회를 추가했습니다.
- JSP 관련 파일 확장자 등록을 추가했습니다.

## 알려진 제한 사항

- `<jsp:include ...>` 같은 런타임 include는 해석하지 않습니다.
- 현재 내장 메타데이터는 URI 기반 JSTL core 태그와 Spring form 태그로 제한되어 있습니다.
- `tagdir` 기반 사용자 정의 태그 자동완성은 아직 지원하지 않습니다.

## 개발

```bash
npm test
```

이 명령은 TypeScript 컴파일 단계와 현재 단위 테스트 스위트를 실행합니다.
