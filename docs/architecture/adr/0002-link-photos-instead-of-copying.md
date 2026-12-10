# ADR 0002: Link photos from Apple Photos instead of copying them

- **Status:** Accepted (replaced the earlier "copy" mode)
- **Date:** 2026-10-15

## Context

A roll holds 24–36 scans, often 5–20 MB each. The first version copied each picked photo into the app's Documents folder through `expo-image-picker`. That doubled storage on the phone, exported large files on every import, and put the copies outside iCloud Photos.

Expo's picker returns only exported file URIs, not a stable reference to the original photo, and it does not keep the order in which the user picked photos.

## Decision

- Store a **reference**, not a file: the PhotoKit `localIdentifier` (`assetId`), plus the `PHCloudIdentifier` when available, so the same photo can be found on another iPhone after an iCloud restore.
- Build a local Swift module (`modules/filog-photos`, functions `pick`, `verify`, `resolve`, `locate`) with a picker that keeps the user's selection order.
- Render images on demand at the size the screen needs, with a session cache.

## Consequences

Good:
- No extra storage for originals; edits made in Photos show up in FiLog.
- Removing a photo from a roll never deletes the original.
- Picked order is kept (tested by `npm run test:native-selection`).

Bad:
- Needs a native build; does not run in Expo Go.
- If the user deletes the original in Photos or limits access, the frame cannot be shown. FiLog keeps the metadata and offers relink or access settings instead.
- Older copied photos (`filmer-copy` provider) are still supported, so two photo types exist in the code.

## Alternatives considered

| Option | Why not |
| --- | --- |
| Keep copying into Documents | Double storage, slow imports, not in iCloud Photos |
| Store the image URI from the picker | Temporary export path; breaks after the app restarts |
| Upload photos to iCloud with CloudKit assets | Duplicates iCloud Photos and uses the user's storage quota |
