import { describe, expect, test } from 'vitest';
import { workoutSummaryText } from './export';
import { activeSession, completeSet, dismissSession, finishSession, startSession, updateSet } from './session';
import { swapExercise } from './swap';
import { buildPlan, t, unwrap } from './test-helpers';
import { createBackup, restoreBackup } from './backup';
import { type AppState, emptyState } from './types';
import { exerciseUnit, formatVolume, formatWeight, fromKg, setExerciseUnit, setWeightUnit, weightInput } from './units';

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

describe('Requirement: Quick unit switch in a workout', () => {
  const running = () => {
    let state = buildPlan({ 'Push A': [{ name: 'Bench press', start_sets: 1 }, { name: 'Dips', start_sets: 1 }] });
    state = unwrap(startSession(state, state.plan.days[0]!.id, t('18:00')));
    const bench = activeSession(state)!.exercises[0]!;
    state = unwrap(updateSet(state, bench.exercise_id, bench.sets[0]!.id, { weight_kg: '80', reps: '8' }));
    return { state, benchId: bench.exercise_id };
  };
  const unitOf = (state: AppState, index: number) => exerciseUnit(activeSession(state)!.exercises[index]!.weight_unit, state.settings);

  test('Scenario: Tap the unit', () => {
    const { state: before, benchId } = running();
    const state = unwrap(setExerciseUnit(before, benchId, 'lb'));
    const bench = activeSession(state)!.exercises[0]!;
    expect(formatWeight(bench.sets[0]!.weight_kg, unitOf(state, 0))).toBe('176.37');
    expect(bench.sets[0]!.weight_kg).toBe(80);
    expect(unitOf(state, 1)).toBe('kg');
  });

  test('Scenario: Remembered next time', () => {
    let { state, benchId } = running();
    state = unwrap(setExerciseUnit(state, benchId, 'lb'));
    expect(state.plan.days[0]!.exercises[0]!.weight_unit).toBe('lb');
    state = dismissSession(unwrap(finishSession(state, t('18:30'))));
    state = unwrap(startSession(state, state.plan.days[0]!.id, t('19:00', '2026-11-30')));
    expect(unitOf(state, 0)).toBe('lb');
  });

  test('Scenario: Back to the default', () => {
    let { state, benchId } = running();
    state = unwrap(setExerciseUnit(state, benchId, 'lb'));
    state = unwrap(setExerciseUnit(state, benchId, 'kg'));
    expect(activeSession(state)!.exercises[0]!.weight_unit).toBeNull();
    expect(state.plan.days[0]!.exercises[0]!.weight_unit).toBeNull();
    // Follows the app unit from then on.
    expect(unitOf(setWeightUnit(state, 'lb'), 0)).toBe('lb');
  });

  test('Scenario: Exercise not in the plan', () => {
    let { state, benchId } = running();
    state = unwrap(swapExercise(state, benchId, { kind: 'new', name: 'Cable row' }, 'today'));
    const cable = activeSession(state)!.exercises[0]!;
    const planBefore = state.plan;
    state = unwrap(setExerciseUnit(state, cable.exercise_id, 'lb'));
    expect(unitOf(state, 0)).toBe('lb');
    expect(state.plan).toEqual(planBefore);
  });

  test('no running workout or unknown exercise', () => {
    const { state, benchId } = running();
    expect(setExerciseUnit(dismissSession(unwrap(finishSession(state, t('18:30')))), benchId, 'lb')).toEqual({ ok: false, error: 'no_running_session' });
    expect(setExerciseUnit(state, 'nope', 'lb')).toEqual({ ok: false, error: 'not_found' });
  });
});

describe('Requirement: Unit per exercise', () => {
  test('Scenario: Exercise in pounds, app in kilograms', () => {
    let state = buildPlan({ 'Pull A': [{ name: 'Cable row', start_sets: 1 }, { name: 'Bench press', start_sets: 1 }] });
    state = unwrap(startSession(state, state.plan.days[0]!.id, t('18:00')));
    const [cable, bench] = activeSession(state)!.exercises;
    state = unwrap(setExerciseUnit(state, cable!.exercise_id, 'lb'));
    state = unwrap(updateSet(state, cable!.exercise_id, cable!.sets[0]!.id, { weight_kg: weightInput('100', 'lb'), reps: '10' }));
    state = unwrap(completeSet(state, cable!.exercise_id, cable!.sets[0]!.id, t('18:03')));
    state = unwrap(updateSet(state, bench!.exercise_id, bench!.sets[0]!.id, { weight_kg: '80', reps: '5' }));
    state = unwrap(completeSet(state, bench!.exercise_id, bench!.sets[0]!.id, t('18:06')));
    state = unwrap(finishSession(state, t('18:30')));
    const text = workoutSummaryText(activeSession(state)!, state.settings.weight_unit, {
      date: () => 'D', time: () => 'T', duration: () => '30 min', sets: (n) => `${n} sets`,
      weight: (kg, unit) => formatWeight(kg, unit), volume: (kg, unit) => formatVolume(kg, unit), skipped: (names) => `Skipped: ${names}`,
    });
    expect(text.split('\n')).toEqual(['Pull A · D', 'T–T · 30 min · 2 sets · 854 kg', '', 'Cable row', '10 × 100 lb', '', 'Bench press', '5 × 80 kg']);
  });

  test('migration: older documents get no per-exercise unit', () => {
    const backup = createBackup(buildPlan({ 'Push A': [{ name: 'Bench press' }] }), t('20:00')) as unknown as Record<string, any>;
    backup.schema_version = 5;
    backup.data.schema_version = 5;
    delete backup.data.plan.days[0].exercises[0].weight_unit;
    const restored = unwrap(restoreBackup(emptyState(), JSON.stringify(backup), true));
    expect(restored.plan.days[0]!.exercises[0]!.weight_unit).toBeNull();
  });
});
