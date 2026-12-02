import { describe, expect, test } from 'vitest';
import {
  addExerciseToPastWorkout,
  addExerciseToWorkout,
  exerciseCandidates,
  removeExerciseFromWorkout,
} from './add-exercise';
import { completePastSet, finishedSessions, removePastSet, saveSessionEdit, updatePastSet } from './history';
import { updateExercise } from './plan';
import { exerciseProgress, workoutVolumes } from './progress';
import { activeSession, completeSet, finishSession, replaceSession, startSession } from './session';
import { buildPlan, expectError, logWorkout, sequentialIds, t, unwrap } from './test-helpers';
import { type AppState, DEFAULT_REST_S, type SessionExercise } from './types';

const plan = () =>
  buildPlan({
    'Pull A': [{ name: 'Lat pulldown', rest_s: 150, start_sets: 3 }, { name: 'Reverse flys', rest_s: 75, start_sets: 3 }],
    'Pull B': [{ name: 'Seated row', rest_s: 150, start_sets: 3 }, { name: 'Hammer curls', rest_s: 75, start_sets: 3 }],
  });
const ex = (state: AppState, name: string, day?: string) =>
  state.plan.days.filter((d) => !day || d.name === day).flatMap((d) => d.exercises).find((e) => e.name === name)!;
const startPullA = (state: AppState) => unwrap(startSession(state, state.plan.days[0]!.id, t('18:00'), sequentialIds('s')));
const names = (state: AppState) => activeSession(state)!.exercises.map((e) => e.name);
const last = (state: AppState) => activeSession(state)!.exercises.at(-1)!;
const sets = (e: { sets: Array<{ reps: number | null; weight_kg: number | null; completed_at: string | null }> }) =>
  e.sets.map((s) => [s.reps, s.weight_kg, s.completed_at]);
const hammerLogged = (state: AppState) =>
  logWorkout(state, 'Pull B', { 'Hammer curls': [[14, 10, '18:10'], [14, 10, '18:12'], [14, 10, '18:14']] }, t('18:00', '2026-11-25'), t('18:40', '2026-11-25'), '2026-11-25');

describe('Requirement: Add an exercise during a workout', () => {
  test('candidates: all days in plan order, without the workout exercises', () => {
    const state = startPullA(plan());
    expect(exerciseCandidates(state, activeSession(state)).map((d) => [d.day_name, d.exercises.map((e) => e.name)])).toEqual([
      ['Pull B', ['Seated row', 'Hammer curls']],
    ]);
  });

  test('Scenario: Add a plan exercise for today', () => {
    let state = startPullA(hammerLogged(plan()));
    const before = state.plan;
    state = unwrap(addExerciseToWorkout(state, { kind: 'planned', exercise_id: ex(state, 'Hammer curls').id }, 'today', sequentialIds('n')));
    expect(names(state)).toEqual(['Lat pulldown', 'Reverse flys', 'Hammer curls']);
    expect([last(state).exercise_id, last(state).rest_s]).toEqual([ex(state, 'Hammer curls').id, 75]);
    expect(sets(last(state))).toEqual([[10, 14, null], [10, 14, null], [10, 14, null]]);
    expect(state.plan).toBe(before);
  });

  test('Scenario: Add a new exercise also to the plan', () => {
    let state = startPullA(plan());
    state = unwrap(addExerciseToWorkout(state, { kind: 'new', name: ' Cable curls ' }, 'plan', sequentialIds('n')));
    expect(names(state).at(-1)).toBe('Cable curls');
    const planned = ex(state, 'Cable curls', 'Pull A');
    expect(state.plan.days[0]!.exercises.map((e) => e.name)).toEqual(['Lat pulldown', 'Reverse flys', 'Cable curls']);
    expect(last(state).exercise_id).toBe(planned.id);
    expect(sets(last(state))).toEqual([[null, null, null]]);
  });

  test('also in plan: a plan exercise of another day becomes a copy with a fresh id, prefilled from the original', () => {
    let state = startPullA(hammerLogged(plan()));
    const original = ex(state, 'Hammer curls', 'Pull B');
    state = unwrap(addExerciseToWorkout(state, { kind: 'planned', exercise_id: original.id }, 'plan', sequentialIds('n')));
    const copy = ex(state, 'Hammer curls', 'Pull A');
    expect(copy.id).not.toBe(original.id);
    expect(last(state).exercise_id).toBe(copy.id);
    expect(sets(last(state))).toEqual([[10, 14, null], [10, 14, null], [10, 14, null]]);
  });

  test('also in plan: an exercise already in the training day is not added to the plan again', () => {
    let state = startPullA(plan());
    const flys = ex(state, 'Reverse flys');
    state = unwrap(removeExerciseFromWorkout(state, flys.id));
    state = unwrap(addExerciseToWorkout(state, { kind: 'planned', exercise_id: flys.id }, 'plan', sequentialIds('n')));
    expect(state.plan.days[0]!.exercises.map((e) => e.name)).toEqual(['Lat pulldown', 'Reverse flys']);
    expect(last(state).exercise_id).toBe(flys.id);
  });

  test('without a running workout nothing is added', () => {
    expectError(addExerciseToWorkout(plan(), { kind: 'new', name: 'Curls' }, 'today'), 'no_running_session');
  });
});

describe('Requirement: Name of an added exercise', () => {
  test('Scenario: Typed name matches a plan exercise', () => {
    let state = startPullA(hammerLogged(plan()));
    state = unwrap(addExerciseToWorkout(state, { kind: 'new', name: 'hammer curls' }, 'today', sequentialIds('n')));
    expect([last(state).name, last(state).exercise_id, last(state).rest_s]).toEqual(['Hammer curls', ex(state, 'Hammer curls').id, 75]);
    expect(sets(last(state))).toEqual([[10, 14, null], [10, 14, null], [10, 14, null]]);
  });

  test('Scenario: Name already in the workout', () => {
    const state = startPullA(plan());
    expectError(addExerciseToWorkout(state, { kind: 'new', name: 'Reverse Flys' }, 'today'), 'name_taken');
    expectError(addExerciseToWorkout(state, { kind: 'planned', exercise_id: ex(state, 'Reverse flys').id }, 'today'), 'name_taken');
  });

  test('Scenario: Empty name', () => {
    expectError(addExerciseToWorkout(startPullA(plan()), { kind: 'new', name: '   ' }, 'today'), 'name_required');
  });
});

describe('Requirement: Sets of an added exercise', () => {
  test('Scenario: Never logged plan exercise', () => {
    let state = plan();
    const hammer = ex(state, 'Hammer curls');
    state = unwrap(updateExercise(state, state.plan.days[1]!.id, hammer.id, { start_weight_kg: '12', target_reps_min: '10', target_reps_max: '12' }));
    state = unwrap(addExerciseToWorkout(startPullA(state), { kind: 'planned', exercise_id: hammer.id }, 'today', sequentialIds('n')));
    expect(sets(last(state))).toEqual([[10, 12, null], [10, 12, null], [10, 12, null]]);
    expect([last(state).target_reps_min, last(state).target_reps_max, last(state).target_sets]).toEqual([10, 12, 3]);
  });

  test('Scenario: New exercise', () => {
    const state = unwrap(addExerciseToWorkout(startPullA(plan()), { kind: 'new', name: 'Cable curls' }, 'today', sequentialIds('n')));
    expect([last(state).rest_s, last(state).target_sets]).toEqual([DEFAULT_REST_S, null]);
    expect(sets(last(state))).toEqual([[null, null, null]]);
  });
});

describe('Requirement: Remove an exercise from a running workout', () => {
  test('Scenario: Remove an exercise without completed sets', () => {
    let state = startPullA(plan());
    const before = state.plan;
    state = unwrap(removeExerciseFromWorkout(state, ex(state, 'Reverse flys').id));
    expect(names(state)).toEqual(['Lat pulldown']);
    expect(state.plan).toBe(before);
  });

  test('Scenario: Remove an exercise with completed sets: it no longer counts toward volume or its chart', () => {
    let state = startPullA(plan());
    const [lat, flys] = activeSession(state)!.exercises as [SessionExercise, SessionExercise];
    state = unwrap(completeSet(state, lat.exercise_id, lat.sets[0]!.id, t('18:02')));
    state = unwrap(completeSet(state, flys.exercise_id, flys.sets[0]!.id, t('18:05')));
    state = unwrap(removeExerciseFromWorkout(state, flys.exercise_id));
    state = unwrap(finishSession(state, t('18:30')));
    expect(exerciseProgress(state, flys.exercise_id)).toEqual([]);
    expect(finishedSessions(state)[0]!.exercises.map((e) => e.name)).toEqual(['Lat pulldown']);
  });

  test('Scenario: Remove the last exercise', () => {
    let state = startPullA(plan());
    for (const e of activeSession(state)!.exercises) state = unwrap(removeExerciseFromWorkout(state, e.exercise_id));
    expect(activeSession(state)!.ended_at).toBeNull();
    expect(names(state)).toEqual([]);
    state = unwrap(addExerciseToWorkout(state, { kind: 'new', name: 'Curls' }, 'today'));
    expect(names(state)).toEqual(['Curls']);
  });

  test('unknown exercise or no running workout', () => {
    expectError(removeExerciseFromWorkout(startPullA(plan()), 'nope'), 'not_found');
    expectError(removeExerciseFromWorkout(plan(), 'ex-1'), 'no_running_session');
  });
});

describe('Requirement: Add an exercise to a past workout', () => {
  const pastPullA = () =>
    logWorkout(plan(), 'Pull A', { 'Reverse flys': [[20, 12, '18:10'], [20, 12, '18:13']] }, t('18:00', '2026-11-27'), t('18:40', '2026-11-27'), '2026-11-27');

  test('Scenario: Log a forgotten exercise', () => {
    let state = pastPullA();
    const session = finishedSessions(state)[0]!;
    const hammer = ex(state, 'Hammer curls');
    const volumeBefore = workoutVolumes(state)[0]!.volume_kg;
    // Edited as a draft, stored on save (as in History edit mode).
    let draft = unwrap(addExerciseToPastWorkout(state, session.id, { kind: 'planned', exercise_id: hammer.id }, sequentialIds('n')));
    const added = () => draft.sessions.find((s) => s.id === session.id)!.exercises.at(-1)!;
    expect([added().exercise_id, added().sets.length]).toEqual([hammer.id, 3]);
    draft = unwrap(removePastSet(draft, session.id, hammer.id, added().sets[2]!.id));
    for (const set of added().sets) {
      draft = unwrap(updatePastSet(draft, session.id, hammer.id, set.id, { weight_kg: 14, reps: 10 }));
      draft = unwrap(completePastSet(draft, session.id, hammer.id, set.id));
    }
    state = unwrap(saveSessionEdit(state, draft.sessions.find((s) => s.id === session.id)!));
    expect(finishedSessions(state)[0]!.exercises.map((e) => e.name)).toEqual(['Lat pulldown', 'Reverse flys', 'Hammer curls']);
    expect(workoutVolumes(state)[0]!.volume_kg).toBe(volumeBefore + 280);
    expect(exerciseProgress(state, hammer.id).map((p) => [p.session_id, p.volume_kg])).toEqual([[session.id, 280]]);
  });

  test('Scenario: Cancel drops the added exercise (the draft is never saved)', () => {
    const state = pastPullA();
    const session = finishedSessions(state)[0]!;
    unwrap(addExerciseToPastWorkout(replaceSession(state, session), session.id, { kind: 'new', name: 'Hammer curls' }));
    expect(finishedSessions(state)[0]!.exercises.map((e) => e.name)).toEqual(['Lat pulldown', 'Reverse flys']);
  });

  test('Scenario: Name already in the workout', () => {
    const state = pastPullA();
    expectError(addExerciseToPastWorkout(state, finishedSessions(state)[0]!.id, { kind: 'new', name: 'reverse flys' }), 'name_taken');
  });

  test('only finished workouts', () => {
    const state = startPullA(plan());
    expectError(addExerciseToPastWorkout(state, activeSession(state)!.id, { kind: 'new', name: 'Curls' }), 'not_found');
  });
});
