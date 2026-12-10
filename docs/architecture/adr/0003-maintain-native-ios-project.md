# ADR 0003: Maintain the native iOS project by hand

- **Status:** Accepted
- **Date:** 2026-10-15

## Context

Expo can generate `ios/` from `app.json` (Continuous Native Generation, `expo prebuild`) and build in the cloud with EAS. FiLog needs a custom Swift module, a scene-aware AppDelegate, CloudKit entitlements that switch between Development and Production, and specific signing settings.

## Decision

- Keep `ios/` in git as maintained source. Do not run `expo prebuild --clean`.
- Build, archive and upload with Xcode on my Mac, not EAS.
- Guard the settings that exist in both `app.json` and `Info.plist` with `npm run check:ios-config`.

## Consequences

Good:
- Full control over native code, entitlements and signing; no EAS account or build quota needed.
- The local module autolinks from `modules/filog-photos/expo-module.config.json`.

Bad:
- `app.json` and the native files can drift; Expo Doctor shows a warning about it.
- Version and build numbers must be changed in three files (see [DEPLOYMENT.md](../DEPLOYMENT.md#versions)).
- Releases need a Mac with Xcode; CI can only check the JavaScript side.

Details: [NATIVE_CONFIGURATION.md](../../NATIVE_CONFIGURATION.md).
