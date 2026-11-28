// Profiles: several people on one device, each with their own data document and accent color
// (spec: profiles, design P1, P2, P5). Pure functions over the profile list.
import { cleanName } from './plan';
import { type Id, type NewId, type Result, fail, ok } from './types';

export const THEMES = ['orange', 'blue', 'pink', 'violet', 'cyan'] as const;
export type ThemeId = (typeof THEMES)[number];

/** Accent colors on the dark surface; all take dark text (design P5). */
export const THEME_COLORS: Record<ThemeId, { accent: string; accent_text: string }> = {
  orange: { accent: '#ff7a3d', accent_text: '#1a0d05' },
  blue: { accent: '#5aa2ff', accent_text: '#06121f' },
  pink: { accent: '#ff6fae', accent_text: '#1f0612' },
  violet: { accent: '#a98bff', accent_text: '#0f0a1f' },
  cyan: { accent: '#26c6da', accent_text: '#041a1d' },
};

export interface Profile {
  id: Id;
  name: string;
  theme: ThemeId;
  /** Key of this profile's state document. */
  storage_key: string;
}

export const PROFILES_SCHEMA_VERSION = 1;

export interface ProfileList {
  schema_version: typeof PROFILES_SCHEMA_VERSION;
  profiles: Profile[];
  active_profile_id: Id;
}

/** The first profile keeps the pre-profiles storage key, so upgrading moves no data (design P1). */
export const FIRST_PROFILE_KEY = 'liftbook_state_v1';
export const DEFAULT_PROFILE_NAME = 'Profile 1';
export const profileKey = (id: Id): string => `${FIRST_PROFILE_KEY}__${id}`;

export function defaultProfiles(newId: NewId): ProfileList {
  const id = newId();
  return {
    schema_version: PROFILES_SCHEMA_VERSION,
    profiles: [{ id, name: DEFAULT_PROFILE_NAME, theme: 'orange', storage_key: FIRST_PROFILE_KEY }],
    active_profile_id: id,
  };
}

export const activeProfile = (list: ProfileList): Profile =>
  list.profiles.find((p) => p.id === list.active_profile_id) ?? list.profiles[0]!;

/** First color not used by another profile, or the first color if all are used. */
export function nextTheme(list: ProfileList): ThemeId {
  return THEMES.find((t) => !list.profiles.some((p) => p.theme === t)) ?? THEMES[0];
}

const key = (name: string) => name.trim().toLowerCase();

function validName(list: ProfileList, name: string, exceptId: Id | null): Result<string> {
  const clean = cleanName(name);
  if (!clean) return fail('name_required');
  if (list.profiles.some((p) => p.id !== exceptId && key(p.name) === key(clean))) return fail('name_taken');
  return ok(clean);
}

export function addProfile(list: ProfileList, name: string, newId: NewId): Result<ProfileList> {
  const valid = validName(list, name, null);
  if (!valid.ok) return fail(valid.error);
  const id = newId();
  const profile: Profile = { id, name: valid.value, theme: nextTheme(list), storage_key: profileKey(id) };
  return ok({ ...list, profiles: [...list.profiles, profile] });
}

function update(list: ProfileList, id: Id, change: (p: Profile) => Profile): Result<ProfileList> {
  if (!list.profiles.some((p) => p.id === id)) return fail('not_found');
  return ok({ ...list, profiles: list.profiles.map((p) => (p.id === id ? change(p) : p)) });
}

export function renameProfile(list: ProfileList, id: Id, name: string): Result<ProfileList> {
  const valid = validName(list, name, id);
  if (!valid.ok) return fail(valid.error);
  return update(list, id, (p) => ({ ...p, name: valid.value }));
}

export function setProfileTheme(list: ProfileList, id: Id, theme: ThemeId): Result<ProfileList> {
  return update(list, id, (p) => ({ ...p, theme }));
}

/** Refused while a workout of the active profile is running. */
export function switchProfile(list: ProfileList, id: Id, workoutRunning: boolean): Result<ProfileList> {
  if (!list.profiles.some((p) => p.id === id)) return fail('not_found');
  if (id === list.active_profile_id) return ok(list);
  if (workoutRunning) return fail('switch_blocked');
  return ok({ ...list, active_profile_id: id });
}

/** Deletes a non-active profile; the caller removes `removed_key` from storage. */
export function deleteProfile(
  list: ProfileList,
  id: Id,
  confirmed: boolean,
): Result<{ list: ProfileList; removed_key: string }> {
  const profile = list.profiles.find((p) => p.id === id);
  if (!profile) return fail('not_found');
  if (id === list.active_profile_id) return fail('profile_active');
  if (!confirmed) return fail('confirm_required');
  return ok({ list: { ...list, profiles: list.profiles.filter((p) => p.id !== id) }, removed_key: profile.storage_key });
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

export function isProfileList(v: unknown): v is ProfileList {
  if (!isObject(v) || v.schema_version !== PROFILES_SCHEMA_VERSION || !Array.isArray(v.profiles) || v.profiles.length === 0) return false;
  const valid = v.profiles.every(
    (p) =>
      isObject(p) &&
      typeof p.id === 'string' &&
      typeof p.name === 'string' &&
      p.name.trim() !== '' &&
      (THEMES as readonly unknown[]).includes(p.theme) &&
      typeof p.storage_key === 'string' &&
      p.storage_key.startsWith(FIRST_PROFILE_KEY),
  );
  return valid && v.profiles.some((p) => isObject(p) && p.id === v.active_profile_id);
}
