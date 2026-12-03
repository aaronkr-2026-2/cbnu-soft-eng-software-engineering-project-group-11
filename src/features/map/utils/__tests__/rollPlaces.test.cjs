const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');

const stubs = { 'expo-location': {}, 'expo-modules-core': {} };
function load(filename) {
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  new Function('exports', 'require', code)(exports, name => stubs[name] ?? load(path.resolve(path.dirname(filename), name + '.ts')));
  return exports;
}
const { buildRollPlaces, buildRollSpots, clusterPlaces, inTab, pinSize, placeCountries, placeTabs, regionFor } = load(path.resolve(__dirname, '../rollPlaces.ts'));
const { createRollBrowseContext } = load(path.resolve(__dirname, '../../../rolls/utils/rollBrowse.ts'));

const films = [{ id: 'portra', brand: 'Kodak', name: 'Portra 400', iso: 400, format: '35mm', type: 'color', isCustom: false }];
const context = createRollBrowseContext(films, [], 'vi');
let sequence = 0;
const roll = (location, overrides = {}) => ({
  id: `roll-${++sequence}`, filmId: 'portra', filmName: 'Kodak Portra 400', cameraId: 'c', cameraName: 'Canon AE-1',
  format: '35mm', date: '2026-01', photos: [], location, ...overrides,
});
const hanoi = { latitude: 21.03, longitude: 105.85, name: 'Hà Nội', address: 'Hoàn Kiếm, Hà Nội, Việt Nam' };
const hoiAn = { latitude: 15.88, longitude: 108.33, name: 'Hội An', address: 'Hội An, Quảng Nam, Việt Nam' };
const hue = { latitude: 16.46, longitude: 107.59, name: 'Huế', address: 'Huế, Thừa Thiên Huế, Việt Nam' };
const seoul = { latitude: 37.57, longitude: 126.98, name: 'Seoul', address: 'Jongno, Seoul, South Korea' };

test('Rolls group by saved place name, newest first, with counts, photos and the most-used film', () => {
  const places = buildRollPlaces([
    roll(hanoi, { date: '2025-03', photos: [{}, {}] }),
    roll({ ...hanoi, name: 'hà nội', latitude: 21.05 }, { date: '2026-10', photos: [{}] }),
    roll(hoiAn, { filmId: 'custom', filmName: 'Lomo 800' }),
    roll(undefined),
    roll({ latitude: Number.NaN, longitude: 1, name: 'Broken' }),
  ], context, 'vi');
  assert.deepEqual(places.map(place => [place.title, place.rolls.length]), [['Hà Nội', 2], ['Hội An', 1]]);
  const [first] = places;
  assert.equal(first.photoCount, 3);
  assert.equal(first.latestDate, '2026-10');
  assert.equal(first.rolls[0].date, '2026-10');
  assert.deepEqual(first.topFilm, { name: 'Kodak Portra 400', count: 2 });
  assert.ok(Math.abs(first.latitude - 21.04) < 1e-9, 'pin sits at the average of its rolls');
  assert.equal(places[1].topFilm.name, 'Lomo 800');
});

test('Countries are ranked by rolls; places without a known country are left out', () => {
  const [hn, se, other] = buildRollPlaces([roll(hanoi), roll(hanoi), roll(seoul), roll({ latitude: 1, longitude: 1, name: 'Somewhere' })], context, 'vi');
  assert.deepEqual(placeCountries([{ ...hn, country: 'Việt Nam' }, { ...se, country: 'South Korea' }, other]),
    [{ kind: 'country', name: 'Việt Nam', rollCount: 2 }, { kind: 'country', name: 'South Korea', rollCount: 1 }]);
});

test('Wards and districts group under their province (Hoàn Kiếm, Yên Hoà → Hà Nội)', () => {
  const places = buildRollPlaces([
    roll({ latitude: 21.02, longitude: 105.85, name: 'Vincom Bà Triệu', city: 'Hoàn Kiếm', province: 'Hà Nội', country: 'Việt Nam' }),
    roll({ latitude: 21.01, longitude: 105.79, name: 'Yên Hoà', city: 'Cầu Giấy', province: 'Thành phố Hà Nội', country: 'Việt Nam' }),
    roll({ latitude: 11.94, longitude: 108.44, name: 'Hồ Xuân Hương', city: 'Đà Lạt', province: 'Tỉnh Lâm Đồng', country: 'Việt Nam' }),
  ], context, 'vi');
  assert.deepEqual(places.map(place => [place.title, place.rolls.length, place.province]), [['Hà Nội', 2, 'Hà Nội'], ['Lâm Đồng', 1, 'Lâm Đồng']]);
});

test('Tabs list countries when shot abroad, otherwise provinces', () => {
  const vn = (name, province) => roll({ latitude: 10, longitude: 106, name, province, country: 'Việt Nam' });
  const home = buildRollPlaces([vn('a', 'Hà Nội'), vn('b', 'Hà Nội'), vn('c', 'Lâm Đồng')], context, 'vi');
  assert.deepEqual(placeTabs(home).map(tab => [tab.kind, tab.name, tab.rollCount]), [['province', 'Hà Nội', 2], ['province', 'Lâm Đồng', 1]]);
  assert.ok(inTab(home[0], { kind: 'province', name: 'Hà Nội' }));
  const abroad = buildRollPlaces([vn('a', 'Hà Nội'), roll({ ...seoul, province: 'Seoul', country: 'South Korea' })], context, 'vi');
  assert.deepEqual(placeTabs(abroad).map(tab => [tab.kind, tab.name]), [['country', 'South Korea'], ['country', 'Việt Nam']], 'ties sort by name');
  assert.deepEqual(placeTabs(buildRollPlaces([vn('a', 'Hà Nội')], context, 'vi')), [], 'nothing to choose between');
});

test('Nearby places merge into one pin when zoomed out and split when zoomed in', () => {
  const places = buildRollPlaces([roll(hanoi), roll(hue), roll(hoiAn), roll(hoiAn)], context, 'vi');
  const country = clusterPlaces(places, { latitudeDelta: 14, longitudeDelta: 14 });
  assert.equal(country.length, 2);
  const central = country.find(cluster => cluster.places.length === 2);
  assert.equal(central.rollCount, 3);
  assert.equal(central.places[0].title, 'Hội An', 'a cluster sits on its busiest place');
  assert.equal(central.latitude, hoiAn.latitude);
  assert.equal(clusterPlaces(places, { latitudeDelta: 2, longitudeDelta: 2 }).length, 3);
  assert.deepEqual(clusterPlaces(places, { latitudeDelta: 14, longitudeDelta: 14 }).map(cluster => cluster.key),
    country.map(cluster => cluster.key), 'cluster keys are stable between renders');
});

test('Regions frame every place, and pins grow gently with roll count', () => {
  assert.equal(regionFor([]), undefined);
  const single = regionFor([hanoi]);
  assert.equal(single.latitude, hanoi.latitude);
  assert.equal(single.latitudeDelta, 0.08);
  const both = regionFor([hanoi, seoul]);
  assert.ok(both.latitudeDelta >= seoul.latitude - hanoi.latitude);
  assert.ok(both.longitudeDelta >= seoul.longitude - hanoi.longitude);
  assert.equal(pinSize(1), 26);
  assert.ok(pinSize(5) > pinSize(2));
  assert.equal(pinSize(500), 56);
});

test('Detailed places group under their city, and older city-named rolls join them', () => {
  const places = buildRollPlaces([
    roll({ latitude: 21.0287, longitude: 105.8524, name: 'Hồ Hoàn Kiếm', address: 'Hàng Trống, Hoàn Kiếm, Hà Nội, Việt Nam', city: 'Hà Nội', country: 'Việt Nam' }),
    roll({ latitude: 21.0338, longitude: 105.8540, name: 'Cà phê Giảng', address: '39 Nguyễn Hữu Huân, Hoàn Kiếm, Hà Nội, Việt Nam', city: 'Hà Nội', country: 'Việt Nam' }),
    roll(hanoi),
  ], context, 'vi');
  assert.equal(places.length, 1);
  assert.equal(places[0].title, 'Hà Nội');
  assert.equal(places[0].rolls.length, 3);
});

test('Pins sit on each exact spot, tagged with their province', () => {
  const vincom = { latitude: 21.0128, longitude: 105.8497, name: 'Vincom Bà Triệu', province: 'Hà Nội', country: 'Việt Nam' };
  const yenHoa = { latitude: 21.0187, longitude: 105.7905, name: 'Yên Hoà', province: 'Hà Nội', country: 'Việt Nam' };
  const spots = buildRollSpots([roll(vincom), roll(vincom), roll(yenHoa)], context, 'vi');
  assert.deepEqual(spots.map(spot => [spot.title, spot.rolls.length, spot.group, spot.latitude, spot.longitude]),
    [['Vincom Bà Triệu', 2, 'Hà Nội', 21.0128, 105.8497], ['Yên Hoà', 1, 'Hà Nội', 21.0187, 105.7905]]);
});
