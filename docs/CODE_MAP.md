# FiLog code map

Where each part of FiLog lives and how the parts work together. Read this before changing code.

## 1. How the app starts

1. `app/_layout.tsx` is the root. It starts iCloud sync (`startCloudSync`), loads the roll, film and camera archives, and shows:
   - `ArchiveRecoveryScreen` if saved data cannot be read,
   - `StartupScreen` while the app warms up,
   - otherwise the screen stack (Expo Router).
2. `app/index.tsx` is Home: every roll, search, and browse by date / film / camera / location.

## 2. Screens (`app/`)

Expo Router turns each file into a screen. Many files only re-export a screen from `src/features`.

| File | Screen | Real code |
| --- | --- | --- |
| `app/index.tsx` | Home | itself + `features/home`, `features/rolls` |
| `app/new-roll/index.tsx` | New roll: choose film | `features/films/components/FilmSelectionScreen.tsx` |
| `app/new-roll/details.tsx` | New roll: details | `features/rolls/components/RollInformationScreen.tsx` |
| `app/rolls/[id].tsx` | Roll detail, photo grid | itself + `features/photos` |
| `app/rolls/[id]/edit.tsx` | Edit roll | `RollInformationScreen.tsx` |
| `app/films.tsx` | Film library | `FilmSelectionScreen.tsx` |
| `app/cameras.tsx` | Cameras | `features/cameras` |
| `app/map.tsx` | Places map | `features/map/components/PlacesMapScreen.tsx` |
| `app/stats.tsx`, `app/stats-rolls.tsx` | Statistics | `features/rolls/utils/rollStats.ts` |
| `app/settings.tsx`, `app/settings/[section].tsx` | Settings | `features/settings` |

## 3. Features (`src/features/<name>/`)

Every feature uses the same folders:

| Folder | Job | Example |
| --- | --- | --- |
| `components/` | Draw the UI (React Native) | `rolls/components/RollCard.tsx` |
| `store/` | Hold state in memory (Zustand) | `rolls/store/rollStore.ts` |
| `data/` | Read and write saved data | `rolls/data/RollRepository.ts` |
| `services/` | Talk to iOS: Photos, iCloud, files, sharing | `photos/services/PhotoReferenceService.ts` |
| `hooks/` | Reusable React logic | `photos/hooks/useResolvedPhotos.ts` |
| `utils/` | Pure functions, no side effects, unit tested | `rolls/utils/rollStats.ts` |
| `__tests__/` | Tests for `utils/` and `services/` | `rolls/utils/__tests__/rollStats.test.cjs` |

| Feature | What it does | Key files |
| --- | --- | --- |
| `rolls` | Create, edit, delete rolls; browse, filter, statistics | `types.ts`, `store/rollStore.ts`, `data/RollRepository.ts`, `utils/groupRolls.ts`, `utils/rollStats.ts`, `utils/rollMonth.ts` (film expiry) |
| `photos` | Link scans from Apple Photos, viewer, selection, reorder | `providers/ApplePhotosProvider.ts`, `services/PhotoReferenceService.ts`, `components/ReorderablePhotoGrid.tsx`, `components/PhotoViewerModal.tsx` |
| `films` | Film library (269 stocks), custom films, covers | `data/builtInCatalog.ts`, `data/currentKodakCatalog.ts`, `store/filmStore.ts` |
| `cameras` | The user's own cameras | `store/cameraStore.ts` |
| `catalog` | Shared code for film and camera items, cover cropping | `data/CatalogRepository.ts`, `utils/normalizeDisplayName.ts` |
| `contact-sheet` | Build and export a contact sheet | `utils/contactSheetLayout.ts`, `components/ContactSheetCanvas.tsx`, `services/ContactSheetExportService.ts` |
| `location` | Place search and reverse geocoding | `services/locationService.ts`, `utils/applyRegion.ts` |
| `map` | Places map and ranking | `utils/rollPlaces.ts`, `components/PlacesMapScreen.tsx` |
| `cloud` | iCloud sync and restore (CloudKit) | `services/CloudSyncEngine.ts`, `services/cloudSync.ts`, `utils/cloudProjection.ts` |
| `settings` | Settings pages, storage, Photos access, tips | `components/SettingsDetails.tsx`, `services/TipService.ts` |
| `home`, `startup` | Home tour, startup screen | |

`src/features/backup/` is an empty placeholder: backup and restore live in `cloud` (iCloud sync) and `rolls/data` (safe local saves and recovery).

Shared code outside features: `src/components/ui/` (buttons, cards, search bar), `src/store/app-store.ts` (language, appearance), `src/i18n/` (English, Tiếng Việt, 한국어), `src/constants/` (theme, layout).

## 4. Where data is stored

- **Rolls** (`Roll` in `features/rolls/types.ts`): film, camera, format, month, expiry, place, lab, notes and the list of photos.
- `RollRepository` saves all rolls as one JSON document in the SQLite key-value store (`expo-sqlite/kv-store`, key `filmer.rolls.v1`). Every load and save runs `validateRollArchive`; if the data is damaged, the app opens `ArchiveRecoveryScreen` instead of overwriting it.
- **Photos are not copied.** A photo in a roll is an `ApplePhotoReference` (`features/photos/types.ts`): the Photos `assetId` / `localIdentifier`, plus an optional `cloudIdentifier` (PHCloudIdentifier) used to find the same photo on another iPhone.
- `src/database/database.ts` holds an early SQL table schema. It is not used by the app today.

## 5. Main flows

**Create a roll**
`FilmSelectionScreen` → `RollInformationScreen` → `newRollDraftStore` (draft) → `rollStore.createRoll` → `RollRepository.save`.

**Add scans from Photos**
Roll detail → `ApplePhotosProvider.pickMultiplePhotos` → native `pick` in `FiLogPhotosModule.swift` (PhotoKit) → `verifyPhotoAsset` → the photo references are added to the roll. To show a photo, `useResolvedPhoto` asks the native `resolve` function for an image of the right size.

**Browse and statistics**
`rollStore` → `utils/rollBrowse.ts`, `groupRolls.ts`, `filterRolls.ts` for Home; `utils/rollStats.ts` for Statistics; `map/utils/rollPlaces.ts` for the map.

**Contact sheet**
`contactSheetLayout.ts` computes strips and frames (pure, tested) → `ContactSheetCanvas.tsx` draws it with the roll header (month, camera, format, film) → `ContactSheetExportService.ts` saves or shares the image.

**iCloud sync (off by default)**
`cloudSync.ts` starts `CloudSyncEngine` → `cloudProjection.ts` turns rolls into small text documents → `FiLogCloudModule.swift` (`account`, `fetch`, `save`) talks to CloudKit, private database. Only text syncs, never photos.

## 6. Native iOS code (`modules/filog-photos/ios/`)

| File | Functions called from TypeScript | Purpose |
| --- | --- | --- |
| `FiLogPhotosModule.swift` | `pick`, `verify`, `locate`, `resolve`, `preheat`, `cropImage`, `averageColor` | Photos access, image loading and caching |
| `ReferenceSelectionViewController.swift`, `OrderedPhotoSelection.swift` | (used by `pick`) | Photo picker that keeps the user's selection order |
| `FiLogCloudModule.swift`, `FiLogCloudContainer.m` | `account`, `fetch`, `save` | CloudKit sync, entitlement checks |
| `FiLogPlacesModule.swift` | `complete`, `resolve`, `reverse` | Apple Maps place search |
| `FiLogTipsModule.swift` | `products`, `purchase` | Optional tips with StoreKit 2 |

## 7. Tests and checks

| Command | What it runs |
| --- | --- |
| `npm test` | All `__tests__/*.test.cjs` with Node's built-in test runner. Tests load the real `.ts` files, compiled on the fly. |
| `npm run lint` | ESLint on `app/`, `src/` and `tests/` |
| `npm run typecheck` | TypeScript, no output files |
| `npm run build` | Bundles the iOS JavaScript with Metro (`expo export`) into `dist/` |
| `npm run test:native-selection` | Swift test for photo order (macOS) |
| `npm run test:native-cloud` | Objective-C test for the CloudKit setup (macOS) |
| `npm run check:ios-config`, `npm run check:cloudkit-signing` | iOS settings and signing checks |

GitHub Actions (`.github/workflows/ci.yml`) runs lint, type check, tests and the JavaScript build on every push and pull request.

## 8. Changing something: where to start

| I want to… | Start in |
| --- | --- |
| Add a field to a roll | `features/rolls/types.ts`, `RollInformationScreen.tsx`, `validateRollArchive.ts`, then `cloudProjection.ts` |
| Change how Home groups rolls | `features/rolls/utils/groupRolls.ts` and its test |
| Add a film stock | `features/films/data/` (see its README) |
| Change the contact sheet look | `features/contact-sheet/utils/contactSheetAppearance.ts`, `ContactSheetCanvas.tsx` |
| Add a translation | `src/i18n/translations.ts` |
