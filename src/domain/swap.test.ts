import { describe, expect, test } from 'vitest';
import { exerciseProgress } from './progress';
import { activeSession, completeSet, finishSession, dismissSession, startSession } from './session';
import { swapCandidates, swapExercise } from './swap';
import { buildPlan, expectError, logWorkout, sequentialIds, t, unwrap } from './test-helpers';
import type { AppState } from './types';
import { updateExercise } from './plan';

const plan = () => {
  let state = buildPlan({
    'Push A': [{ name: 'Bench press', rest_s: 180, start_sets: 3 }, { name: 'Dips', start_sets: 3 }],
    'Push B': [{ name: 'Incline press', rest_s: 120, start_sets: 4 }, { name: 'dips', start_sets: 3 }],
  });
  const pushB = state.plan.days[1]!;
  state = unwrap(updateExercise(state, pushB.id, pushB.exercises[0]!.id, { target_reps_min: '8', target_reps_max: '12', start_weight_kg: '40' }));
  return state;
};
const ex = (state: AppState, name: string) => state.plan.days.flatMap((d) => d.exercises).find((e) => e.name === name)!;
const start = (state: AppState) => unwrap(startSession(state, state.plan.days[0]!.id, t('18:00'), sequentialIds('s')));
const workout = (state: AppState) => activeSession(state)!.exercises.map((e) => [e.name, e.sets.length, e.sets.map((s) => `${s.reps}x${s.weight_kg}`).join(' ')]);

describe('Requirement: Swap targets', () => {
  test("Scenario: Targets exclude the workout's exercises", () => {
    const state = start(plan());
    const { same_muscle, days } = swapCandidates(state, ex(state, 'Bench press').id);
    expect([...same_muscle, ...days.flatMap((d) => d.exercises)].map((e) => e.name)).toEqual(['Incline press']);
  });

  const mixed = () =>
    start(
      buildPlan({
        'Push A': [{ name: 'Barbell bench press' }, { name: 'Mein Spezialzug' }],
        'Pull A': [{ name: 'Face pull' }, { name: 'Unbekannte Übung' }],
        'Push B': [{ name: 'Dumbbell bench press' }],
      }),
    );
  const listed = (state: AppState, name: string) => {
    const { same_muscle, days } = swapCandidates(state, ex(state, name).id);
    return [same_muscle.map((e) => e.name), days.map((d) => [d.day_name, d.exercises.map((e) => e.name)])];
  };

  test('Scenario: Same muscle first (no duplicates, no empty days)', () => {
    expect(listed(mixed(), 'Barbell bench press')).toEqual([['Dumbbell bench press'], [['Pull A', ['Face pull', 'Unbekannte Übung']]]]);
  });

  test('Scenario: Unknown exercise', () => {
    expect(listed(mixed(), 'Mein Spezialzug')).toEqual([
      [],
      [['Pull A', ['Face pull', 'Unbekannte Übung']], ['Push B', ['Dumbbell bench press']]],
    ]);
  });
});

describe('Requirement: Swap for today', () => {
  test('Scenario: Swap to a plan exercise', () => {
    let state = plan();
    state = logWorkout(state, 'Push B', { 'Incline press': [[50, 8, '18:04']] }, t('18:00', '2026-11-20'), t('18:40', '2026-11-20'), '2026-11-20');
    state = start(state);
    const bench = ex(state, 'Bench press');
    state = unwrap(swapExercise(state, bench.id, { kind: 'planned', exercise_id: ex(state, 'Incline press').id }, 'today', sequentialIds('n')));
    const swapped = activeSession(state)!.exercises[0]!;
    expect([swapped.name, swapped.rest_s, swapped.exercise_id]).toEqual(['Incline press', 120, ex(state, 'Incline press').id]);
    expect(swapped.sets.map((s) => [s.reps, s.weight_kg])).toEqual([[8, 50], [8, 50], [8, 50]]);
    expect([swapped.target_reps_min, swapped.target_reps_max, swapped.target_sets]).toEqual([8, 12, 4]);
    expect(state.plan.days[0]!.exercises[0]!.name).toBe('Bench press');
  });

  test('never logged: start weight and minimum target reps', () => {
    let state = start(plan());
    state = unwrap(swapExercise(state, ex(state, 'Bench press').id, { kind: 'planned', exercise_id: ex(state, 'Incline press').id }, 'today'));
    expect(workout(state)[0]).toEqual(['Incline press', 3, '8x40 8x40 8x40']);
  });

  test('Scenario: Swap to a new exercise', () => {
    let state = start(plan());
    state = unwrap(swapExercise(state, ex(state, 'Bench press').id, { kind: 'new', name: ' Machine press ' }, 'today', sequentialIds('n')));
    const swapped = activeSession(state)!.exercises[0]!;
    expect([swapped.name, swapped.rest_s, swapped.sets.length, swapped.sets.every((s) => s.weight_kg === null)]).toEqual(['Machine press', 180, 3, true]);
    expect(state.plan.days[0]!.exercises.map((e) => e.name)).toEqual(['Bench press', 'Dips']);
  });

  test('Scenario: Empty new name', () => {
    const state = start(plan());
    expectError(swapExercise(state, ex(state, 'Bench press').id, { kind: 'new', name: '  ' }, 'today'), 'name_required');
  });

  test('no running workout; unknown or already present target', () => {
    const state = plan();
    expectError(swapExercise(state, ex(state, 'Bench press').id, { kind: 'new', name: 'X' }, 'today'), 'no_running_session');
    const running = start(state);
    expectError(swapExercise(running, 'nope', { kind: 'new', name: 'X' }, 'today'), 'not_found');
    expectError(swapExercise(running, ex(running, 'Bench press').id, { kind: 'planned', exercise_id: ex(running, 'Dips').id }, 'today'), 'not_found');
  });
});

describe('Requirement: Completed sets stay', () => {
  test('Scenario: Machine taken mid-exercise', () => {
    let state = start(plan());
    const bench = activeSession(state)!.exercises[0]!;
    state = unwrap(completeSet(state, bench.exercise_id, bench.sets[0]!.id, t('18:03')));
    state = unwrap(swapExercise(state, bench.exercise_id, { kind: 'planned', exercise_id: ex(state, 'Incline press').id }, 'today'));
    expect(workout(state).map(([name, count]) => [name, count])).toEqual([['Bench press', 1], ['Incline press', 2], ['Dips', 3]]);
    expect(activeSession(state)!.exercises[0]!.sets[0]!.completed_at).not.toBeNull();
  });

  test('no open set left: the replacement gets one set', () => {
    let state = start(plan());
    const bench = () => activeSession(state)!.exercises[0]!;
    for (const set of bench().sets) state = unwrap(completeSet(state, bench().exercise_id, set.id, t('18:03')));
    state = unwrap(swapExercise(state, bench().exercise_id, { kind: 'new', name: 'Cable fly' }, 'today'));
    expect(workout(state).map(([name, count]) => [name, count]).slice(0, 2)).toEqual([['Bench press', 3], ['Cable fly', 1]]);
  });
});

describe('Requirement: Swap in the plan too', () => {
  test('Scenario: Also in plan', () => {
    let state = plan();
    state = logWorkout(state, 'Push A', { 'Bench press': [[80, 8, '18:04']] }, t('18:00', '2026-11-20'), t('18:40', '2026-11-20'), '2026-11-20');
    const benchId = ex(state, 'Bench press').id;
    state = start(state);
    state = unwrap(swapExercise(state, benchId, { kind: 'new', name: 'Machine press' }, 'plan', sequentialIds('n')));
    const day = state.plan.days[0]!;
    expect(day.exercises.map((e) => e.name)).toEqual(['Machine press', 'Dips']);
    expect([day.exercises[0]!.rest_s, day.exercises[0]!.start_sets]).toEqual([180, 3]);
    expect(activeSession(state)!.exercises[0]!.exercise_id).toBe(day.exercises[0]!.id);
    expect(exerciseProgress(state, benchId).map((p) => p.heaviest_kg)).toEqual([80]);
    // Finishing logs the new exercise under its new plan id.
    const swapped = activeSession(state)!.exercises[0]!;
    state = unwrap(completeSet(state, swapped.exercise_id, swapped.sets[0]!.id, t('18:05')));
    state = dismissSession(unwrap(finishSession(state, t('18:30'))));
    expect(exerciseProgress(state, day.exercises[0]!.id)).toHaveLength(1);
  });

  test('also in plan with a plan exercise copies its settings', () => {
    let state = start(plan());
    state = unwrap(swapExercise(state, ex(state, 'Bench press').id, { kind: 'planned', exercise_id: ex(state, 'Incline press').id }, 'plan', sequentialIds('n')));
    const first = state.plan.days[0]!.exercises[0]!;
    expect([first.name, first.rest_s, first.start_sets, first.start_weight_kg, first.target_reps_min]).toEqual(['Incline press', 120, 4, 40, 8]);
    expect(first.id).not.toBe(ex(plan(), 'Incline press').id);
    expect(state.plan.days[1]!.exercises[0]!.name).toBe('Incline press'); // Push B unchanged
  });

  test("Scenario: Exercise not in the day's plan", () => {
    let state = start(plan());
    state = unwrap(swapExercise(state, ex(state, 'Bench press').id, { kind: 'new', name: 'Machine press' }, 'today', sequentialIds('n')));
    const added = activeSession(state)!.exercises[0]!.exercise_id;
    expectError(swapExercise(state, added, { kind: 'new', name: 'Cable press' }, 'plan'), 'not_in_plan');
  });
});
