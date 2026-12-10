# FiLog — Security audit

Date: 2026-12-10 · Version audited: 1.1.0 (build 13) plus working tree · Auditor: developer, with an AI assistant running the scans

## 1. What there is to protect

| Asset | Where it lives | Who can reach it |
| --- | --- | --- |
| Roll details (film, camera, month, place, lab, notes) | SQLite key-value store in the app sandbox | The app only (iOS sandbox, device encryption) |
| Links to photos (`assetId`, `cloudIdentifier`) | Same store | The app only |
| Original scans | Apple Photos | The user; FiLog reads them only with Photos permission |
| Synced metadata (optional) | CloudKit **private** database of the user's own iCloud account | The user's Apple account only; not the developer |
| Custom film and camera covers | App Documents folder | The app only |

FiLog has **no server, no accounts and no analytics**, so there is no developer-side database to breach and no passwords to leak.

## 2. Checks and results

| # | Check | How | Result |
| --- | --- | --- | --- |
| 1 | Secrets in the repo | `git ls-files` for `.env`, `.p8`, `.p12`, `.pem`, `.mobileprovision`, `GoogleService*`; `git grep` for key/token/password patterns | **Pass.** Only `ios/.xcode.env` (Node path, no secret). `.env*` is in `.gitignore`. |
| 2 | Secrets in CI | Read `.github/workflows/ci.yml` | **Pass.** No secrets used or needed. |
| 3 | Network security | `Info.plist` App Transport Security | **Pass.** `NSAllowsArbitraryLoads = false`; only HTTPS. `NSAllowsLocalNetworking = true` is for the development server. |
| 4 | Outgoing links | Search for `Linking.openURL` | **Pass.** Fixed URLs only (privacy, support, Apple support, ChatGPT). No user input in URLs. |
| 5 | Permissions | `Info.plist`, `app.json` | **Pass.** Photos (read, add-only for saving), location when in use. No background location, camera or microphone request. |
| 6 | Cloud data scope | `FiLogCloudModule.swift`, `cloudProjection.ts` | **Pass.** Private database and private zone only; text fields are whitelisted; no photos uploaded. |
| 7 | Input from storage | `validateRollArchive.ts` | **Pass.** Every load and save is validated; damaged data opens a recovery screen instead of being overwritten. |
| 8 | Privacy manifest | `ios/FiLog/PrivacyInfo.xcprivacy` | **Pass.** No tracking, no collected data, required-reason APIs declared. |
| 9 | Debug logging | `PhotoShareService.ts` | **Pass.** Share debug logging runs only in `__DEV__` builds. |
| 10 | Dependencies | `npm audit --omit=dev` (2026-12-10) | **Findings**, see section 3. |

## 3. Dependency findings

`npm audit` reports **18** advisories (2 critical, 8 high, 8 moderate). None is in FiLog's own code. Triage:

| Package | Severity | Comes from | Reaches the shipped app? | Risk for FiLog |
| --- | --- | --- | --- | --- |
| `cross-spawn`, `shell-quote` | Critical | Expo CLI / Metro tooling | No, build time only on my Mac | Low: needs attacker-controlled build commands; the Windows-only issue does not apply on macOS |
| `@expo/cli`, `zod`, `ws`, `node-forge`, `brace-expansion`, `glob`, `minimatch`, `terser`, `xcode`, `uuid`, `@expo/config-plugins`, `@expo/fingerprint` | High / moderate | Expo build tooling | No | Low: development and CI only, inputs are my own files |
| `query-string` → `decode-uri-component` | High | `expo-router` (deep-link parsing) | **Yes** | Low: a crafted `filog://` link could slow URL parsing (denial of service on the user's own phone). No data exposure. |

**Decision:** no forced upgrade now. `npm audit fix --force` would move Expo SDK versions and needs a full device regression. Plan: apply the fixes that come with the next Expo SDK patch update, then re-run this audit. Dependency changes need the developer's approval (see `CLAUDE.md`).

## 4. Risks accepted

| Risk | Why accepted |
| --- | --- |
| Local data is not encrypted by FiLog itself | iOS encrypts the sandbox with the device passcode (Data Protection). Notes are not sensitive enough for app-level encryption. |
| Deleted rolls keep local history (tombstones, preimages) for sync | Needed so a deleted roll does not come back from another device. Disclosed in the privacy policy. |
| Anyone with the phone unlocked can open FiLog | Same as Photos; no app lock planned. |

## 5. Follow-ups

- [ ] Re-run `npm audit` after the next Expo SDK patch update and apply compatible fixes.
- [ ] Remove the unused `src/database/database.ts` schema (dead code, no security impact).
- [ ] Re-check the privacy manifest against the Xcode privacy report of the next archive.
