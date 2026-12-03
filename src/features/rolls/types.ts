import type { PhotoReference } from '../photos/types';
import type { FilmOverride } from '../../types/models';
import type { AppLanguage } from '../../store/app-store';

export type RollFormat = '35mm' | '120' | '110' | 'other';

export type RollLocation = {
  latitude: number;
  longitude: number;
  name?: string;
  address?: string;
  city?: string;
  /** Province or top-level city (e.g. Hà Nội), used to group places on the map and in Home's Location view. */
  province?: string;
  country?: string;
  /** The app language city, province, country and address were looked up in; they are looked up again after a language change. */
  language?: AppLanguage;
};

export type Roll = {
  id: string;
  /** Immutable ISO creation time; absent on legacy archives. */
  createdAt?: string;
  filmId: string;
  filmOverride?: FilmOverride;
  filmName: string;
  cameraId: string;
  cameraName: string;
  format: RollFormat;
  /** Shooting month (YYYY-MM); older archives may hold a full day. */
  date: string;
  /** Optional film expiry month (YYYY-MM) printed on the box. */
  filmExpiry?: string;
  frameCount?: number;
  location?: RollLocation;
  lab?: string;
  notes?: string;
  photos: PhotoReference[];
};

export type RollBrowseMode = 'all' | 'date' | 'film' | 'camera' | 'location';
