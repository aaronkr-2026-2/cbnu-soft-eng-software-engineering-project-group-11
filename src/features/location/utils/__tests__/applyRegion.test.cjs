const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');

const code = ts.transpileModule(fs.readFileSync(path.resolve(__dirname, '../applyRegion.ts'), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const mod = {};
new Function("exports", "require", code)(mod, () => ({}));
const { applyRegion } = mod;

const korean = { latitude: 21.03, longitude: 105.85, name: '하노이', city: '하노이', province: '하노이', country: '베트남', address: '호안끼엠, 하노이, 베트남', language: 'ko' };

test('Switching to Vietnamese renames the looked-up names, including a name that was only the city', () => {
  const next = applyRegion(korean, { latitude: 21.03, longitude: 105.85, city: 'Hà Nội', province: 'Hà Nội', country: 'Việt Nam', address: 'Hoàn Kiếm, Hà Nội, Việt Nam', language: 'vi' });
  assert.deepEqual(next, { latitude: 21.03, longitude: 105.85, name: 'Hà Nội', city: 'Hà Nội', province: 'Hà Nội', country: 'Việt Nam', address: 'Hoàn Kiếm, Hà Nội, Việt Nam', language: 'vi' });
});

test('A place name the user chose is kept', () => {
  const next = applyRegion({ ...korean, name: 'Vincom Bà Triệu' }, { latitude: 21.03, longitude: 105.85, city: 'Hà Nội', province: 'Hà Nội', country: 'Việt Nam', language: 'vi' });
  assert.equal(next.name, 'Vincom Bà Triệu');
  assert.equal(next.province, 'Hà Nội');
  assert.equal(next.address, korean.address, 'no new address: the old one stays');
});

test('A lookup without a language only fills what is missing', () => {
  const old = { latitude: 1, longitude: 2, name: 'Somewhere', country: 'Việt Nam' };
  assert.deepEqual(applyRegion(old, { latitude: 1, longitude: 2, province: 'Hà Nội', country: 'Vietnam' }), { ...old, province: 'Hà Nội' });
  assert.equal(applyRegion(korean, { latitude: 1, longitude: 2, province: 'Hà Nội' }), korean, 'nothing to change: same object');
});
