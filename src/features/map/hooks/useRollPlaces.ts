import { useMemo } from 'react';
import { useCameraStore } from '../../cameras/store/cameraStore';
import { useFilmStore } from '../../films/store/filmStore';
import { useRollStore } from '../../rolls/store/rollStore';
import { createRollBrowseContext } from '../../rolls/utils/rollBrowse';
import type { AppLanguage } from '../../../store/app-store';
import { buildRollPlaces, buildRollSpots, placeCountries, placeTabs } from '../utils/rollPlaces';

/** Places grouped by province, and exact spots for the pins; provinces and countries of older locations are filled in by useLocationRegionBackfill. */
export function useRollPlaces(language: AppLanguage) {
  const rolls = useRollStore(state => state.rolls);
  const films = useFilmStore(state => state.films);
  const cameras = useCameraStore(state => state.cameras);
  const context = useMemo(() => createRollBrowseContext(films, cameras, language), [films, cameras, language]);
  const places = useMemo(() => buildRollPlaces(rolls, context, language), [rolls, context, language]);
  const spots = useMemo(() => buildRollSpots(rolls, context, language), [rolls, context, language]);
  const countries = useMemo(() => placeCountries(places), [places]);
  const tabs = useMemo(() => placeTabs(places), [places]);
  const rollCount = useMemo(() => places.reduce((sum, place) => sum + place.rolls.length, 0), [places]);
  return { places, spots, countries, tabs, rollCount };
}
