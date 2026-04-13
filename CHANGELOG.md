# Changelog

All notable changes to `jsp-taglib-intellisense` are documented in this file.

For the Korean version of this document, see [CHANGELOG.ko.md](CHANGELOG.ko.md).

## [0.1.1] - 2026-04-13

### Added

- English/Korean localized hover documentation based on the VS Code UI language.

### Changed

- Updated tag hover attribute tables so required flags are displayed as `Y` / `N`.
- Refined release notes and project documentation for the `0.1.1` release.

## [0.1.0] - 2026-04-13

### Added

- Hover documentation for supported tag names.
- Per-tag attribute tables showing required status, default values, and descriptions.

### Changed

- Reworked the README to describe the current feature set in English.

## [0.0.2] - 2026-04-13

### Added

- Initial public release.
- Prefix-aware completion for built-in JSTL core tags.
- Prefix-aware completion for built-in Spring form tags.
- Taglib directive completion for classic JSP syntax and XML directive syntax.
- Static-include traversal for collecting taglib declarations from related files.
- JSP-related file extension registration for `.jsp`, `.jspf`, `.jspx`, `.tag`, and `.tagx`.
