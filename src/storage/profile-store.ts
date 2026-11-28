// Profile list persistence (spec: profiles, design P3). Never deletes data on its own.
import { defaultProfiles, isProfileList, type ProfileList } from '../domain/profiles';
import type { NewId } from '../domain/types';
import type { KeyValueStorage } from './local-store';

export const PROFILES_KEY = 'liftbook_profiles_v1';
export const PROFILES_CORRUPT_PREFIX = 'liftbook_profiles_corrupt_';

export type ProfilesLoad = { status: 'loaded' | 'created' | 'corrupt'; list: ProfileList };

/** Missing list: the default list, whose first profile is the pre-profiles document. Unreadable: kept aside, default list. */
export function loadProfiles(storage: KeyValueStorage, newId: NewId, now: number = Date.now()): ProfilesLoad {
  const raw = storage.getItem(PROFILES_KEY);
  if (raw !== null) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (isProfileList(parsed)) return { status: 'loaded', list: parsed };
    } catch {
      // fall through
    }
    try {
      storage.setItem(`${PROFILES_CORRUPT_PREFIX}${now}`, raw);
    } catch {
      // keeping the copy is best effort; the raw value is only overwritten by the next save
    }
  }
  const list = defaultProfiles(newId);
  saveProfiles(storage, list);
  return { status: raw === null ? 'created' : 'corrupt', list };
}

export function saveProfiles(storage: KeyValueStorage, list: ProfileList): boolean {
  try {
    storage.setItem(PROFILES_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

/** Removes a deleted profile's document (after `deleteProfile` succeeded and was confirmed). */
export function removeProfileData(storage: KeyValueStorage, key: string): void {
  storage.removeItem(key);
}
