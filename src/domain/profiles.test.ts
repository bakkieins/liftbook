import { describe, expect, test } from 'vitest';
import {
  addProfile,
  defaultProfiles,
  deleteProfile,
  FIRST_PROFILE_KEY,
  isProfileList,
  type ProfileList,
  renameProfile,
  setProfileTheme,
  switchProfile,
} from './profiles';
import { unwrap } from './test-helpers';

const ids = () => {
  let n = 0;
  return () => `p${++n}`;
};

const withAlex = (): ProfileList => unwrap(addProfile(defaultProfiles(ids()), 'Alex', () => 'alex'));

describe('Requirement: Profiles', () => {
  test('default list: one profile on the existing storage key', () => {
    const list = defaultProfiles(ids());
    expect(list.profiles).toEqual([{ id: 'p1', name: 'Profile 1', theme: 'orange', storage_key: FIRST_PROFILE_KEY }]);
    expect(list.active_profile_id).toBe('p1');
    expect(isProfileList(list)).toBe(true);
  });

  test('Scenario: Add a profile', () => {
    const list = withAlex();
    expect(list.profiles.map((p) => p.name)).toEqual(['Profile 1', 'Alex']);
    expect(list.profiles[1]!.storage_key).toBe(`${FIRST_PROFILE_KEY}__alex`);
    expect(list.active_profile_id).toBe('p1');
  });

  test('Scenario: Duplicate name', () => {
    expect(addProfile(withAlex(), ' alex ', () => 'x')).toEqual({ ok: false, error: 'name_taken' });
    expect(addProfile(withAlex(), '  ', () => 'x')).toEqual({ ok: false, error: 'name_required' });
  });
});

describe('Requirement: Profile theme', () => {
  test('Scenario: New profile color', () => {
    let list = withAlex();
    expect(list.profiles[1]!.theme).toBe('blue');
    list = unwrap(setProfileTheme(list, 'p1', 'pink'));
    list = unwrap(addProfile(list, 'Sam', () => 'sam'));
    expect(list.profiles[2]!.theme).toBe('orange');
  });

  test('all colors used: the first color is reused', () => {
    let list = defaultProfiles(ids());
    for (const name of ['B', 'C', 'D', 'E', 'F']) list = unwrap(addProfile(list, name, () => name));
    expect(list.profiles.map((p) => p.theme)).toEqual(['orange', 'blue', 'pink', 'violet', 'cyan', 'orange']);
  });
});

describe('Requirement: Switching profiles', () => {
  test('Scenario: Switch on the start screen', () => {
    const list = unwrap(switchProfile(withAlex(), 'alex', false));
    expect(list.active_profile_id).toBe('alex');
  });

  test('Scenario: Switch during a workout', () => {
    expect(switchProfile(withAlex(), 'alex', true)).toEqual({ ok: false, error: 'switch_blocked' });
    // Tapping the active profile is not a switch.
    expect(switchProfile(withAlex(), 'p1', true).ok).toBe(true);
    expect(switchProfile(withAlex(), 'nobody', false)).toEqual({ ok: false, error: 'not_found' });
  });
});

describe('Requirement: Rename and delete profiles', () => {
  test('rename follows the name rules', () => {
    const list = withAlex();
    expect(unwrap(renameProfile(list, 'p1', ' Jo ')).profiles[0]!.name).toBe('Jo');
    expect(renameProfile(list, 'p1', 'ALEX')).toEqual({ ok: false, error: 'name_taken' });
    expect(unwrap(renameProfile(list, 'alex', 'ALEX')).profiles[1]!.name).toBe('ALEX');
  });

  test('Scenario: Delete a profile', () => {
    const list = withAlex();
    expect(deleteProfile(list, 'alex', false)).toEqual({ ok: false, error: 'confirm_required' });
    const result = unwrap(deleteProfile(list, 'alex', true));
    expect(result.list.profiles.map((p) => p.name)).toEqual(['Profile 1']);
    expect(result.removed_key).toBe(`${FIRST_PROFILE_KEY}__alex`);
  });

  test('Scenario: Active profile', () => {
    expect(deleteProfile(withAlex(), 'p1', true)).toEqual({ ok: false, error: 'profile_active' });
  });
});

describe('Requirement: Unreadable profile list', () => {
  test('invalid lists are recognized', () => {
    const list = withAlex();
    expect(isProfileList({ ...list, active_profile_id: 'gone' })).toBe(false);
    expect(isProfileList({ ...list, profiles: [] })).toBe(false);
    expect(isProfileList({ ...list, profiles: [{ ...list.profiles[0]!, theme: 'green' }] })).toBe(false);
    expect(isProfileList({ ...list, profiles: [{ ...list.profiles[0]!, storage_key: 'other_app' }] })).toBe(false);
    expect(isProfileList(null)).toBe(false);
  });
});
