import type { RollLocation } from '../../rolls/types';

export type LocationRegionFill = Pick<RollLocation, 'latitude' | 'longitude' | 'city' | 'province' | 'country' | 'address' | 'language'> & { rollId: string };

const sameName = (a?: string, b?: string) => !!a && !!b && a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase();
/**
 * A lookup in a known language replaces the looked-up names (city, province, country, address), and a place name that was
 * only the city's or province's name ("하노이") follows them; names the user chose (Vincom Bà Triệu) stay.
 * A lookup without a language only fills what is missing.
 */
export function applyRegion(location: RollLocation, fill: Omit<LocationRegionFill, 'rollId'>): RollLocation {
  const next: RollLocation = { ...location };
  if (fill.language) {
    const named = [location.city, location.province, location.country].some(value => sameName(location.name, value));
    for (const key of ['city', 'province', 'country', 'address'] as const) if (fill[key]) next[key] = fill[key];
    if (named && (fill.city ?? fill.province)) next.name = fill.city ?? fill.province;
    next.language = fill.language;
  } else {
    if (!next.province && fill.province) next.province = fill.province;
    if (!next.country && fill.country) next.country = fill.country;
  }
  const keys = ['name', 'city', 'province', 'country', 'address', 'language'] as const;
  return keys.every(key => next[key] === location[key]) ? location : next;
}
