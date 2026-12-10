# FiLog — Vision

## Pitch

**FiLog is a logbook for film photographers.** It keeps the story behind every roll (film stock, camera, place, date, lab and notes) together with the scans, on the iPhone. No account, no server, no tracking.

Live: [FiLog on the App Store](https://apps.apple.com/app/filog/id6827538749) (iPhone, iOS 16.4+, free).

## Problem

Film photographers get their scans back from a lab as a folder of JPEGs. The scans end up in Apple Photos mixed with phone photos, and the details that matter (which film, which camera, where, which lab) are lost or kept in a separate notebook. Nothing links a roll's information to its frames.

## Users

Three personas (see [PERSONAS.md](PERSONAS.md)):

| Persona | Need |
| --- | --- |
| Minh, experienced shooter | Remember which film and camera made each roll |
| Anna, beginner | Keep her first rolls together, with a simple interface |
| Daniel, weekend traveller | Separate film scans from phone photos, by trip |

## MVP (September–October 2026)

The core workflow, in this order:

**Create roll → choose film and camera → add scans from Photos → view the roll → manage photos**

| MVP feature | Status |
| --- | --- |
| Create and edit a roll (film, camera, format, month, lab, place, notes) | Done |
| Film library with covers, plus custom films and cameras | Done (269 built-in stocks) |
| Add scans from Apple Photos without copying them | Done (PhotoKit references) |
| Reorder, select and remove frames | Done |
| Browse rolls by date, film, camera, place; search | Done |

## What shipped after the MVP

Contact sheet export (12 frame styles), statistics, iCloud sync and restore (CloudKit, off by default), film info pages and expiry badges, places map, place search with Apple Maps, three languages (English, Tiếng Việt, 한국어), light and dark themes. Version history is in the [README](../../README.md#whats-new-in-110-build-13).

## Tech stack

| Area | Choice | Why (see [ADRs](../architecture/adr/)) |
| --- | --- | --- |
| App | React Native 0.86 + Expo 57, TypeScript (strict) | One codebase, fast UI work, typed data model |
| Navigation | Expo Router | File-based screens in `app/` |
| State | Zustand | Small stores per feature, no boilerplate |
| Storage | `expo-sqlite` key-value store, validated JSON | Local-first, no server ([ADR 0001](../architecture/adr/0001-local-first-storage-without-a-server.md)) |
| Photos | Own Swift module on PhotoKit | Link scans, never copy them ([ADR 0002](../architecture/adr/0002-link-photos-instead-of-copying.md)) |
| Sync | CloudKit private database | The user's own iCloud; the developer stores nothing |
| CI | GitHub Actions | Lint, type check, tests, bundle on every push |

## Team

| Name | Role |
| --- | --- |
| duongbean (Group 11, Chungbuk National University) | Sole developer: product, design, code, tests, release |

An AI coding assistant was used as a tool; the rules are in [CLAUDE.md](../../CLAUDE.md) and every session is logged in [AI_LOG.md](../../AI_LOG.md).

## Vision

FiLog should be the place a film photographer opens right after the lab sends the scans: log the roll in under a minute, find any frame later by film, camera or place, and share a contact sheet. It stays private by design: data lives on the phone and in the user's own iCloud.

Next steps (not committed):
- iPad layout (in progress on a local branch of work).
- Optional tips once the Paid Apps Agreement is active (code exists, switched off).
- Faster saves for very large libraries (see the critique in [ARCHITECTURE.md](../architecture/ARCHITECTURE.md#critique)).
