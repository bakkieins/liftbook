import { describe, expect, test } from 'vitest';
import { addDay } from '../domain/plan';
import { addProfile, deleteProfile, FIRST_PROFILE_KEY, switchProfile } from '../domain/profiles';
import { unwrap } from '../domain/test-helpers';
import { emptyState } from '../domain/types';
import { setWeightUnit } from '../domain/units';
import { loadState, saveState } from './local-store';
import { MemoryStorage } from './test-storage';
import { loadProfiles, PROFILES_KEY, removeProfileData, saveProfiles } from './profile-store';

const id = (value: string) => () => value;

describe('Requirement: Profiles', () => {
  test('Scenario: Existing data becomes the first profile', () => {
    const storage = new MemoryStorage();
    const before = unwrap(addDay(emptyState(), 'Push A'));
    saveState(storage, before);
    const raw = storage.getItem(FIRST_PROFILE_KEY);
    const { status, list } = loadProfiles(storage, id('first'));
    expect(status).toBe('created');
    expect(list.profiles.map((p) => p.name)).toEqual(['Profile 1']);
    expect(loadState(storage, 0, list.profiles[0]!.storage_key).state.plan.days[0]!.name).toBe('Push A');
    expect(storage.getItem(FIRST_PROFILE_KEY)).toBe(raw); // untouched
    expect(loadProfiles(storage, id('other')).list).toEqual(list); // stored, stable
  });
});

describe('Requirement: Separate data per profile', () => {
  test('Scenario: Different plans', () => {
    const storage = new MemoryStorage();
    let list = unwrap(addProfile(loadProfiles(storage, id('first')).list, 'Alex', id('alex')));
    const [mine, alex] = list.profiles;
    saveState(storage, unwrap(addDay(emptyState(), 'Push A')), mine!.storage_key);
    saveState(storage, setWeightUnit(unwrap(addDay(emptyState(), 'Full body')), 'lb'), alex!.storage_key);
    list = unwrap(switchProfile(list, 'alex', false));
    saveProfiles(storage, list);
    const reloaded = loadProfiles(storage, id('x')).list;
    expect(reloaded.active_profile_id).toBe('alex');
    const alexState = loadState(storage, 0, alex!.storage_key).state;
    expect(alexState.plan.days.map((d) => d.name)).toEqual(['Full body']);
    expect(alexState.settings.weight_unit).toBe('lb');
    expect(loadState(storage, 0, mine!.storage_key).state.settings.weight_unit).toBe('kg');
  });
});

describe('Requirement: Rename and delete profiles', () => {
  test('Scenario: Delete a profile', () => {
    const storage = new MemoryStorage();
    const list = unwrap(addProfile(loadProfiles(storage, id('first')).list, 'Alex', id('alex')));
    saveState(storage, unwrap(addDay(emptyState(), 'Push A')), list.profiles[0]!.storage_key);
    saveState(storage, unwrap(addDay(emptyState(), 'Full body')), list.profiles[1]!.storage_key);
    const result = unwrap(deleteProfile(list, 'alex', true));
    removeProfileData(storage, result.removed_key);
    saveProfiles(storage, result.list);
    expect(storage.getItem(list.profiles[1]!.storage_key)).toBeNull();
    expect(loadState(storage, 0, FIRST_PROFILE_KEY).state.plan.days[0]!.name).toBe('Push A');
  });
});

describe('Requirement: Unreadable profile list', () => {
  test('Scenario: Damaged profile list', () => {
    const storage = new MemoryStorage();
    saveState(storage, unwrap(addDay(emptyState(), 'Push A')));
    saveState(storage, unwrap(addDay(emptyState(), 'Full body')), `${FIRST_PROFILE_KEY}__alex`);
    storage.setItem(PROFILES_KEY, '{"schema_version":1,"profiles":[');
    const { status, list } = loadProfiles(storage, id('first'), 42);
    expect(status).toBe('corrupt');
    expect(loadState(storage, 0, list.profiles[0]!.storage_key).state.plan.days[0]!.name).toBe('Push A');
    expect(storage.getItem(`${FIRST_PROFILE_KEY}__alex`)).not.toBeNull();
    expect(storage.getItem('liftbook_profiles_corrupt_42')).toBe('{"schema_version":1,"profiles":[');
  });
});

describe('Backup file name per profile (design P6)', () => {
  test('label only with a profile name', async () => {
    const { backupFileName } = await import('../domain/backup');
    const now = new Date(2026, 10, 28, 12).getTime();
    expect(backupFileName(now)).toBe('liftbook-backup-2026-11-28.json');
    expect(backupFileName(now, 'Alex')).toBe('liftbook-backup-alex-2026-11-28.json');
    expect(backupFileName(now, 'Jörg M.')).toBe('liftbook-backup-jorg-m-2026-11-28.json');
    expect(backupFileName(now, '!!!')).toBe('liftbook-backup-2026-11-28.json');
  });
});
