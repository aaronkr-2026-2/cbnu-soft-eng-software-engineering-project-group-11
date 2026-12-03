import { isValidLocation, locationLabel } from '../../location/services/locationService';
import type { AppLanguage } from '../../../store/app-store';
import type { Roll, RollLocation } from '../../rolls/types';
import { browseFilmName, browseLocation, provinceName, type RollBrowseContext } from '../../rolls/utils/rollBrowse';

export type Coordinate = { latitude: number; longitude: number };
export type MapRegion = Coordinate & { latitudeDelta: number; longitudeDelta: number };

/** Rolls grouped either by province (the list and tabs) or by exact spot (the pins on the map). */
export type RollPlace = Coordinate & {
  key: string;
  title: string;
  /** The province group this belongs to (Hà Nội); for a province it is its own title. */
  group: string;
  /** Saved with the location, or looked up for older locations at launch. */
  province?: string;
  country?: string;
  rolls: Roll[];
  photoCount: number;
  /** Latest Roll month (YYYY-MM) shot here. */
  latestDate: string;
  topFilm?: { name: string; count: number };
};

/** One pin on the map: a single spot, or nearby spots merged at the current zoom. */
export type PlaceCluster = Coordinate & { key: string; places: RollPlace[]; rollCount: number };

function summarise(key: string, title: string, group: string, placeRolls: Roll[], context: RollBrowseContext): RollPlace {
  const sorted = [...placeRolls].sort((a, b) => b.date.localeCompare(a.date));
  const films = new Map<string, number>();
  for (const roll of sorted) {
    const name = browseFilmName(roll, context);
    films.set(name, (films.get(name) ?? 0) + 1);
  }
  const top = [...films].sort((a, b) => b[1] - a[1])[0];
  return {
    key, title, group, rolls: sorted,
    province: provinceName(sorted.find(roll => roll.location?.province)?.location?.province),
    country: sorted.find(roll => roll.location?.country)?.location?.country?.trim() || undefined,
    latitude: sorted.reduce((sum, roll) => sum + roll.location!.latitude, 0) / sorted.length,
    longitude: sorted.reduce((sum, roll) => sum + roll.location!.longitude, 0) / sorted.length,
    photoCount: sorted.reduce((sum, roll) => sum + roll.photos.length, 0),
    latestDate: sorted[0].date,
    topFilm: top ? { name: top[0], count: top[1] } : undefined,
  };
}

const byRolls = (a: RollPlace, b: RollPlace) => b.rolls.length - a.rolls.length || b.latestDate.localeCompare(a.latestDate) || a.title.localeCompare(b.title);

function groupBy(rolls: readonly Roll[], section: (roll: Roll & { location: RollLocation }) => { key: string; title: string; group: string }, context: RollBrowseContext) {
  const groups = new Map<string, { title: string; group: string; rolls: Roll[] }>();
  for (const roll of rolls) {
    if (!isValidLocation(roll.location)) continue;
    const { key, title, group } = section(roll as Roll & { location: RollLocation });
    const existing = groups.get(key);
    if (existing) existing.rolls.push(roll);
    else groups.set(key, { title, group, rolls: [roll] });
  }
  return [...groups].map(([key, value]) => summarise(key, value.title, value.group, value.rolls, context)).sort(byRolls);
}

/** Rolls per province (Hoàn Kiếm and Yên Hoà both count as Hà Nội), keyed the same way as Home's Location grouping. */
export function buildRollPlaces(rolls: readonly Roll[], context: RollBrowseContext, language: AppLanguage): RollPlace[] {
  return groupBy(rolls, roll => { const { key, title } = browseLocation(roll, language); return { key, title, group: title }; }, context);
}

/** Rolls per exact saved spot (within about 10 m), so each pin sits where the rolls were really shot. */
export function buildRollSpots(rolls: readonly Roll[], context: RollBrowseContext, language: AppLanguage): RollPlace[] {
  return groupBy(rolls, roll => ({
    key: `spot:${roll.location.latitude.toFixed(4)},${roll.location.longitude.toFixed(4)}`,
    title: locationLabel(roll.location),
    group: browseLocation(roll, language).title,
  }), context);
}

export type PlaceTab = { kind: 'country' | 'province'; name: string; rollCount: number };

function tally(places: readonly RollPlace[], name: (place: RollPlace) => string | undefined, kind: PlaceTab['kind']): PlaceTab[] {
  const counts = new Map<string, number>();
  for (const place of places) { const value = name(place); if (value) counts.set(value, (counts.get(value) ?? 0) + place.rolls.length); }
  return [...counts].map(([value, rollCount]) => ({ kind, name: value, rollCount })).sort((a, b) => b.rollCount - a.rollCount || a.name.localeCompare(b.name));
}

/** Countries with their roll counts, most-shot first; places without a known country are left out. */
export function placeCountries(places: readonly RollPlace[]): PlaceTab[] {
  return tally(places, place => place.country, 'country');
}

/**
 * Filter tabs: one per country once rolls were shot in more than one country,
 * otherwise one per province (Hà Nội, Lâm Đồng…). Empty when there is nothing to choose between.
 */
export function placeTabs(places: readonly RollPlace[]): PlaceTab[] {
  const countries = placeCountries(places);
  if (countries.length > 1) return countries;
  const provinces = tally(places, place => place.group, 'province');
  return provinces.length > 1 ? provinces : [];
}

export function inTab(place: RollPlace, tab: Pick<PlaceTab, 'kind' | 'name'> | null): boolean {
  if (!tab) return true;
  return tab.kind === 'country' ? place.country === tab.name : place.group === tab.name;
}

/** Merges places closer than a fraction of the visible span, so pins never pile on each other. */
export function clusterPlaces(places: readonly RollPlace[], region: Pick<MapRegion, 'latitudeDelta' | 'longitudeDelta'>, fraction = 0.09): PlaceCluster[] {
  const latLimit = region.latitudeDelta * fraction;
  const lonLimit = region.longitudeDelta * fraction;
  const clusters: { places: RollPlace[]; latitude: number; longitude: number }[] = [];
  // Busiest places first, so a cluster sits on its most-shot place.
  for (const place of [...places].sort((a, b) => b.rolls.length - a.rolls.length)) {
    const near = clusters.find(cluster => Math.abs(cluster.latitude - place.latitude) < latLimit && Math.abs(cluster.longitude - place.longitude) < lonLimit);
    if (near) near.places.push(place);
    else clusters.push({ places: [place], latitude: place.latitude, longitude: place.longitude });
  }
  return clusters.map(cluster => ({
    key: cluster.places.map(place => place.key).sort().join('|'),
    places: cluster.places,
    latitude: cluster.latitude,
    longitude: cluster.longitude,
    rollCount: cluster.places.reduce((sum, place) => sum + place.rolls.length, 0),
  }));
}

/** A region that shows every coordinate with some margin; a single place gets a city-level zoom. */
export function regionFor(points: readonly Coordinate[], minDelta = 0.08): MapRegion | undefined {
  if (!points.length) return undefined;
  const lats = points.map(point => point.latitude);
  const lons = points.map(point => point.longitude);
  const [minLat, maxLat, minLon, maxLon] = [Math.min(...lats), Math.max(...lats), Math.min(...lons), Math.max(...lons)];
  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLon + maxLon) / 2,
    latitudeDelta: Math.min(170, Math.max(minDelta, (maxLat - minLat) * 1.5)),
    longitudeDelta: Math.min(350, Math.max(minDelta, (maxLon - minLon) * 1.5)),
  };
}

/** Pin diameter grows with the roll count, gently, so one busy city never swamps the map. */
export function pinSize(rollCount: number): number {
  return Math.round(Math.min(56, 26 + Math.sqrt(Math.max(0, rollCount - 1)) * 8));
}
