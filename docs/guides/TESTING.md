# FiLog — Testing

## Run the tests

```bash
npm test            # all unit and integration tests (Node's built-in test runner)
npm run lint        # ESLint
npm run typecheck   # TypeScript, no output
npm run build       # bundles the iOS JavaScript (proves the app compiles)
```

Result on 2026-12-10: **286 tests, 286 pass, 0 fail**, about 15 seconds, Node 22/24. CI runs the same commands on every push and pull request ([ci.yml](../../.github/workflows/ci.yml)).

## Where tests live

Tests sit **next to the code they test**, in a `__tests__/` folder, so a feature and its tests move together:

```
src/features/rolls/utils/groupRolls.ts
src/features/rolls/utils/__tests__/browseRolls.test.cjs
```

Tests that span several features live in the root `tests/` folder ([tests/README.md](../../tests/README.md)). `npm test` runs `node --test`, which finds every `*.test.cjs` file in both places.

| Test file | Tests | What it covers |
| --- | ---: | --- |
| `tests/acceptance/sprint01.test.cjs` | 7 | **Acceptance tests**: one per acceptance criterion of Sprint 01 (create, edit, keep photos, import, order, safe removal) plus recovery from damaged data. Real store, repository and validator; storage faked in memory; "restart" reloads the store from storage. |
| `photos/services/__tests__/photoImport.test.cjs` | 148 | Photo import with a fake native module, relink, iCloud photo recovery, storage cleanup, and the **cloud sync engine, merge and projection** |
| `contact-sheet/utils/__tests__/contactSheet.test.cjs` | 35 | Contact sheet layout, styles, export sizes |
| `photos/utils/__tests__/photoSelection.test.cjs` | 20 | Swipe-to-select maths (`photoIndexAtPoint`, `selectionDragIntent`) |
| `rolls/utils/__tests__/browseRolls.test.cjs` | 15 | Grouping, sorting and search on Home |
| `films/utils/__tests__/catalog.test.cjs` | 11 | Built-in film catalog data |
| `rolls/utils/__tests__/rollStats.test.cjs` | 9 | Statistics |
| `map/utils/__tests__/rollPlaces.test.cjs` | 8 | Places map ranking and grouping |
| 12 smaller files | 1–5 each | Film expiry, region fill, image crop, name normalization, cover prompts, film page colors, photo rendering, viewer gestures, color mode, gallery filters, startup layout |

The cloud feature has no own `__tests__` folder; its logic is tested inside `photoImport.test.cjs`, which is large and could be split by feature.

## How a test works

Tests are CommonJS files that load the **real TypeScript source**. The `.ts` file is compiled on the fly with the TypeScript compiler, so no build step or Jest setup is needed:

```js
require.extensions['.ts'] = (module, filename) => {
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  module._compile(outputText, filename);
};
const { groupRolls } = require('../groupRolls.ts');

test('Date groups full month/year across years, newest first', () => {
  const groups = groupRolls(rolls, 'date', context());
  assert.deepEqual(groups.map(g => g.title), ['October 2026', 'September 2026', 'December 2025']);
});
```

Services that call iOS are tested with **fake native modules** (for example `photoImport.test.cjs` replaces `expo-modules-core` with a stub that returns picked photos).

## Native tests (macOS only)

| Command | Tests |
| --- | --- |
| `npm run test:native-selection` | Swift: photo picker keeps the order the user picked |
| `npm run test:native-cloud` | Objective-C: CloudKit container and entitlement checks |
| `npm run check:ios-config` | `app.json` and `Info.plist` agree (version, bundle ID, permissions, scheme) |

## What is tested by hand

Screens, gestures and real iCloud/Photos behavior run on a real iPhone before every release. Checklists and results are in [docs/qa/](../qa/) and [CLOUD_SYNC_QA.md](../CLOUD_SYNC_QA.md). The device checklist is in [DEPLOYMENT.md](../architecture/DEPLOYMENT.md#how-it-updates).

## Rules

- Every new or changed util gets a test in the `__tests__/` folder next to it.
- Never remove or weaken a test to make it pass.
- All tests must pass before a commit to `main` (CI enforces this).
