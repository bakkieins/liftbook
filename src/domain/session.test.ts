import { describe, expect, test } from 'vitest';
import { addDay, addExercise, deleteDay, deleteExercise, updateExercise } from './plan';
import {
  activeSession,
  addSet,
  applyAutoEnd,
  completeSet,
  currentSet,
  dismissSession,
  elapsedMs,
  finishSession,
  removeSet,
  reorderExercises,
  startSession,
  suggestedDayId,
  summarize,
  switchDay,
  uncompleteSet,
  updateSet,
} from './session';
import { expectError, sequentialIds, t, unwrap } from './test-helpers';
import { type AppState, emptyState, iso, type Session } from './types';

const SPLIT = ['Push A', 'Pull A', 'Legs A', 'Push B', 'Pull B', 'Legs B'];

type PlanInput = { name: string; rest_s?: number; start_sets?: number; target_reps_min?: string; target_reps_max?: string; start_weight_kg?: number };

function plan(days: Record<string, PlanInput[]>): AppState {
  const dayId = sequentialIds('day');
  const exId = sequentialIds('ex');
  let state = emptyState();
  for (const [name, exercises] of Object.entries(days)) {
    state = unwrap(addDay(state, name, dayId));
    const id = state.plan.days[state.plan.days.length - 1]!.id;
    for (const { target_reps_min, target_reps_max, ...e } of exercises) {
      state = unwrap(addExercise(state, id, e, exId));
      const exerciseId = state.plan.days.at(-1)!.exercises.at(-1)!.id;
      if (target_reps_min !== undefined) state = unwrap(updateExercise(state, id, exerciseId, { target_reps_min }));
      if (target_reps_max !== undefined) state = unwrap(updateExercise(state, id, exerciseId, { target_reps_max }));
    }
  }
  return state;
}

const dayIdByName = (state: AppState, name: string): string => state.plan.days.find((d) => d.name === name)!.id;
const active = (state: AppState): Session => activeSession(state)!;
const exercise = (state: AppState, name: string) => active(state).exercises.find((e) => e.name === name)!;

/** Start a day, log sets as [weight, reps], complete them all and finish at `end`. */
function logSession(state: AppState, day: string, sets: Record<string, Array<[number | null, number]>>, start: number, end: number) {
  let s = unwrap(startSession(state, dayIdByName(state, day), start));
  for (const [name, rows] of Object.entries(sets)) {
    const ex = exercise(s, name);
    while (exercise(s, name).sets.length < rows.length) s = unwrap(addSet(s, ex.exercise_id, start));
    while (exercise(s, name).sets.length > rows.length) {
      s = unwrap(removeSet(s, ex.exercise_id, exercise(s, name).sets.at(-1)!.id));
    }
    exercise(s, name).sets.forEach((set, i) => {
      const [weight, reps] = rows[i]!;
      s = unwrap(updateSet(s, ex.exercise_id, set.id, { weight_kg: weight, reps }));
      s = unwrap(completeSet(s, ex.exercise_id, set.id, start + (i + 1) * 60_000));
    });
  }
  return dismissSession(unwrap(finishSession(s, end)));
}

function split(): AppState {
  return plan(Object.fromEntries(SPLIT.map((d) => [d, [{ name: 'Bench press' }]])));
}

describe('Requirement: Suggested training day', () => {
  test('Scenario: Next day in rotation', () => {
    const state = logSession(split(), 'Legs A', { 'Bench press': [[50, 5]] }, t('10:00'), t('11:00'));
    expect(suggestedDayId(state)).toBe(dayIdByName(state, 'Push B'));
  });

  test('Scenario: Wrap around', () => {
    const state = logSession(split(), 'Legs B', { 'Bench press': [[50, 5]] }, t('10:00'), t('11:00'));
    expect(suggestedDayId(state)).toBe(dayIdByName(state, 'Push A'));
  });

  test('Scenario: First use', () => {
    const state = split();
    expect(suggestedDayId(state)).toBe(dayIdByName(state, 'Push A'));
  });

  test('Scenario: Deleted day', () => {
    let state = logSession(split(), 'Pull A', { 'Bench press': [[50, 5]] }, t('10:00'), t('11:00'));
    state = unwrap(deleteDay(state, dayIdByName(state, 'Pull A')));
    expect(suggestedDayId(state)).toBe(dayIdByName(state, 'Push A'));
  });
});

describe('Requirement: Choose a different day', () => {
  test('Scenario: Switch before logging', () => {
    let state = split();
    state = unwrap(startSession(state, dayIdByName(state, 'Push B'), t('10:00')));
    state = unwrap(switchDay(state, dayIdByName(state, 'Pull B'), false));
    expect(active(state).day_name).toBe('Pull B');
  });

  test('Scenario: Switch after logging needs confirmation', () => {
    let state = split();
    state = unwrap(startSession(state, dayIdByName(state, 'Push B'), t('10:00')));
    const ex = active(state).exercises[0]!;
    state = unwrap(completeSet(state, ex.exercise_id, ex.sets[0]!.id, t('10:05')));
    const before = active(state);
    expectError(switchDay(state, dayIdByName(state, 'Pull B'), false), 'confirm_required');
    expect(active(state)).toEqual(before);
    const switched = unwrap(switchDay(state, dayIdByName(state, 'Pull B'), true));
    expect(active(switched).day_name).toBe('Pull B');
    expect(active(switched).exercises[0]!.sets.every((s) => s.completed_at === null)).toBe(true);
  });
});

describe('Requirement: Pre-filled sets from the last session', () => {
  test('Scenario: Values from last session', () => {
    let state = plan({ 'Push A': [{ name: 'Bench press' }] });
    state = logSession(state, 'Push A', { 'Bench press': [[80, 8], [80, 8], [77.5, 7]] }, t('10:00'), t('11:00'));
    state = unwrap(startSession(state, dayIdByName(state, 'Push A'), t('12:00')));
    const sets = exercise(state, 'Bench press').sets;
    expect(sets.map((s) => [s.weight_kg, s.reps, s.completed_at])).toEqual([
      [80, 8, null],
      [80, 8, null],
      [77.5, 7, null],
    ]);
  });

  test('Scenario: No history', () => {
    let state = plan({ 'Push A': [{ name: 'Dips', start_sets: 4 }] });
    state = unwrap(startSession(state, dayIdByName(state, 'Push A'), t('10:00')));
    const sets = exercise(state, 'Dips').sets;
    expect(sets).toHaveLength(4);
    expect(sets.every((s) => s.weight_kg === null && s.reps === null && s.completed_at === null)).toBe(true);
  });

  test('Scenario: No history with a rep range', () => {
    let state = plan({
      'Push A': [{ name: 'Overhead press', start_sets: 3, target_reps_min: '6', target_reps_max: '10', start_weight_kg: 40 }],
    });
    state = unwrap(startSession(state, dayIdByName(state, 'Push A'), t('10:00')));
    const ex = exercise(state, 'Overhead press');
    expect(ex.sets.map((s) => [s.weight_kg, s.reps])).toEqual([[40, 6], [40, 6], [40, 6]]);
    expect([ex.target_reps_min, ex.target_reps_max]).toEqual([6, 10]);
    expect(ex.target_sets).toBe(3);
  });

  test('Scenario: Target shown with values from last session', () => {
    let state = plan({ 'Push A': [{ name: 'Bench press', target_reps_min: '6', target_reps_max: '10' }] });
    state = logSession(state, 'Push A', { 'Bench press': [[80, 9]] }, t('10:00'), t('11:00'));
    state = unwrap(startSession(state, dayIdByName(state, 'Push A'), t('12:00')));
    const ex = exercise(state, 'Bench press');
    expect(ex.sets.map((s) => [s.weight_kg, s.reps])).toEqual([[80, 9]]);
    expect([ex.target_reps_min, ex.target_reps_max]).toEqual([6, 10]);
    expect(ex.target_sets).toBe(3);
  });

  test('Scenario: Last session of another day is ignored', () => {
    // Same exercise id in two days is not possible, so compare by day: Push B has its own Bench press.
    let state = plan({ 'Push A': [{ name: 'Bench press' }], 'Push B': [{ name: 'Bench press' }] });
    state = logSession(state, 'Push A', { 'Bench press': [[80, 8]] }, t('10:00'), t('11:00'));
    state = logSession(state, 'Push B', { 'Bench press': [[90, 5]] }, t('12:00'), t('13:00'));
    state = unwrap(startSession(state, dayIdByName(state, 'Push A'), t('14:00')));
    expect(exercise(state, 'Bench press').sets.map((s) => s.weight_kg)).toEqual([80]);
  });

  test('Scenario: Edit during workout', () => {
    let state = plan({ 'Push A': [{ name: 'Bench press' }, { name: 'Dips' }] });
    const dayId = dayIdByName(state, 'Push A');
    state = unwrap(startSession(state, dayId, t('10:00')));
    const dips = exercise(state, 'Dips');
    state = unwrap(completeSet(state, dips.exercise_id, dips.sets[0]!.id, t('10:05')));
    state = unwrap(deleteExercise(state, dayId, dips.exercise_id));
    expect(exercise(state, 'Dips').sets[0]!.completed_at).not.toBeNull();
    expect(state.plan.days[0]!.exercises.map((e) => e.name)).toEqual(['Bench press']);
  });

  test('Scenario: Rename keeps history', () => {
    let state = plan({ 'Push A': [{ name: 'Bench press' }] });
    const dayId = dayIdByName(state, 'Push A');
    state = logSession(state, 'Push A', { 'Bench press': [[80, 8]] }, t('10:00'), t('11:00'));
    const exId = state.plan.days[0]!.exercises[0]!.id;
    state = unwrap(updateExercise(state, dayId, exId, { name: 'Barbell bench press' }));
    state = unwrap(startSession(state, dayId, t('12:00')));
    expect(exercise(state, 'Barbell bench press').sets[0]!.weight_kg).toBe(80);
    expect(state.sessions[0]!.exercises[0]!.name).toBe('Bench press');
  });
});

describe('Requirement: Current set', () => {
  function started(): AppState {
    const state = plan({ 'Push A': [{ name: 'Bench press', start_sets: 3 }, { name: 'Cable fly', start_sets: 2 }] });
    return unwrap(startSession(state, dayIdByName(state, 'Push A'), t('18:00')));
  }
  const complete = (state: AppState, name: string, index: number, at: string) => {
    const ex = exercise(state, name);
    return unwrap(completeSet(state, ex.exercise_id, ex.sets[index]!.id, t(at)));
  };

  test('Scenario: Next set highlighted', () => {
    let state = started();
    state = complete(state, 'Bench press', 0, '18:03');
    state = complete(state, 'Bench press', 1, '18:06');
    expect(currentSet(active(state))).toEqual({ exercise_id: exercise(state, 'Bench press').exercise_id, set_id: exercise(state, 'Bench press').sets[2]!.id });
  });

  test('Scenario: Highlight moves on', () => {
    let state = started();
    for (const [i, at] of [[0, '18:03'], [1, '18:06'], [2, '18:09']] as const) state = complete(state, 'Bench press', i, at);
    expect(currentSet(active(state))).toEqual({ exercise_id: exercise(state, 'Cable fly').exercise_id, set_id: exercise(state, 'Cable fly').sets[0]!.id });
  });

  test('Today\'s order decides, and an earlier open set wins', () => {
    let state = started();
    state = unwrap(reorderExercises(state, 1, 0));
    expect(currentSet(active(state))!.exercise_id).toBe(exercise(state, 'Cable fly').exercise_id);
    state = complete(state, 'Cable fly', 1, '18:03');
    expect(currentSet(active(state))!.set_id).toBe(exercise(state, 'Cable fly').sets[0]!.id);
  });

  test('Scenario: All sets completed', () => {
    let state = started();
    for (const [i, at] of [[0, '18:03'], [1, '18:06'], [2, '18:09']] as const) state = complete(state, 'Bench press', i, at);
    for (const [i, at] of [[0, '18:12'], [1, '18:15']] as const) state = complete(state, 'Cable fly', i, at);
    expect(currentSet(active(state))).toBeNull();
  });
});

describe('Requirement: One row per set', () => {
  function started() {
    let state = plan({ 'Push A': [{ name: 'Bench press' }] });
    state = unwrap(startSession(state, dayIdByName(state, 'Push A'), t('10:00')));
    const ex = exercise(state, 'Bench press');
    return { state, exId: ex.exercise_id, setId: ex.sets[0]!.id };
  }

  test('Scenario: Complete a set', () => {
    let { state, exId, setId } = started();
    state = unwrap(updateSet(state, exId, setId, { weight_kg: '80', reps: '8' }));
    state = unwrap(completeSet(state, exId, setId, t('10:05')));
    const set = exercise(state, 'Bench press').sets[0]!;
    expect([set.weight_kg, set.reps, set.completed_at]).toEqual([80, 8, iso(t('10:05'))]);
  });

  test('Scenario: Undo completion', () => {
    let { state, exId, setId } = started();
    state = unwrap(completeSet(state, exId, setId, t('10:05')));
    state = unwrap(uncompleteSet(state, exId, setId));
    expect(exercise(state, 'Bench press').sets[0]!.completed_at).toBeNull();
  });

  test('Scenario: Decimal comma input', () => {
    let { state, exId, setId } = started();
    state = unwrap(updateSet(state, exId, setId, { weight_kg: '77,5' }));
    expect(exercise(state, 'Bench press').sets[0]!.weight_kg).toBe(77.5);
  });

  test('Scenario: Invalid reps rejected', () => {
    let { state, exId, setId } = started();
    state = unwrap(updateSet(state, exId, setId, { reps: 8 }));
    for (const bad of ['-1', '7.5', '7,5', 'x', -1, 2.5]) {
      expectError(updateSet(state, exId, setId, { reps: bad }), 'invalid_reps');
    }
    expect(exercise(state, 'Bench press').sets[0]!.reps).toBe(8);
  });

  test('values stay editable after the session ended', () => {
    let { state, exId, setId } = started();
    state = unwrap(completeSet(state, exId, setId, t('10:05')));
    state = unwrap(finishSession(state, t('11:00')));
    state = unwrap(updateSet(state, exId, setId, { weight_kg: 60 }));
    expect(exercise(state, 'Bench press').sets[0]!.weight_kg).toBe(60);
  });
});

describe('Requirement: Add and remove sets', () => {
  test('Scenario: Add a fourth set', () => {
    let state = plan({ 'Push A': [{ name: 'Bench press' }] });
    state = unwrap(startSession(state, dayIdByName(state, 'Push A'), t('10:00')));
    const ex = exercise(state, 'Bench press');
    state = unwrap(updateSet(state, ex.exercise_id, ex.sets[2]!.id, { weight_kg: 80, reps: 8 }));
    state = unwrap(addSet(state, ex.exercise_id, t('10:01')));
    const sets = exercise(state, 'Bench press').sets;
    expect(sets).toHaveLength(4);
    expect([sets[3]!.weight_kg, sets[3]!.reps, sets[3]!.completed_at]).toEqual([80, 8, null]);
    expect(state.plan.days[0]!.exercises[0]!.start_sets).toBe(3);
  });

  test('Scenario: Add a set to an empty exercise', () => {
    let state = plan({ 'Push A': [{ name: 'Bench press', start_sets: 1 }] });
    state = unwrap(startSession(state, dayIdByName(state, 'Push A'), t('10:00')));
    const ex = exercise(state, 'Bench press');
    state = unwrap(updateSet(state, ex.exercise_id, ex.sets[0]!.id, { weight_kg: 80, reps: 8 }));
    state = unwrap(removeSet(state, ex.exercise_id, ex.sets[0]!.id));
    state = unwrap(addSet(state, ex.exercise_id, t('10:01')));
    const sets = exercise(state, 'Bench press').sets;
    expect(sets.map((s) => [s.weight_kg, s.reps])).toEqual([[null, null]]);
  });
});

describe('Requirement: Reorder exercises for today', () => {
  test('Scenario: Machine taken', () => {
    let state = plan({ 'Push A': [{ name: 'Bench press' }, { name: 'Incline dumbbell press' }, { name: 'Cable fly' }] });
    const dayId = dayIdByName(state, 'Push A');
    state = unwrap(startSession(state, dayId, t('10:00')));
    state = unwrap(reorderExercises(state, 2, 0));
    expect(active(state).exercises.map((e) => e.name)).toEqual(['Cable fly', 'Bench press', 'Incline dumbbell press']);
    const ex = exercise(state, 'Cable fly');
    state = unwrap(completeSet(state, ex.exercise_id, ex.sets[0]!.id, t('10:05')));
    state = dismissSession(unwrap(finishSession(state, t('11:00'))));
    state = unwrap(startSession(state, dayId, t('12:00')));
    expect(active(state).exercises.map((e) => e.name)).toEqual(['Bench press', 'Incline dumbbell press', 'Cable fly']);
  });
});

describe('Requirement: Total workout timer', () => {
  test('Scenario: Correct after background', () => {
    let state = plan({ 'Push A': [{ name: 'Bench press' }] });
    state = unwrap(startSession(state, dayIdByName(state, 'Push A'), t('18:00')));
    expect(elapsedMs(active(state), t('18:41'))).toBe(41 * 60_000);
  });
});

describe('Requirement: Finish a session', () => {
  test('Scenario: Finish', () => {
    let state = plan({ 'Push A': [{ name: 'Bench press' }] });
    state = unwrap(startSession(state, dayIdByName(state, 'Push A'), t('18:00')));
    const ex = exercise(state, 'Bench press');
    state = unwrap(completeSet(state, ex.exercise_id, ex.sets[0]!.id, t('18:05')));
    state = unwrap(finishSession(state, t('19:05')));
    expect(active(state).ended_at).toBe(iso(t('19:05')));
    expect(active(state).end_reason).toBe('user');
  });

  test('Scenario: Discard empty session', () => {
    let state = logSession(split(), 'Push A', { 'Bench press': [[50, 5]] }, t('10:00'), t('11:00'));
    const suggestion = suggestedDayId(state);
    state = unwrap(startSession(state, suggestion!, t('12:00')));
    state = unwrap(finishSession(state, t('12:10')));
    expect(state.sessions).toHaveLength(1);
    expect(state.active_session_id).toBeNull();
    expect(suggestedDayId(state)).toBe(suggestion);
  });
});

describe('Requirement: Auto-end a stale session', () => {
  function withCompletions(times: number[], rest_s = 90) {
    let state = plan({ 'Push A': [{ name: 'Bench press', rest_s, start_sets: Math.max(times.length + 1, 1) }] });
    state = unwrap(startSession(state, dayIdByName(state, 'Push A'), t('17:55')));
    const ex = exercise(state, 'Bench press');
    times.forEach((at, i) => {
      state = unwrap(completeSet(state, ex.exercise_id, ex.sets[i]!.id, at));
    });
    return state;
  }

  test('Scenario: Average interval', () => {
    let state = withCompletions([t('18:00:00'), t('18:04:00'), t('18:07:00')]);
    expect(applyAutoEnd(state, t('18:16:59'))).toBe(state); // not yet 10 minutes
    state = applyAutoEnd(state, t('18:17:00'));
    expect(active(state).ended_at).toBe(iso(t('18:10:30')));
    expect(active(state).end_reason).toBe('auto');
  });

  test('Scenario: Single set', () => {
    const state = applyAutoEnd(withCompletions([t('18:00')], 120), t('18:10'));
    expect(active(state).ended_at).toBe(iso(t('18:02')));
  });

  test('Scenario: Evaluated on reopen', () => {
    const state = applyAutoEnd(withCompletions([t('18:00'), t('18:03')]), t('20:03'));
    expect(active(state).ended_at).toBe(iso(t('18:06')));
  });
});

describe('Requirement: Resume an auto-ended session', () => {
  test('Scenario: Waiting for a machine', () => {
    let state = plan({ 'Push A': [{ name: 'Bench press', start_sets: 4 }] });
    state = unwrap(startSession(state, dayIdByName(state, 'Push A'), t('18:00')));
    const ex = exercise(state, 'Bench press');
    state = unwrap(completeSet(state, ex.exercise_id, ex.sets[0]!.id, t('18:02')));
    state = unwrap(completeSet(state, ex.exercise_id, ex.sets[1]!.id, t('18:05')));
    state = applyAutoEnd(state, t('18:15'));
    expect(active(state).end_reason).toBe('auto');
    state = unwrap(completeSet(state, ex.exercise_id, ex.sets[2]!.id, t('18:17')));
    expect(active(state).ended_at).toBeNull();
    expect(elapsedMs(active(state), t('18:20'))).toBe(20 * 60_000);
  });

  test('a session finished by the user does not resume', () => {
    let state = plan({ 'Push A': [{ name: 'Bench press' }] });
    state = unwrap(startSession(state, dayIdByName(state, 'Push A'), t('18:00')));
    const ex = exercise(state, 'Bench press');
    state = unwrap(completeSet(state, ex.exercise_id, ex.sets[0]!.id, t('18:02')));
    state = unwrap(finishSession(state, t('18:30')));
    state = unwrap(completeSet(state, ex.exercise_id, ex.sets[1]!.id, t('18:31')));
    expect(active(state).ended_at).toBe(iso(t('18:30')));
  });
});

describe('Requirement: Session summary', () => {
  test('Scenario: Summary values', () => {
    let state = plan({ 'Push A': [{ name: 'Bench press', start_sets: 2 }, { name: 'Dips', start_sets: 1 }] });
    state = logSession(state, 'Push A', { 'Bench press': [[80, 8], [80, 8]], Dips: [[null, 12]] }, t('18:00'), t('19:05'));
    const summary = summarize(state.sessions[0]!, t('20:00'));
    expect(summary.completed_sets).toBe(3);
    expect(summary.volume_kg).toBe(1280);
    expect(summary.duration_ms).toBe(65 * 60_000);
    expect(summary.day_name).toBe('Push A');
  });
});
