# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-04

### Added

- First version of the tpg Geneva integration: one device per tpg stop (minutes before the next two departures, next line and destination), polled from the tpg open-data API.
- Scene trigger `departure_soon`, scene action `get_next_departure` and dashboard widget `next_departures`.
- Manifest texts and documentation in English, French, German and Spanish; Switzerland only (`countries`), cloud transport.

### Changed

- SDK `@gladysassistant/integration-sdk` checked: already at the latest version (0.16.1).

### Removed

- The template's demo devices, Open-Meteo weather example, and their manifest entries, tests and documentation.

[Unreleased]: https://github.com/gboulvin/gladys-tpg-geneva/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-tpg-geneva/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-tpg-geneva/releases/tag/v1.1.0
