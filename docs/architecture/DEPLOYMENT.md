# FiLog — Deployment

## Where it runs

| Part | Runs on | Link |
| --- | --- | --- |
| The app | Users' iPhones, installed from the App Store | [apps.apple.com/app/filog/id6827538749](https://apps.apple.com/app/filog/id6827538749) |
| Beta builds | TestFlight | [testflight.apple.com/join/nVkaZtC4](https://testflight.apple.com/join/nVkaZtC4) |
| iCloud sync (optional) | Apple CloudKit, the user's private database, container `iCloud.com.manhduong2003.filog` | — |
| Privacy policy and support pages | GitHub Pages (separate personal repo) | [privacy](https://duongbean.github.io/filog-legal/privacy.html), [support](https://duongbean.github.io/filog-legal/support.html) |
| CI | GitHub Actions | `.github/workflows/ci.yml` |

There is no server to deploy: no backend, database host or container. That is also why there is no `Dockerfile`: an iOS app cannot run in a Linux container, and nothing else needs hosting.

## How it updates

```
push to main ──► GitHub Actions CI ──► (manual) Xcode Archive ──► TestFlight ──► App Review ──► App Store
                 lint · types ·         on my Mac, signed            beta test        Apple, 1–2 days
                 tests · bundle         with team ZBTP6S3362
```

1. **CI on every push and pull request:** install → lint → type check → unit tests → JavaScript bundle (`npm run build`). A red build blocks the release.
2. **Version bump** (see [Versions](#versions)).
3. **Archive in Xcode:** open `ios/FiLog.xcworkspace`, scheme `FiLog`, destination *Any iOS Device*, **Product → Archive**, then **Distribute App → App Store Connect → Upload**.
4. **TestFlight:** the processed build is installed on a real iPhone and tested before submission.
5. **App Review:** in App Store Connect, create the new version, choose the build, paste the text from [APP_STORE_LISTING.md](../APP_STORE_LISTING.md), submit.
6. **Record:** commit `release: <version> build <n> …` and add an entry to `AI_LOG.md`.

Releases are manual on purpose: signing uses my Apple Developer account, and each build is tested on a phone first. Users get updates through the App Store's automatic updates.

## Versions

The version and build number must match in three files, because `ios/` is maintained by hand ([ADR 0003](adr/0003-maintain-native-ios-project.md)):

| File | Version | Build |
| --- | --- | --- |
| `app.json` | `expo.version` | — |
| `ios/FiLog/Info.plist` | `CFBundleShortVersionString` | `CFBundleVersion` |
| `ios/FiLog.xcodeproj/project.pbxproj` | `MARKETING_VERSION` (×2) | `CURRENT_PROJECT_VERSION` (×2) |

The build number goes up by one for every upload, including rejected ones. `npm run check:ios-config` fails if `app.json` and `Info.plist` disagree.

## Where settings live

| Setting | Where |
| --- | --- |
| Bundle ID, team, signing, iPhone/iPad | `ios/FiLog.xcodeproj/project.pbxproj` |
| Permission texts, URL scheme, encryption answer | `ios/FiLog/Info.plist` (mirrored in `app.json`) |
| iCloud capability and environment | `ios/FiLog/FiLog.Cloud.entitlements`; Debug uses CloudKit Development, Release uses Production |
| Privacy manifest | `ios/FiLog/PrivacyInfo.xcprivacy` |
| Native modules | `modules/filog-photos/expo-module.config.json` |
| Public URLs in the app | `src/constants/links.ts` |
| CloudKit schema | CloudKit Console (Apple), record type `FiLogEntity`, zone `FiLog-v1` |
| Store text, screenshots | `docs/APP_STORE_LISTING.md`, `docs/images/app-store/` |

No secrets are needed: the app has no API keys, and signing certificates stay in the macOS keychain, never in the repo. CI uses no secrets.

## Release history

| Date | Version (build) | Note |
| --- | --- | --- |
| 2026-10-27 | 1.0.0 (1–2) | Build 1 rejected in processing (missing `NSMotionUsageDescription`); build 2 passed |
| 2026-10-29 | 1.0.0 (3–4) | New screenshots (3); build 4 shipped 1.0.0 with tips switched off |
| 2026-11-04 | 1.0.0 (5) | Original film covers restored |
| 2026-11-11 | 1.0.1 (9–10) | Build 9 rejected under 2.1(b) (tip product could not load); build 10 with tips off |
| 2026-11-16 | 1.0.2 (11) | Rejected under 2.1(b): in-app purchases attached while tips are off |
| 2026-11-18 | 1.0.3 (12) | Resubmitted without in-app purchases |
| 2026-12-03 | 1.1.0 (13) | Places map, localized place names |

Every release is a commit: `git log --oneline --grep "^release:"`.
