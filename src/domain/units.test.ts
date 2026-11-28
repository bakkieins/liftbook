import { describe, expect, test } from 'vitest';
import { activeSession, completeSet, startSession, updateSet } from './session';
import { buildPlan, t, unwrap } from './test-helpers';
import { createBackup, restoreBackup } from './backup';
import { emptyState } from './types';
import { formatVolume, formatWeight, fromKg, setWeightUnit, weightInput } from './units';

describe('Requirement: Weights shown in the chosen unit', () => {
  test('Scenario: Set row in pounds', () => {
    expect(formatWeight(100, 'lb')).toBe('220.46');
    expect(formatWeight(100, 'kg')).toBe('100');
    expect(formatWeight(77.5, 'kg')).toBe('77.5');
    expect(formatWeight(null, 'lb')).toBe('');
  });

  test('Scenario: Volume in pounds', () => {
    expect(formatVolume(1000, 'lb')).toBe('2,205 lb');
    expect(formatVolume(9289.4, 'kg')).toBe('9,289 kg');
  });
});

describe('Requirement: Weights entered in the chosen unit', () => {
  const setup = () => {
    let state = buildPlan({ 'Push A': [{ name: 'Bench press', start_sets: 1 }] });
    state = unwrap(startSession(state, state.plan.days[0]!.id, t('18:00')));
    const ex = activeSession(state)!.exercises[0]!;
    return { state, exId: ex.exercise_id, setId: ex.sets[0]!.id };
  };

  test('Scenario: Entering pounds', () => {
    const { state, exId, setId } = setup();
    const next = unwrap(updateSet(state, exId, setId, { weight_kg: weightInput('135', 'lb') }));
    const kg = activeSession(next)!.exercises[0]!.sets[0]!.weight_kg!;
    expect(formatWeight(kg, 'kg')).toBe('61.235');
    expect(Math.round(kg * 100) / 100).toBe(61.23);
    expect(formatWeight(kg, 'lb')).toBe('135');
  });

  test('Scenario: Invalid entry in pounds', () => {
    const { state, exId, setId } = setup();
    const result = updateSet(state, exId, setId, { weight_kg: weightInput('abc', 'lb') });
    expect(result).toEqual({ ok: false, error: 'invalid_weight' });
  });

  test('comma decimals and empty input in pounds', () => {
    expect(weightInput('2,5', 'lb')).toBeCloseTo(1.13398, 5);
    expect(weightInput('', 'lb')).toBeNull();
    expect(weightInput('80,5', 'kg')).toBe('80,5');
  });
});

describe('Requirement: Switching the unit keeps data', () => {
  test('Scenario: Round trip', () => {
    const kg = weightInput('135', 'lb') as number;
    expect(formatWeight(kg, 'kg')).toBe('61.235');
    expect(formatWeight(kg, 'lb')).toBe('135');
    for (const lb of [2.5, 45, 102.5, 225, 315, 1.25]) {
      expect(formatWeight(weightInput(String(lb), 'lb') as number, 'lb')).toBe(String(lb));
    }
    expect(fromKg(0, 'lb')).toBe(0);
  });

  test('Scenario: Switch during a workout', () => {
    let state = buildPlan({ 'Push A': [{ name: 'Bench press', start_sets: 1 }] });
    state = unwrap(startSession(state, state.plan.days[0]!.id, t('18:00')));
    const ex = activeSession(state)!.exercises[0]!;
    state = unwrap(updateSet(state, ex.exercise_id, ex.sets[0]!.id, { weight_kg: '80', reps: '8' }));
    state = unwrap(completeSet(state, ex.exercise_id, ex.sets[0]!.id, t('18:03')));
    const stored = activeSession(state)!.exercises[0]!.sets[0]!.weight_kg;
    // Display only depends on the unit; the stored value is untouched.
    expect(formatWeight(stored, 'lb')).toBe('176.37');
    expect(activeSession(state)!.exercises[0]!.sets[0]!.weight_kg).toBe(80);
  });
});

describe('Requirement: Weight unit setting', () => {
  test('Scenario: Default unit', () => {
    expect(emptyState().settings.weight_unit).toBe('kg');
  });

  test('Scenario: Switch to pounds', () => {
    const state = setWeightUnit(buildPlan({ 'Push A': [{ name: 'Bench press' }] }), 'lb');
    expect(state.settings.weight_unit).toBe('lb');
    // Saved with the data: it survives a backup round trip.
    const restored = unwrap(restoreBackup(emptyState(), JSON.stringify(createBackup(state, t('20:00'))), true));
    expect(restored.settings.weight_unit).toBe('lb');
  });

  test('Scenario: Backup from before the setting existed', () => {
    const restored = unwrap(restoreBackup(emptyState(), sampleBackupV3(), true));
    expect(restored.settings.weight_unit).toBe('kg');
  });

  test('an unknown unit is rejected', () => {
    const backup = createBackup(emptyState(), t('20:00'));
    (backup.data.settings as { weight_unit: string }).weight_unit = 'stone';
    expect(restoreBackup(emptyState(), JSON.stringify(backup), true)).toEqual({ ok: false, error: 'invalid_backup' });
  });
});

function sampleBackupV3(): string {
  const backup = createBackup(buildPlan({ 'Push A': [{ name: 'Bench press' }] }), t('20:00')) as unknown as Record<string, any>;
  backup.schema_version = 3;
  backup.data.schema_version = 3;
  delete backup.data.settings;
  return JSON.stringify(backup);
}
