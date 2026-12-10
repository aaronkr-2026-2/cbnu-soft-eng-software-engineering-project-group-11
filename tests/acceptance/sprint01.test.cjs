// Acceptance tests for Sprint 01 (docs/process/SPRINT_01.md, PBI-01 and PBI-02).
// Each test is one acceptance criterion. They run the real roll store, repository and
// archive validator; only the SQLite key-value store and the file system are replaced
// by in-memory fakes. "Restart" means loading the store again from the same storage.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const test = require('node:test');
const ts = require('typescript');

const src = path.join(__dirname, '..', '..', 'src');

require.extensions['.ts'] = (module, filename) => {
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
  });
  module._compile(outputText, filename);
};

// In-memory device: what survives a restart.
const device = { kv: new Map(), deletedFiles: [] };
class FakeFile {
  constructor(...parts) { this.uri = parts.map(String).join('/'); }
  get exists() { return true; }
  delete() { device.deletedFiles.push(this.uri); }
}
const fakes = {
  'expo-sqlite/kv-store': {
    getItemSync: (key) => device.kv.get(key) ?? null,
    setItemSync: (key, value) => { device.kv.set(key, value); },
  },
  'expo-file-system': { File: FakeFile, Directory: FakeFile, Paths: { document: 'file:///Documents' } },
};
const realLoad = Module._load;
Module._load = function load(request, parent, isMain) {
  return Object.prototype.hasOwnProperty.call(fakes, request) ? fakes[request] : realLoad.call(this, request, parent, isMain);
};

/** Starts the app's roll store from whatever is in storage, like a cold launch. */
function launchApp() {
  for (const key of Object.keys(require.cache)) if (key.startsWith(src)) delete require.cache[key];
  return require(path.join(src, 'features/rolls/store/rollStore.ts')).useRollStore;
}

const portra = { filmId: 'kodak-portra-400', filmName: 'Kodak Portra 400', cameraId: 'cam-1', cameraName: 'Contax T2', format: '35mm', date: '2026-10' };
const photo = (n) => ({
  id: `apple-photos-asset-${n}`, provider: 'apple-photos', storageMode: 'reference',
  assetId: `asset-${n}`, localIdentifier: `asset-${n}`, sortOrder: n,
});

// The store gives each reference photo an ID unique within its roll; the UI uses these IDs.
const idsOf = (store, assetIds) => assetIds.map((assetId) => store.getState().rolls[0].photos.find((p) => p.assetId === assetId).id);

test.beforeEach(() => { device.kv.clear(); device.deletedFiles.length = 0; });

test('PBI-01 AC1 Create Roll: a new roll is saved and appears first on Home, also after restart', () => {
  let store = launchApp();
  store.getState().createRoll({ ...portra, filmName: 'Ilford HP5 Plus' });
  const created = store.getState().createRoll(portra);

  assert.equal(store.getState().rolls[0].id, created.id);
  store = launchApp();
  assert.equal(store.getState().archive.status, 'ready');
  assert.deepEqual(store.getState().rolls.map((roll) => roll.filmName), ['Kodak Portra 400', 'Ilford HP5 Plus']);
});

test('PBI-01 AC2 Edit Roll: edited camera, film, format, date, lab, location and notes are shown', () => {
  let store = launchApp();
  const roll = store.getState().createRoll(portra);
  store.getState().updateRoll(roll.id, {
    ...portra, filmId: 'ilford-hp5', filmName: 'Ilford HP5 Plus', cameraId: 'cam-2', cameraName: 'Leica M6',
    format: '120', date: '2026-11', lab: ' Film Lab ', notes: ' Rainy day ',
    location: { latitude: 21.0285, longitude: 105.8542, name: 'Hoàn Kiếm' },
  });

  store = launchApp();
  const edited = store.getState().rolls[0];
  assert.equal(edited.filmName, 'Ilford HP5 Plus');
  assert.equal(edited.cameraName, 'Leica M6');
  assert.equal(edited.format, '120');
  assert.equal(edited.date, '2026-11');
  assert.equal(edited.lab, 'Film Lab');
  assert.equal(edited.notes, 'Rainy day');
  assert.equal(edited.location.name, 'Hoàn Kiếm');
});

test('PBI-01 AC3 Data Preservation: editing a roll keeps its photos and their order', () => {
  let store = launchApp();
  const roll = store.getState().createRoll(portra);
  store.getState().addPhotosToRoll(roll.id, [photo(0), photo(1), photo(2)]);
  store.getState().reorderPhotos(roll.id, idsOf(store, ['asset-2', 'asset-0', 'asset-1']));

  store.getState().updateRoll(roll.id, { ...portra, notes: 'Edited' });

  store = launchApp();
  assert.deepEqual(store.getState().rolls[0].photos.map((p) => p.assetId), ['asset-2', 'asset-0', 'asset-1']);
});

test('PBI-02 AC1 Photo Import: several picked photos appear in the roll in the picked order', () => {
  const store = launchApp();
  const roll = store.getState().createRoll(portra);

  const added = store.getState().addPhotosToRoll(roll.id, [photo(0), photo(1), photo(2)]);

  assert.equal(added, 3);
  assert.deepEqual(store.getState().rolls[0].photos.map((p) => p.assetId), ['asset-0', 'asset-1', 'asset-2']);
});

test('PBI-02 AC2 Photo Ordering: a new photo order is kept after reopening', () => {
  let store = launchApp();
  const roll = store.getState().createRoll(portra);
  store.getState().addPhotosToRoll(roll.id, [photo(0), photo(1), photo(2)]);

  store.getState().reorderPhotos(roll.id, idsOf(store, ['asset-1', 'asset-2', 'asset-0']));

  store = launchApp();
  const photos = store.getState().rolls[0].photos;
  assert.deepEqual(photos.map((p) => p.assetId), ['asset-1', 'asset-2', 'asset-0']);
  assert.deepEqual(photos.map((p) => p.sortOrder), [0, 1, 2]);
});

test('PBI-02 AC3 Safe Removal: removed reference photos leave the roll but are never deleted from Photos', () => {
  let store = launchApp();
  const roll = store.getState().createRoll(portra);
  store.getState().addPhotosToRoll(roll.id, [photo(0), photo(1), photo(2)]);

  const removed = store.getState().removePhotos(roll.id, new Set(idsOf(store, ['asset-1'])));

  assert.equal(removed, 1);
  assert.deepEqual(device.deletedFiles, [], 'no file may be deleted for a Photos reference');
  store = launchApp();
  assert.deepEqual(store.getState().rolls[0].photos.map((p) => p.assetId), ['asset-0', 'asset-2']);
});

test('Definition of Done: damaged saved data opens recovery instead of being overwritten', () => {
  device.kv.set('filmer.rolls.v1', '{ not valid json');

  const store = launchApp();

  assert.equal(store.getState().archive.status, 'recovery');
  assert.throws(() => store.getState().createRoll(portra));
  assert.equal(device.kv.get('filmer.rolls.v1'), '{ not valid json');
});
