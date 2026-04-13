# jsp-taglib-intellisense

JSP 파일 안의 `taglib` 선언을 읽어서 prefix별 태그 자동완성을 제공합니다.

## Features

- `jakarta.tags.core` 와 구형 JSTL core URI를 같은 스펙으로 정규화해서 `c:if`, `c:forEach` 등을 추천합니다.
- `jakarta.tags.core` 는 현재 `catch`, `choose`, `if`, `import`, `forEach`, `forTokens`, `out`, `otherwise`, `param`, `redirect`, `remove`, `set`, `url`, `when` 전체 태그를 제공합니다.
- `http://www.springframework.org/tags/form` 는 현재 `button`, `checkbox`, `checkboxes`, `errors`, `form`, `hidden`, `input`, `label`, `option`, `options`, `password`, `radiobutton`, `radiobuttons`, `select`, `textarea` 전체 태그를 제공합니다.
- `<%@ ... %>` 와 `<jsp:directive.taglib ... />` 에서 taglib 선언 스니펫, `uri`, `prefix` 값도 자동완성합니다.
- 현재 파일뿐 아니라 static include인 `<%@ include file="..." %>` 와 `<jsp:directive.include ... />` 까지 따라가며 선언된 taglib를 수집합니다.
- `<c:` 처럼 실제 태그 시작 문맥에서만 추천하도록 제한해 일반 텍스트 오탐을 줄입니다.
- `.jsp`, `.jspf`, `.jspx`, `.tag`, `.tagx` 파일을 `jsp` 언어로 인식하도록 등록합니다.

## Known Limitations

- runtime include인 `<jsp:include ...>` 는 해석하지 않습니다.
- 현재는 URI 기반 JSTL core, Spring form 태그만 내장 메타데이터를 제공합니다.
- `tagdir` 기반 custom tag 자동완성은 아직 지원하지 않습니다.
