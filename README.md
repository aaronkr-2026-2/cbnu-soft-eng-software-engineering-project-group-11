# FiLog

[![CI](https://github.com/aaronkr-2026-2/cbnu-soft-eng-software-engineering-project-group-11/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/aaronkr-2026-2/cbnu-soft-eng-software-engineering-project-group-11/actions/workflows/ci.yml)

**A logbook for film photographers.**

**[Download on the App Store](https://apps.apple.com/app/filog/id6827538749)** · iPhone, iOS 16.4 or later · Free

FiLog keeps the story behind every roll — film stock, camera, place and date — together with your scans, organized on your iPhone. No account, no ads, no tracking: your data stays on your device and in your own iCloud.

<p align="center">
  <img src="docs/images/app-store/01-home.png" width="200" alt="Home: every roll at a glance">
  <img src="docs/images/app-store/02-browse-location.png" width="200" alt="Browse rolls by location">
  <img src="docs/images/app-store/03-roll-detail.png" width="200" alt="Roll spec card with film expiry badge">
  <img src="docs/images/app-store/04-film-info.png" width="200" alt="Film introduction page">
</p>
<p align="center">
  <img src="docs/images/app-store/05-viewer.png" width="200" alt="Full-screen photo viewer">
  <img src="docs/images/app-store/06-contact-sheet.png" width="200" alt="Contact sheet in a color negative style">
  <img src="docs/images/app-store/07-statistics.png" width="200" alt="Shooting statistics">
  <img src="docs/images/app-store/08-film-library.png" width="200" alt="Film stock library">
</p>

**On the App Store: version 1.0.0.** Next: **1.1.0 (build 13)** — see [What's new](#whats-new-in-110-build-13).

## Run it

Needs a Mac with Xcode, Node.js 20+ and CocoaPods. FiLog has its own Swift module, so it does not run in Expo Go.

```bash
npm ci                                   # 1. install
cd ios && pod install && cd ..           # 2. native dependencies
npx expo start                           # 3. start Metro, then build and run on a Simulator (next block)
```

```bash
xcodebuild -workspace ios/FiLog.xcworkspace -scheme FiLog -configuration Debug -sdk iphonesimulator \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath ios/build CODE_SIGNING_ALLOWED=NO build
xcrun simctl boot "iPhone 17"; open -a Simulator
xcrun simctl install booted ios/build/Build/Products/Debug-iphonesimulator/FiLog.app
xcrun simctl launch booted com.manhduong2003.filog
```

No Apple account is needed for the Simulator. Running from Xcode, on a real iPhone, and troubleshooting: [docs/guides/RUN.md](docs/guides/RUN.md).

**Test it:** `npm test` (286 tests), `npm run lint`, `npm run typecheck`, `npm run build`. See [docs/guides/TESTING.md](docs/guides/TESTING.md).

## Features

**Log every roll**
- Film stock, camera, format (35mm / 120 / 110), frame count, shooting month, lab and notes
- Film expiry month with an automatic **In date** / **Outdate** badge, plus the date each roll was created
- A spec card on every roll, and a compact header that stays pinned while you browse its photos
- A built-in library of 269 film stocks with package covers, plus your own films and cameras (add your own camera — there are no preset cameras)
- Tap any film cover for its introduction page: type, format, ISO, process, production status and a short description, tinted to the cover's colors
- Custom covers are cropped to a fixed ratio; an optional "copy prompt" plus **Open ChatGPT** helps you create one for a film or camera (nothing is sent automatically)

**Your scans, linked — not copied**
- Add scans straight from Apple Photos; originals stay where they are and use no extra storage
- Drag frames into order, add a note, date and place per frame, browse full-screen

**Find any frame**
- Search everything, or group rolls by date, film, camera or location
- A **places map**: every place you've shot, sized by roll count, filtered by country (when you've shot abroad) or by province; wards and districts group under their city (Hoàn Kiếm → Hà Nội)
- Place search with as-you-type suggestions and full addresses; place names follow the app's language

**Relive and share**
- Statistics: your most-shot films, cameras and places, and activity over time
- Export a classic contact sheet with 12 frame styles (film strips, color and B&W negatives, 120 edges, instant prints, Frame card…), 8 backgrounds including any custom color, small, medium or large photos, and export sizes for Instagram stories and posts (9:16, 4:5, 1:1, 3:2, 16:9) that keep the sheet itself unchanged

**iCloud sync and restore**
- Turn on **Settings → iCloud Sync** (off by default) and your rolls sync through your private iCloud (CloudKit); they are restored automatically after reinstalling or on a new iPhone

**Built for everyone**
- English, Tiếng Việt and 한국어 · Light, Dark or **System** appearance with a warm, high-contrast palette (WCAG AA) · VoiceOver labels
- Free, with no ads or subscriptions. An optional **Buy me a coffee** tip ($2.99) is ready but switched off until the Paid Apps Agreement is active; it unlocks nothing.

## What's new in 1.1.0 (build 13)

- **Places map**: every place you've shot on a map, with roll counts. Pins sit on the exact spot, and the ranking list and filter tabs group places by province, or by country once you've shot abroad.
- **Better place search**: Apple Maps suggestions as you type, each with its full address.
- **Edit a roll's location** from Roll Detail: add, change or remove it.
- **Place names follow the app language** (하노이 → Hà Nội after switching to Tiếng Việt); older locations get their province and country filled in automatically.
- Fixed a crash when editing a custom film.

## What's new in 1.0.3 (build 12)

- Same app as 1.0.2 (social-media export sizes), resubmitted as a new version without any In-App Purchases. 1.0.2 build 11 was rejected (2.1(b)) because the tip products were attached to the submission while tips are switched off in the app.

## What's new in 1.0.2 (build 11)

- **Export sizes for social media** — save a contact sheet as an Instagram story (9:16), post (4:5), square (1:1), 3:2 or 16:9. The sheet is centred and never cropped or resized; the extra space uses the background color or the Frame card photo.

## What's new in 1.0.1 (build 10)

- **Frame card contact sheet** — bold edge numbers, rounded frames and a full-bleed background photo you can pick per roll (or none).
- **Photo size** for contact sheets — 6, 5 (new default) or 4 photos per row.
- **Cameras** — no preset cameras; add yours, with the ChatGPT prompt now above the image picker and an **Open ChatGPT** button (also for film covers).
- Saving a contact sheet no longer shifts the preview or buttons.
- Build 10 switches the coffee tip off again: build 9 was rejected (2.1(b)) because the tip page could not load its product while the Paid Apps Agreement is pending.

## What's new in build 7

- **iCloud restore notice** — now appears only on Home, so it no longer covers other screens such as Settings.

### Build 6

- **iCloud Sync** — turning sync on after a reinstall works again when FiLog's data was deleted in iOS Settings.

### Build 5

- **iCloud Sync** — frames upload before their roll, and a restore no longer stops at "Some frames have not reached iCloud yet"; it restores what is in iCloud and adds later frames when they arrive.

### Build 4

- Tips are switched off for the first App Store release; they return in 1.0.1.

### Build 3

- **Film info pages** — tap a film cover in the film picker or on a roll to read about that stock.
- **Film expiry** — record the date on the box; rolls show an In date or Outdate badge automatically.
- **Roll details redesigned** — spec card, icon list for place, lab and notes, creation date, and a header pinned while scrolling photos.
- **Contact sheets** — new frame styles and backgrounds.
- **Appearance** — new System option (now the default), refreshed light and dark palettes, clearer form fields.
- **iCloud Sync** is off on a fresh install; turn it on in Settings to back up and restore.
- Fixes: photos no longer flash all at once when the Photos library changes; tidier back and options buttons.

## Install

**App Store:** [apps.apple.com/app/filog/id6827538749](https://apps.apple.com/app/filog/id6827538749)

### Beta with TestFlight

New versions are tested on Apple TestFlight first. You need an **iPhone running iOS 16.4 or later**.

1. Install **[TestFlight](https://apps.apple.com/app/testflight/id899247664)** from the App Store and sign in with your Apple ID.
2. Join the beta:
   - **Public link:** open **[testflight.apple.com/join/nVkaZtC4](https://testflight.apple.com/join/nVkaZtC4)** on your iPhone, then tap **Accept** → **Install**.
   - **Team members (internal testers):** accept the email invitation from TestFlight, or ask the maintainer to add your Apple ID under *Internal Testing*.
3. Open **FiLog** from your Home Screen. The first launch shows a short guide through New Roll, Browse, Statistics and Settings.

**Good to know**
- Each beta build expires after 90 days. TestFlight notifies you when a new build is ready — tap **Update**.
- Updating from TestFlight, or later moving to the App Store release, keeps your rolls.
- To try iCloud restore: turn on **Settings → iCloud Sync**, wait for it to finish, delete the app, then reinstall from TestFlight — your rolls come back automatically. Photos linked from Apple Photos are never deleted by FiLog.

**Send feedback:** take a screenshot while using FiLog and tap **Share Beta Feedback**, or open TestFlight → FiLog → **Send Beta Feedback**. You can also email bean272003@gmail.com.

## Privacy

FiLog collects no data. There is no account, no analytics and no developer server: rolls live on your iPhone and, if you turn on sync, in your own iCloud. Photos are read only when you pick them. See the [privacy policy](https://duongbean.github.io/filog-legal/privacy.html) and [support page](https://duongbean.github.io/filog-legal/support.html).

## Development

Use Node.js 22.x (22.13 or later) and npm to match [CI](.github/workflows/ci.yml).
Install the locked JavaScript dependencies from the repository root.

```bash
npm ci
```

To run the native app, use macOS with Xcode (current builds use Xcode 27),
CocoaPods and an iOS 16.4+ simulator or device.

```bash
cd ios && pod install && cd ..
open ios/FiLog.xcworkspace   # build and run the FiLog scheme
```

See the [run guide](docs/guides/RUN.md) for Simulator and Xcode launch steps.
The `npm run build` check bundles the iOS JavaScript with Metro. Building and
launching the native app requires Xcode.

`ios/` is maintained native source (custom AppDelegate, signing, entitlements and a local Expo module). Do **not** run `expo prebuild --clean`; see [docs/NATIVE_CONFIGURATION.md](docs/NATIVE_CONFIGURATION.md).

| Command | What it does |
|---|---|
| `npm test` | Unit and integration tests (Node test runner) |
| `npm run typecheck` | TypeScript, no emit |
| `npm run lint` | ESLint for `app/`, `src/` and `tests/` |
| `npm run build` | Bundles the iOS JavaScript with Metro (also run in CI) |
| `npm run check:ios-config` | Checks bundle ID, permissions, scheme and entitlements stay consistent |

### Tech stack

| Area | Technology |
|---|---|
| App | React Native 0.86 + Expo 57, TypeScript |
| Navigation | Expo Router (file-based routes in `app/`) |
| State | Zustand stores per feature |
| Storage | `expo-sqlite` key-value store; app-owned files in Documents |
| Photos | Local Expo module `modules/filog-photos` (PhotoKit references, rendering, cropping) |
| Sync | CloudKit private database via the same native module |
| Tips | StoreKit 2 consumables (`ios/FiLog/FiLog.storekit` for local testing) |

### Project layout

```
app/                 Screens and routes (Expo Router)
src/features/        Feature modules: rolls, photos, films, cameras, catalog,
                     contact-sheet, cloud, settings, home, location, startup
src/components/ui/   Shared UI components
src/i18n/            English, Vietnamese and Korean strings
modules/filog-photos Native iOS module (Swift / Objective-C)
docs/                Release, privacy, sync and QA notes
```

## Documentation

Full index with descriptions: **[docs/README.md](docs/README.md)**. Start with [HANDOFF.md](docs/HANDOFF.md).

- **Start here:** [HANDOFF](docs/HANDOFF.md) · [CODE_MAP](docs/CODE_MAP.md) · [AI_WORKFLOW](docs/AI_WORKFLOW.md) · [CLAUDE.md](CLAUDE.md) · [AI_LOG](AI_LOG.md)
- **Product:** [VISION](docs/product/VISION.md) · [PERSONAS](docs/product/PERSONAS.md) · [USER_STORIES](docs/product/USER_STORIES.md) · [Figma design](https://www.figma.com/design/p87D59J5BkCPvYnHbt2P5s)
- **Process:** [SPRINT_01](docs/process/SPRINT_01.md)
- **Architecture:** [ARCHITECTURE](docs/architecture/ARCHITECTURE.md) · [DEPLOYMENT](docs/architecture/DEPLOYMENT.md) · [MICROSERVICES](docs/architecture/MICROSERVICES.md) · ADRs [0001](docs/architecture/adr/0001-local-first-storage-without-a-server.md), [0002](docs/architecture/adr/0002-link-photos-instead-of-copying.md), [0003](docs/architecture/adr/0003-maintain-native-ios-project.md) · [NATIVE_CONFIGURATION](docs/NATIVE_CONFIGURATION.md) · [CLOUD_SYNC_PLAN](docs/CLOUD_SYNC_PLAN.md)
- **API:** [API](docs/api/API.md)
- **Guides:** [RUN](docs/guides/RUN.md) · [TESTING](docs/guides/TESTING.md) · [STYLE_GUIDE](docs/guides/STYLE_GUIDE.md)
- **Audits:** [SECURITY](docs/audits/SECURITY.md) · [RELEASE_READINESS](docs/audits/RELEASE_READINESS.md) · [APP_STORE_GAP_ANALYSIS](docs/audits/APP_STORE_GAP_ANALYSIS.md) · [PRE_RELEASE_AUDIT](docs/audits/PRE_RELEASE_AUDIT_2026-10-15.md) · [REFERENCE_HARDENING](docs/audits/REFERENCE_HARDENING_2026-10-15.md)
- **Release:** [APP_STORE_LISTING](docs/APP_STORE_LISTING.md) · [FILOG_PUBLISH_PLAN](docs/FILOG_PUBLISH_PLAN.md) · [FILOG_RELEASE_READINESS](docs/FILOG_RELEASE_READINESS.md) · [PRIVACY_POLICY](docs/PRIVACY_POLICY.md) · [SUPPORT](docs/SUPPORT.md)
- **QA:** [CLOUD_SYNC_QA](docs/CLOUD_SYNC_QA.md) · [SETTINGS_QA](docs/SETTINGS_QA.md) · [storage](docs/qa/storage-2026-10-22/README.md) · [startup crash](docs/qa/startup-crash-2026-10-24/README.md) · [photo performance](docs/qa/photo-performance/README.md) · [contact sheet](docs/qa/contact-sheet-appearance/README.md)
- **Other:** [FILM_COVER_PROMPT](docs/FILM_COVER_PROMPT.md) · [CAMERA_COVER_PROMPT](docs/CAMERA_COVER_PROMPT.md) · [presentation slides (PDF)](docs/presentation/FiLog-Project-Report.pdf)

## Team

| Name | Role |
| --- | --- |
| duongbean | Sole developer (Group 11): product, design, code, tests, App Store release |

## AI use

An AI coding assistant (Claude Code; earlier ChatGPT and Codex) was used as a tool for drafting code, tests and documents. I plan and approve every change, run the tests and test on a real iPhone. The rules the AI must follow are in [CLAUDE.md](CLAUDE.md), how its output is controlled is in [docs/AI_WORKFLOW.md](docs/AI_WORKFLOW.md), and every AI-assisted session is logged in [AI_LOG.md](AI_LOG.md), including what I changed or rejected.

## License

**All rights reserved.** The code is published here so it can be viewed and graded, not reused: no one may copy, modify or distribute it without my written permission. See [LICENSE](LICENSE). Third-party packages keep their own licenses, and film package covers and brand names belong to their manufacturers.

## About

FiLog is a Software Engineering course project (Group 11, Chungbuk National University), developed and published by duongbean.
