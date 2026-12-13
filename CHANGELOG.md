# Changelog

All notable changes to **AID-Getopt** are documented in this file.

## [1.2.1] — 2026-12-13
### Fixed
- **Say-Mode Slash Commands:** Restored merged trailing quote in Say-mode slash commands (`150c7a1`).

## [1.2.0] — 2026-12-02
### Added
- **Ungetopt Layer 1 Parser:** Delegated Layer 1 option parsing to `ungeopt` for `v1.2.0` (`1f4e6c1`, `9ca47f4`).
- **Dev-Library Role & Docs:** Clarified dev-library workflow, aligned CSCP test with SysConfig (`ca96d11`, `171f4d9`), and updated `DISCORD_ANNOUNCEMENT.md` (`dd078ec`).

## [1.1.0] — 2026-11-24
### Added
- **Opt-In POSIX Mode & TypeScript Declarations:** Added POSIX parsing mode and `.d.ts` type definitions (`2e116a8`).
- **CSCP Cross-Slot Discovery:** Embedded `loadCSCP()` bootstrapper and implemented cross-slot `/help` and `--diag` discovery (`76163e1`, `44db699`).
- **Docs & Metadata:** Added `AID_DESCRIPTION.md` and `DISCORD_ANNOUNCEMENT.md` (`f98a181`, `4a72bb3`, `0ef120b`).

## [1.0.1] — 2026-11-13
### Added
- Added 3rd-person & authoring prefix unwrapping, system command state flags, and clean help formatting (`3c2ee7e`).

## [1.0.0] — 2026-11-06
### Added
- Initial `v1.0.0` release of **AID-Getopt**.
