import { useEffect } from 'react';
import { useRollStore } from '../../rolls/store/rollStore';
import type { Roll } from '../../rolls/types';
import { useAppStore, type AppLanguage } from '../../../store/app-store';
import { isValidLocation, locationService } from '../services/locationService';

/** Coordinates already looked up this session in a language, found or not, so a failed lookup is not retried in a loop. */
const attempted = new Set<string>();
let running = false;
const attemptKey = (latitude: number, longitude: number, language: AppLanguage) => `${language}:${latitude},${longitude}`;
/** iOS throttles bursts of geocoding requests. */
const PAUSE_MS = 600;

function nextStale(rolls: readonly Roll[], language: AppLanguage): { latitude: number; longitude: number } | undefined {
  const localized = locationService.localizedNamesAvailable();
  for (const roll of rolls) {
    const location = roll.location;
    if (!isValidLocation(location)) continue;
    const stale = !location.province || !location.country || (localized && location.language !== language);
    if (stale && !attempted.has(attemptKey(location.latitude, location.longitude, language))) return location;
  }
  return undefined;
}

async function refresh() {
  if (running) return;
  running = true;
  try {
    for (;;) {
      const state = useRollStore.getState();
      const language = useAppStore.getState().language;
      if (state.archive.status !== 'ready') return;
      const point = nextStale(state.rolls, language);
      if (!point) return;
      attempted.add(attemptKey(point.latitude, point.longitude, language));
      const region = await locationService.regionAt(point, language);
      if (region && useAppStore.getState().language === language) {
        const fills = useRollStore.getState().rolls
          .filter(roll => roll.location?.latitude === point.latitude && roll.location?.longitude === point.longitude)
          .map(roll => ({ rollId: roll.id, latitude: point.latitude, longitude: point.longitude, ...region }));
        try { useRollStore.getState().fillLocationRegions(fills); } catch { return; }
      }
      await new Promise(resolve => setTimeout(resolve, PAUSE_MS));
    }
  } finally { running = false; }
}

/**
 * Keeps saved place names in the app's language and complete: after a language change, "하노이" becomes "Hà Nội";
 * locations saved before provinces were recorded get theirs, so Home and the map group Hoàn Kiếm and Yên Hoà under Hà Nội.
 */
export function useLocationRegionBackfill(enabled: boolean) {
  const rolls = useRollStore(state => state.rolls);
  const language = useAppStore(state => state.language);
  useEffect(() => { if (enabled && nextStale(rolls, language)) void refresh(); }, [enabled, rolls, language]);
}
