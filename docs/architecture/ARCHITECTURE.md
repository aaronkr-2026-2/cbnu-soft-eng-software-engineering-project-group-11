# FiLog — Architecture

FiLog is a single iOS app with no backend. All data lives on the iPhone; an optional sync copies text metadata to the user's own private iCloud. File-level detail is in [CODE_MAP.md](../CODE_MAP.md).

## Diagram

```mermaid
flowchart TB
  subgraph Phone["iPhone: FiLog app"]
    direction TB
    UI["Screens<br/>app/*.tsx (Expo Router)<br/>features/*/components"]
    Hooks["Hooks<br/>useRolls, useResolvedPhoto"]
    Services["Services<br/>PhotoImportService, cloudSync,<br/>locationService, ContactSheetExport"]
    Stores["Zustand stores<br/>rollStore, filmStore, cameraStore,<br/>app-store, newRollDraftStore"]
    Utils["Pure utils (unit tested)<br/>filterRolls, groupRolls, rollStats,<br/>cloudProjection, contactSheetLayout"]
    Repo["Repositories<br/>RollRepository, CatalogRepository<br/>validate on every load and save"]
    KV[("SQLite key-value store<br/>filmer.rolls.v1, films, cameras,<br/>settings, cloud journal")]
    Native["Swift module modules/filog-photos<br/>FiLogPhotos · FiLogCloud · FiLogPlaces · FiLogTips"]

    UI --> Hooks --> Stores
    UI --> Services
    Services --> Stores
    Hooks --> Utils
    Services --> Utils
    Stores --> Repo --> KV
    Services --> Native
  end

  Native --> Photos[("Apple Photos<br/>original scans, never copied")]
  Native --> CloudKit[("CloudKit private database<br/>user's own iCloud, optional")]
  Native --> MapKit["Apple MapKit<br/>place search, geocoding"]
```

## Layers

| Layer | Job | Rule |
| --- | --- | --- |
| Screens / components | Draw UI, handle touches | No storage or iOS calls directly |
| Hooks | Read stores, derive view data with utils | Memoized, no side effects |
| Services | Talk to iOS (Photos, iCloud, Maps, files, sharing) | Return a `status` union instead of throwing for expected cases |
| Stores | In-memory state and actions | Every change goes through one `save()`: write to disk first, then publish |
| Repositories | Read and write the saved JSON | Validate before writing; refuse to overwrite data changed by someone else |
| Utils | Pure logic | Unit tested with `node --test` |
| Native module | PhotoKit, CloudKit, MapKit, StoreKit | Typed bridge, optional so the JS still loads without it |

## Main data flows

1. **Startup:** `app/_layout.tsx` loads the roll, film and camera archives. Damaged data opens `ArchiveRecoveryScreen` instead of being overwritten.
2. **Write:** screen → store action → `RollRepository.save` → SQLite → store publishes → every subscribed screen re-renders.
3. **Photos:** picker returns PhotoKit `assetId`s; only those IDs are stored. Images are rendered on demand by the native `resolve` call and cached for the session.
4. **Sync:** `cloudProjection` turns rolls into small text documents, the engine merges them field by field with tombstones for deletions, and `FiLogCloud` saves them in the private zone `FiLog-v1` (record type `FiLogEntity`).

## Critique

What works well:
- **Data safety first.** One write path, validation on load and save, a compare-before-write guard and a recovery screen. No release has lost user data.
- **Testable core.** Logic sits in pure utils; 286 tests run in about 15 seconds without a simulator.
- **Privacy by architecture.** With no server there is nothing to breach on the developer side, and App Privacy is "Data Not Collected".

Weak points and trade-offs:
- **Whole-archive writes.** Every change re-serializes all rolls as one JSON string synchronously. Fine for hundreds of rolls; it will cost frame time for very large libraries. A per-roll table would scale better but needs a data migration.
- **Global stores couple features.** `newRollDraftStore` and services read other stores through `getState()`. It is simple but hides dependencies between features.
- **UI is not tested automatically.** Unit tests cover logic only; screens, gestures and native code are checked by hand on an iPhone (one native Swift test and one Objective-C test cover photo order and CloudKit setup).
- **Hand-maintained `ios/` project.** Needed for the custom native module and signing, but `app.json` no longer generates native settings, so the two must be kept in sync (`npm run check:ios-config` guards the critical fields).
- **Dead code.** `src/database/database.ts` holds an early SQL schema that the app does not use.
- **Tied to Apple.** PhotoKit, CloudKit and MapKit make an Android version a rewrite of the native layer.

## Decisions

- [ADR 0001: Local-first storage without a server](adr/0001-local-first-storage-without-a-server.md)
- [ADR 0002: Link photos from Apple Photos instead of copying them](adr/0002-link-photos-instead-of-copying.md)
- [ADR 0003: Maintain the native iOS project by hand](adr/0003-maintain-native-ios-project.md)

See also [DEPLOYMENT.md](DEPLOYMENT.md) and [MICROSERVICES.md](MICROSERVICES.md).
