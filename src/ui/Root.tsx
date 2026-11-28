// Profile frame (spec: profiles, design P4): owns the profile list, applies the theme and
// remounts the app per profile so no state can leak between profiles.
import { useEffect, useState } from 'preact/hooks';
import {
  activeProfile,
  defaultProfiles,
  deleteProfile,
  type ProfileList,
  THEME_COLORS,
} from '../domain/profiles';
import { defaultNewId, type ErrorCode, type Id, type Result } from '../domain/types';
import { browserStorage } from '../platform/environment';
import { loadProfiles, removeProfileData, saveProfiles } from '../storage/profile-store';
import { App } from './App';

export interface ProfilesApi {
  list: ProfileList;
  /** Applies a change to the profile list and saves it. */
  run: (change: (list: ProfileList) => Result<ProfileList>) => ErrorCode | null;
  /** Deletes a non-active profile and its data (after the user confirmed). */
  remove: (id: Id) => ErrorCode | null;
}

const storage = browserStorage();

export function Root() {
  const [list, setList] = useState<ProfileList>(() =>
    storage ? loadProfiles(storage, defaultNewId).list : defaultProfiles(defaultNewId),
  );
  const profile = activeProfile(list);

  useEffect(() => {
    const colors = THEME_COLORS[profile.theme];
    document.documentElement.style.setProperty('--accent', colors.accent);
    document.documentElement.style.setProperty('--accent-text', colors.accent_text);
  }, [profile.theme]);

  const commit = (next: ProfileList) => {
    if (storage) saveProfiles(storage, next);
    setList(next);
  };

  const api: ProfilesApi = {
    list,
    run: (change) => {
      const result = change(list);
      if (!result.ok) return result.error;
      commit(result.value);
      return null;
    },
    remove: (id) => {
      const result = deleteProfile(list, id, true);
      if (!result.ok) return result.error;
      commit(result.value.list);
      if (storage) removeProfileData(storage, result.value.removed_key);
      return null;
    },
  };

  return <App key={profile.id} storageKey={profile.storage_key} profiles={api} />;
}
