# FiLog — Handoff

Updated 2026-12-10. Read this first, then [CODE_MAP.md](CODE_MAP.md).

## Current state

- **Live on the App Store:** [FiLog](https://apps.apple.com/app/filog/id6827538749). Latest uploaded build: **1.1.0 (13)**, places map and localized place names (2026-12-03).
- **Code health:** 286 tests pass, lint and type check clean, JavaScript bundle builds. CI runs all four on every push and pull request.
- **`main` is protected:** the ruleset "main: require CI" requires the CI check `check` to pass; repository admins may bypass it to push directly. The class rules also block force-pushes and deleting `main`.
- **Architecture:** one iOS app, no server. Data in a local SQLite key-value store, photos linked from Apple Photos, optional sync to the user's private iCloud. See [ARCHITECTURE.md](architecture/ARCHITECTURE.md).
- **Team:** one developer (duongbean). AI assistant rules in [CLAUDE.md](../CLAUDE.md); log in [AI_LOG.md](../AI_LOG.md).

## How to run it

```bash
npm ci && npm test                      # check the code
cd ios && pod install && cd ..          # native dependencies (Mac)
npx expo start                          # Metro, then build and run: see RUN.md
```

Full steps, including a Simulator build without an Apple account: [guides/RUN.md](guides/RUN.md).

## Open items

| Item | Why it matters | Where |
| --- | --- | --- |
| iPad support is switched on in the working tree (`TARGETED_DEVICE_FAMILY = "1,2"`, `supportsTablet: true`) but not released | Once shipped, iPad cannot be dropped again; needs iPad screenshots and iPad testing | `project.pbxproj`, `app.json` |
| 18 `npm audit` advisories, mostly build tooling; one (`query-string`) reaches the app | Apply with the next Expo SDK patch, then re-audit | [audits/SECURITY.md](audits/SECURITY.md) |
| Peer code review through pull requests | Planned in [AI_WORKFLOW.md](AI_WORKFLOW.md) | GitHub |
| Tips (StoreKit) switched off | Waits for the Paid Apps Agreement; attach no in-app purchases to submissions until then (2.1(b) rejections) | [APP_STORE_LISTING.md](APP_STORE_LISTING.md) |
| Whole-archive JSON save | Will slow down for very large libraries | [ARCHITECTURE.md](architecture/ARCHITECTURE.md#critique) |
| `photoImport.test.cjs` has 148 tests, including cloud sync | Hard to navigate; split by feature | [guides/TESTING.md](guides/TESTING.md) |
| Unused `src/database/database.ts` | Dead code from the first plan | — |

## What to do next

1. Decide on iPad: ship it (screenshots, iPad QA) or revert the two settings before the next archive.
2. Get a peer review through a pull request.
3. Next release: bump the version in three files, archive in Xcode, TestFlight, submit. Steps in [DEPLOYMENT.md](architecture/DEPLOYMENT.md#how-it-updates).
4. Run the next Expo SDK patch update and re-run the security audit.

## Rules for changes

- Style: [guides/STYLE_GUIDE.md](guides/STYLE_GUIDE.md). Tests: [guides/TESTING.md](guides/TESTING.md).
- Never run `expo prebuild --clean`; never rename storage keys `filmer.*.v1` (users' data).
- Every AI-assisted change gets an entry in `AI_LOG.md`.
