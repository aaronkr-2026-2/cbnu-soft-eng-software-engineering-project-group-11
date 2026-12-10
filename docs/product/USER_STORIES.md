# FiLog — User stories

Stories come from the [personas](PERSONAS.md) and the [Sprint 01](../process/SPRINT_01.md) backlog. Each one lists its acceptance checks, where the code lives, and how it is verified.

Priority: **P0** core workflow, **P1** important, **P2** nice to have.

## Rolls

### US-01 Create a roll (P0) — Done, 1.0.0
As a film photographer, I want to create a roll with its film stock and camera, so that I remember how it was shot.
- Given a chosen film and camera, when I tap **Create roll**, the roll is saved and opens.
- The roll appears first on Home and is still there after restarting the app.
- Code: `RollInformationScreen.tsx` → `rollStore.createRoll` → `RollRepository.save`.
- Verified: manual iPhone test; archive validation in `rolls/data/validateRollArchive.ts`.

### US-02 Edit a roll without losing photos (P0) — Done, 1.0.0
As a film photographer, I want to change a roll's details later, so that my archive stays accurate.
- Editing film, camera, format, month, expiry, lab, place or notes shows the new values.
- The roll's photos and their order are unchanged after saving.
- Code: `rollStore.updateRoll` (keeps `photos`).

### US-03 Film expiry (P2) — Done, 1.0.0 build 3
As a photographer using old film, I want to record the expiry printed on the box, so that I can see if a roll was shot out of date.
- A roll with an expiry shows **In date** or **Outdate**.
- Tested: `rolls/utils/__tests__/filmExpiry.test.cjs`.

## Photos

### US-04 Add scans from Apple Photos (P0) — Done, 1.0.0
As a beginner, I want to add photos from my phone to a roll, so that related pictures stay together.
- I can pick many photos at once; they appear in the order I picked them.
- Photos are linked, not copied: no extra storage is used.
- Denied or limited access shows a message and a way to fix it.
- Code: `PhotoImportService.addToRoll` → native `pick`. Tested: `photos/services/__tests__/photoImport.test.cjs`.

### US-05 Reorder and remove frames (P0) — Done, 1.0.0
As a film photographer, I want to put frames in shooting order and remove wrong ones.
- Long-press and drag moves a frame; the order is kept after reopening.
- Removing frames from FiLog never deletes them from Apple Photos.
- Tested: `photos/utils/__tests__/photoSelection.test.cjs`.

## Browse

### US-06 Browse and search rolls (P0) — Done, 1.0.0
As a casual shooter, I want to browse rolls by date, film, camera or place and search them, so that I quickly find a trip.
- Tabs group rolls. In **All** and **Date**, search matches film, camera, month and place; in **Film**, **Camera** or **Location** it matches only that field. Lab and notes are not searched.
- Tested: `rolls/utils/__tests__/browseRolls.test.cjs`.

### US-07 Statistics (P1) — Done, 1.0.0
As an experienced shooter, I want to see my most-used films, cameras and places.
- Tested: `rolls/utils/__tests__/rollStats.test.cjs`.

### US-08 Places map (P1) — Done, 1.1.0
As a traveller, I want to see every place I shot on a map, so that I can revisit trips.
- Pins show roll counts; tabs filter by province, or by country once I shot abroad.
- Tested: `map/utils/__tests__/` and `location/utils/__tests__/applyRegion.test.cjs`.

## Share and protect

### US-09 Contact sheet (P1) — Done, 1.0.0
As a photographer, I want to export a contact sheet of a roll, so that I can share it.
- 12 frame styles, 8 backgrounds, social-media export sizes (1.0.2).
- Tested: `contact-sheet/utils/__tests__/`.

### US-10 iCloud sync and restore (P1) — Done, 1.0.0
As a user changing phones, I want my rolls back after reinstalling.
- Off by default; when on, rolls sync to my private iCloud and return after reinstall.
- Photos are matched again through iCloud Photos; nothing is uploaded to the developer.
- Verified: manual two-device and reinstall tests, see [CLOUD_SYNC_QA.md](../CLOUD_SYNC_QA.md).

### US-11 Three languages (P1) — Done, 1.0.0
As a Vietnamese or Korean user, I want the app in my language.
- English, Tiếng Việt, 한국어; place names follow the app language (1.1.0).

## Not planned
- Social feed or public sharing inside the app: FiLog is private by design.
- Accounts or a developer server: see [ADR 0001](../architecture/adr/0001-local-first-storage-without-a-server.md).
