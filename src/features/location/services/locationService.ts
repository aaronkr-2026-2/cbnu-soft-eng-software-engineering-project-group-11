import * as Location from 'expo-location';
import * as ExpoModules from 'expo-modules-core';
import type { RollLocation } from '../../rolls/types';
import type { AppLanguage } from '../../../store/app-store';

export function isValidLocation(value: unknown): value is RollLocation {
  if (!value || typeof value !== 'object' || !('latitude' in value) || !('longitude' in value)) return false;
  return typeof value.latitude === 'number' && Number.isFinite(value.latitude) && Math.abs(value.latitude) <= 90 &&
    typeof value.longitude === 'number' && Number.isFinite(value.longitude) && Math.abs(value.longitude) <= 180;
}
export function locationLabel(location: RollLocation): string {
  return location.name || location.address?.split(',')[0] || `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;
}

/** One as-you-type suggestion: a place, landmark or address. Resolve it to get coordinates. */
export type PlaceSuggestion = { id: string; title: string; subtitle: string };
export type SearchArea = { latitude: number; longitude: number; latitudeDelta: number; longitudeDelta: number };
type NativePlaces = {
  complete(query: string, near: SearchArea | null): Promise<PlaceSuggestion[]>;
  resolve(id: string, locale: string): Promise<RollLocation | null>;
  reverse(latitude: number, longitude: number, locale: string): Promise<RollLocation | null>;
};
/** Apple Maps search on iOS builds that include it; absent in Expo Go, Android and tests. */
function nativePlaces(): NativePlaces | null {
  try { return typeof ExpoModules.requireOptionalNativeModule === 'function' ? ExpoModules.requireOptionalNativeModule<NativePlaces>('FiLogPlaces') : null; }
  catch { return null; }
}
const clean = (value?: string | null) => value?.trim() || undefined;
/** Place names come back in this locale, whatever language the iPhone itself uses. */
const LOCALES: Record<AppLanguage, string> = { vi: 'vi_VN', en: 'en_US', ko: 'ko_KR' };
function fromNative(place: RollLocation | null, language: AppLanguage): RollLocation | undefined {
  if (!place || !isValidLocation(place)) return undefined;
  const result: RollLocation = { latitude: place.latitude, longitude: place.longitude, language };
  for (const key of ['name', 'address', 'city', 'province', 'country'] as const) { const value = clean(place[key]); if (value) result[key] = value; }
  return result;
}
/** Every part of an expo-location address once, most precise first: house number and street, ward, district, city, province, country. */
function addressOf(place: Location.LocationGeocodedAddress): string | undefined {
  const street = [place.streetNumber, place.street].map(clean).filter(Boolean).join(' ') || undefined;
  const parts = [street ?? clean(place.name), place.district, place.city ?? place.subregion, place.region, place.country].map(clean).filter((part): part is string => !!part);
  const seen = new Set<string>();
  return parts.filter(part => { const key = part.toLocaleLowerCase(); if (seen.has(key)) return false; seen.add(key); return true; }).join(', ') || undefined;
}

export const locationService = {
  async getCurrentLocation(): Promise<{ status: 'granted'; location: RollLocation } | { status: 'denied' }> {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) return { status: 'denied' };
    const result = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    return { status: 'granted', location: { latitude: result.coords.latitude, longitude: result.coords.longitude } };
  },
  async reverseGeocode(coordinate: RollLocation, language: AppLanguage): Promise<RollLocation> {
    const native = nativePlaces();
    if (native) {
      try {
        const place = fromNative(await native.reverse(coordinate.latitude, coordinate.longitude, LOCALES[language]), language);
        if (place) return { ...place, latitude: coordinate.latitude, longitude: coordinate.longitude, name: coordinate.name || place.name || place.city };
      } catch { /* Fall back to expo-location below. */ }
    }
    try {
      const [place] = await Location.reverseGeocodeAsync(coordinate);
      if (!place) return coordinate;
      const city = clean(place.city) ?? clean(place.subregion) ?? clean(place.region);
      const result: RollLocation = { ...coordinate, name: coordinate.name || city || clean(place.district) || clean(place.name) };
      const address = addressOf(place);
      if (address) result.address = address;
      if (city) result.city = city;
      const province = clean(place.region) ?? city;
      if (province) result.province = province;
      if (clean(place.country)) result.country = clean(place.country);
      if (!result.name) delete result.name;
      return result;
    } catch { return coordinate; }
  },
  /** Whether place names can be looked up in the app's language (not only the iPhone's). */
  localizedNamesAvailable(): boolean { return !!nativePlaces(); },
  /**
   * City, province, country and address at a coordinate, in the app's language when possible (then `language` is set).
   * Native geocoding needs no permission or API key on iOS.
   */
  async regionAt(coordinate: { latitude: number; longitude: number }, language: AppLanguage): Promise<Omit<RollLocation, 'latitude' | 'longitude' | 'name'> | undefined> {
    const native = nativePlaces();
    if (native) {
      try {
        const place = fromNative(await native.reverse(coordinate.latitude, coordinate.longitude, LOCALES[language]), language);
        if (place) return { city: place.city, province: place.province, country: place.country, address: place.address, language };
      } catch { /* Fall back to expo-location below. */ }
    }
    try {
      const [place] = await Location.reverseGeocodeAsync(coordinate);
      if (!place) return undefined;
      return { province: clean(place.region) ?? clean(place.city) ?? clean(place.subregion), country: clean(place.country) };
    } catch { return undefined; }
  },
  /** Whether as-you-type suggestions are available; otherwise search runs on submit. */
  suggestionsAvailable(): boolean { return !!nativePlaces(); },
  /** Places, landmarks and addresses matching what is typed so far, nearest the given area first. */
  async suggest(query: string, near?: SearchArea): Promise<PlaceSuggestion[]> {
    const native = nativePlaces();
    if (!native || !query.trim()) return [];
    return (await native.complete(query.trim(), near ?? null)).filter(item => clean(item.title));
  },
  /** Exact coordinates and the full postal address of a chosen suggestion. */
  async resolveSuggestion(suggestion: PlaceSuggestion, language: AppLanguage): Promise<RollLocation | undefined> {
    const native = nativePlaces();
    if (!native) return undefined;
    const place = fromNative(await native.resolve(suggestion.id, LOCALES[language]), language);
    return place && { ...place, name: place.name || suggestion.title };
  },
  async search(query: string, language: AppLanguage): Promise<RollLocation[]> {
    if (!query.trim()) return [];
    // Native geocoding: no third-party API key or startup permission request.
    // iOS supports this independently of device-location permission.
    const results = await Location.geocodeAsync(query.trim());
    const found = results.filter(isValidLocation).slice(0, 5).map(({ latitude, longitude }) => ({ latitude, longitude, name: query.trim() }));
    // Each match gets its own address, so similar results can be told apart.
    return Promise.all(found.map(async location => {
      const resolved = await locationService.reverseGeocode({ latitude: location.latitude, longitude: location.longitude }, language);
      return { ...resolved, name: location.name };
    }));
  },
};
