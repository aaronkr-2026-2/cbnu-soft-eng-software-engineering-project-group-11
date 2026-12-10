# FiLog — API

FiLog has **no HTTP API and no server** ([ADR 0001](../architecture/adr/0001-local-first-storage-without-a-server.md)). Its interfaces are:

1. the **native bridge**: TypeScript calls into the Swift module `modules/filog-photos` (the app's internal API),
2. the **CloudKit records** it reads and writes in the user's private iCloud,
3. the **local storage keys**,
4. the **`filog://` URL scheme**.

"Who can call it" below means which code: native functions are reachable only from FiLog's own JavaScript, inside the app process. No other app or user can call them.

## 1. Native bridge

Every function is `async` and returns a Promise. Modules are loaded with `requireOptionalNativeModule`, so a build without them (Expo Go) still runs and shows a "native build required" message.

### FiLogPhotos: Apple Photos (PhotoKit)

| Function | Input | Output | Called by |
| --- | --- | --- | --- |
| `pick` | `single: boolean`, `labels: Record<string,string>` (localized UI text), `dark: boolean` | `{ canceled: boolean, assets: { assetId: string \| null, takenAt?: string, cloudId?: string }[] }` in the order picked | `PhotoReferenceService.pickPhotoReferences` |
| `verify` | `id: string` (assetId) | `{ status, uri? }` | `verifyPhotoAsset` |
| `resolve` | `id: string`, `full: boolean`, `pixels: number` | `{ status, uri? }` (temporary JPEG render) | `resolvePhoto`, `useResolvedPhoto` |
| `locate` | `cloudIdentifier: string` | `{ status, assetId? }` (same photo on this iPhone) | photo recovery after iCloud restore |
| `preheat` | `ids: string[]`, `pixels: number`, `start: boolean` | `void` | photo grid scrolling |
| `cancelRender` | `id`, `full`, `pixels` | `void` | when a cell leaves the screen |
| `cacheInfo` | — | `{ bytes, files, uri }` | Settings → Storage |
| `clearRenders` | — | number of files removed | Settings → Storage |
| `cropImage` | `uri`, `x`, `y`, `width`, `height`, `maxWidth` | new file `uri` | `ImageCropService` (film/camera covers) |
| `averageColor` | `uri`, `band: number` | hex color string | `FilmColorService` (film info tint) |
| `copyText` | `text: string` | `void` | `FilmPromptClipboard` (write-only clipboard) |

`status` is one of `ready`, `loading`, `permission-denied`, `limited`, `unavailable`, `temporary-error`.

### FiLogPlaces: Apple MapKit

| Function | Input | Output | Called by |
| --- | --- | --- | --- |
| `complete` | `query: string`, `near: { latitude, longitude, latitudeDelta, longitudeDelta } \| null` | `{ id, title, subtitle }[]` suggestions | `locationService` (search as you type) |
| `resolve` | `id: string` (suggestion), `locale: string` | `RollLocation \| null` | choosing a suggestion |
| `reverse` | `latitude`, `longitude`, `locale` | `RollLocation \| null` | current location, re-localizing place names |

`RollLocation` = `{ latitude, longitude, name?, address?, city?, province?, country?, language? }` (`src/features/rolls/types.ts`).

### FiLogCloud: CloudKit private database

| Member | Input | Output | Called by |
| --- | --- | --- | --- |
| `deviceID` (constant) | — | string, stable per install | `CloudSyncEngine` (conflict stamps) |
| `namespace` (constant) | — | container + environment | journal scoping |
| `onAccountChanged` (event) | — | — | pauses sync when the iCloud account changes |
| `account` | — | `{ configured, available?, account?, reason? }` | before any remote work |
| `fetch` | `token: string \| null` (change token), `account: string` | `{ records: { document, tag }[], token, more }` | incremental download |
| `save` | `key: string`, `document: string`, `tag: string \| null` (expected change tag), `account: string` | `{ document, tag }` or `{ conflict: { document, tag } }` | upload with compare-and-set |

Errors come back as `{ error: { code, kind?, message, retryAfter } }` instead of throwing. `save` refuses documents of 800 KB or more and any call made for a different account than the signed-in one.

### FiLogTips: StoreKit 2 (switched off)

| Function | Input | Output | Called by |
| --- | --- | --- | --- |
| `products` | `ids: string[]` | `{ id, title, description, price, value }[]` | `TipService` |
| `purchase` | `id: string` | `success`, `cancelled`, `pending`, `unavailable`, `unverified` or `unknown` | `TipService` |

## 2. CloudKit records

| Item | Value |
| --- | --- |
| Container | `iCloud.com.manhduong2003.filog` |
| Database | Private (only the signed-in user) |
| Zone | `FiLog-v1` |
| Record type | `FiLogEntity` |
| Record name | SHA-256 of the key `["<kind>","<rollId>","<id>"]` |
| Field | `document`: JSON string `{ schema: 1, kind, id, rollId?, fields, deleted? }` |

`kind` is `roll`, `photo`, `film` or `camera`. Each field is `{ stamp: { n, device }, value }`; the newer stamp wins. `deleted` is a tombstone so deleted items do not come back. Photos themselves are never uploaded, only their identifiers.

## 3. Local storage keys

SQLite key-value store (`expo-sqlite/kv-store`):

| Key | Content |
| --- | --- |
| `filmer.rolls.v1` | All rolls (JSON), validated by `validateRollArchive` |
| `filmer.films.v1` | Custom films |
| `filmer.cameras.v1` | User's cameras |
| `filmer.settings.v1` | Language, appearance, photo quality, import mode, guide and tour state |
| `filmer.cloud.v1.<namespace>` | Sync journal per iCloud container and environment: pending changes, clocks, tombstones, change token |

The `filmer.` prefix is from the app's first name and is kept so existing users keep their data.

## 4. URL scheme

`filog://` opens the app (registered in `Info.plist`, `CFBundleURLTypes`). Routes follow the files in `app/`, for example `filog://rolls/<id>`. The app does not accept data through URLs.
