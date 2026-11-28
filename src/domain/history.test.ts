import { describe, expect, test } from 'vitest';
import {
  addPastSet,
  canReopen,
  completePastSet,
  deleteSession,
  finishedSessions,
  removePastSet,
  renameSessionExercise,
  saveSessionEdit,
  reopenSession,
  setSessionTimes,
  uncompletePastSet,
  updatePastSet,
} from './history';
import { addDay, addExercise } from './plan';
import { activeSession, completeSet, dismissSession, finishSession, startSession, summarize, updateSet } from './session';
import { expectError, sequentialIds, t, unwrap } from './test-helpers';
import { type AppState, emptyState, iso, type Session } from './types';

type Rows = Record<string, Array<[number | null, number, string | null]>>; // weight, reps, completed time

function plan(days: Record<string, Array<{ name: string; rest_s?: number; start_sets?: number }>>): AppState {
  const dayId = sequentialIds('day');
  const exId = sequentialIds('ex');
  let state = emptyState();
  for (const [name, exercises] of Object.entries(days)) {
    state = unwrap(addDay(state, name, dayId));
    const id = state.plan.days.at(-1)!.id;
    for (const e of exercises) state = unwrap(addExercise(state, id, e, exId));
  }
  return state;
}

/** Run a workout of `day`: set values per row, complete rows with a time, finish at `end`. */
function workout(state: AppState, day: string, rows: Rows, start: number, end: number): AppState {
  const dayId = state.plan.days.find((d) => d.name === day)!.id;
  let s = unwrap(startSession(state, dayId, start));
  for (const [name, values] of Object.entries(rows)) {
    const ex = activeSession(s)!.exercises.find((e) => e.name === name)!;
    values.forEach(([weight, reps, at], i) => {
      const set = activeSession(s)!.exercises.find((e) => e.name === name)!.sets[i]!;
      s = unwrap(updateSet(s, ex.exercise_id, set.id, { weight_kg: weight, reps }));
      if (at) s = unwrap(completeSet(s, ex.exercise_id, set.id, t(at)));
    });
  }
  return dismissSession(unwrap(finishSession(s, end)));
}

const lastSession = (state: AppState): Session => state.sessions.at(-1)!;
const ex = (session: Session, name: string) => session.exercises.find((e) => e.name === name)!;

describe('Requirement: Workout list', () => {
  test('Scenario: Finished workouts listed', () => {
    let state = plan({ 'Push A': [{ name: 'Bench press' }], 'Pull A': [{ name: 'Row' }] });
    state = workout(state, 'Push A', { 'Bench press': [[80, 8, '18:05']] }, t('18:00', '2026-11-26'), t('18:40', '2026-11-26'));
    state = workout(state, 'Pull A', { Row: [[60, 10, '18:05']] }, t('18:00', '2026-11-27'), t('18:50', '2026-11-27'));
    const list = finishedSessions(state);
    expect(list.map((s) => s.day_name)).toEqual(['Pull A', 'Push A']);
  });

  test('Scenario: No workouts yet', () => {
    expect(finishedSessions(plan({ 'Push A': [{ name: 'Bench press' }] }))).toEqual([]);
  });

  test('Scenario: Running workout not listed', () => {
    let state = plan({ 'Push A': [{ name: 'Bench press' }] });
    state = workout(state, 'Push A', { 'Bench press': [[80, 8, '18:05']] }, t('18:00'), t('18:40'));
    state = unwrap(startSession(state, state.plan.days[0]!.id, t('19:00')));
    expect(finishedSessions(state)).toHaveLength(1);
  });
});

describe('Requirement: Edit sets of a past workout', () => {
  const base = () => {
    const state = plan({ 'Push A': [{ name: 'Bench press', start_sets: 1 }] });
    return workout(state, 'Push A', { 'Bench press': [[80, 8, '18:05']] }, t('18:00'), t('18:40'));
  };

  test('Scenario: Correct a weight', () => {
    const state = base();
    const session = lastSession(state);
    const set = ex(session, 'Bench press').sets[0]!;
    const next = unwrap(updatePastSet(state, session.id, ex(session, 'Bench press').exercise_id, set.id, { weight_kg: '82.5' }));
    expect(ex(lastSession(next), 'Bench press').sets[0]!.weight_kg).toBe(82.5);
    expect(summarize(lastSession(next), 0).volume_kg - summarize(session, 0).volume_kg).toBe(20);
  });

  test('Scenario: Invalid value rejected', () => {
    const state = base();
    const session = lastSession(state);
    const e = ex(session, 'Bench press');
    expectError(updatePastSet(state, session.id, e.exercise_id, e.sets[0]!.id, { reps: '-3' }), 'invalid_reps');
  });

  test('Add, uncomplete and remove sets; running sessions are not edited here', () => {
    let state = base();
    const session = lastSession(state);
    const e = ex(session, 'Bench press');
    state = unwrap(addPastSet(state, session.id, e.exercise_id, () => 'set-new'));
    expect(ex(lastSession(state), 'Bench press').sets.map((s) => [s.weight_kg, s.reps, s.completed_at])).toEqual([
      [80, 8, iso(t('18:05'))],
      [80, 8, null],
    ]);
    state = unwrap(uncompletePastSet(state, session.id, e.exercise_id, e.sets[0]!.id));
    state = unwrap(removePastSet(state, session.id, e.exercise_id, 'set-new'));
    expect(ex(lastSession(state), 'Bench press').sets.map((s) => s.completed_at)).toEqual([null]);

    const running = unwrap(startSession(state, state.plan.days[0]!.id, t('19:00')));
    const live = activeSession(running)!;
    expectError(addPastSet(running, live.id, live.exercises[0]!.exercise_id), 'not_found');
  });
});

describe('Requirement: Estimated time for sets completed afterwards', () => {
  const lastExerciseWorkout = (end: string) => {
    const state = plan({ 'Push A': [{ name: 'Bench press', start_sets: 1 }, { name: 'Dips', start_sets: 3, rest_s: 120 }] });
    return workout(
      state,
      'Push A',
      { 'Bench press': [[80, 8, '18:05:00']], Dips: [[null, 12, '18:37:00'], [null, 10, '18:40:00'], [null, 9, null]] },
      t('18:00'),
      t(end),
    );
  };

  test('Scenario: Forgotten last set', () => {
    let state = lastExerciseWorkout('18:43:02');
    const session = lastSession(state);
    const dips = ex(session, 'Dips');
    state = unwrap(completePastSet(state, session.id, dips.exercise_id, dips.sets[2]!.id));
    expect(ex(lastSession(state), 'Dips').sets[2]!.completed_at).toBe(iso(t('18:43:00')));
    expect(lastSession(state).ended_at).toBe(iso(t('18:43:02')));
  });

  test('Scenario: End time moves with the estimate', () => {
    let state = lastExerciseWorkout('18:40:30');
    const session = lastSession(state);
    const dips = ex(session, 'Dips');
    state = unwrap(completePastSet(state, session.id, dips.exercise_id, dips.sets[2]!.id));
    expect(ex(lastSession(state), 'Dips').sets[2]!.completed_at).toBe(iso(t('18:43:00')));
    expect(lastSession(state).ended_at).toBe(iso(t('18:43:00')));
  });

  test('Usual interval is the median of the gaps in that exercise', () => {
    const state0 = plan({ 'Push A': [{ name: 'Dips', start_sets: 4, rest_s: 120 }] });
    let state = workout(
      state0,
      'Push A',
      { Dips: [[null, 12, '18:00:00'], [null, 10, '18:03:00'], [null, 9, '18:15:00'], [null, 8, null]] },
      t('17:58'),
      t('18:16'),
    );
    // gaps 3:00 and 12:00 -> median 7:30 (with three or more gaps a single outlier is ignored)
    const s = lastSession(state);
    state = unwrap(completePastSet(state, s.id, ex(s, 'Dips').exercise_id, ex(s, 'Dips').sets[3]!.id));
    expect(ex(lastSession(state), 'Dips').sets[3]!.completed_at).toBe(iso(t('18:22:30')));
  });

  test('Scenario: Single earlier set uses rest time', () => {
    const state0 = plan({ 'Push A': [{ name: 'Curl', start_sets: 2, rest_s: 90 }] });
    let state = workout(state0, 'Push A', { Curl: [[20, 10, '18:10:00'], [20, 10, null]] }, t('18:00'), t('18:30'));
    const s = lastSession(state);
    state = unwrap(completePastSet(state, s.id, ex(s, 'Curl').exercise_id, ex(s, 'Curl').sets[1]!.id));
    expect(ex(lastSession(state), 'Curl').sets[1]!.completed_at).toBe(iso(t('18:12:15')));
  });

  test('Scenario: Exercise without any completed set', () => {
    const state0 = plan({ 'Push A': [{ name: 'Bench press', start_sets: 1 }, { name: 'Fly', start_sets: 1, rest_s: 60 }] });
    let state = workout(state0, 'Push A', { 'Bench press': [[80, 8, '18:30:00']], Fly: [[15, 12, null]] }, t('18:00'), t('18:45'));
    const s = lastSession(state);
    state = unwrap(completePastSet(state, s.id, ex(s, 'Fly').exercise_id, ex(s, 'Fly').sets[0]!.id));
    expect(ex(lastSession(state), 'Fly').sets[0]!.completed_at).toBe(iso(t('18:31:45')));
  });
});

describe('Requirement: Edit start and end time', () => {
  const base = () => workout(plan({ 'Push A': [{ name: 'Bench press' }] }), 'Push A', { 'Bench press': [[80, 8, '18:05']] }, t('18:00'), t('18:43'));

  test('Scenario: Correct the end time', () => {
    const state = base();
    const s = lastSession(state);
    const next = unwrap(setSessionTimes(state, s.id, t('18:00'), t('18:50')));
    expect(summarize(lastSession(next), 0).duration_ms).toBe(50 * 60_000);
  });

  test('Scenario: End before start rejected', () => {
    const state = base();
    const s = lastSession(state);
    expectError(setSessionTimes(state, s.id, t('18:00'), t('17:55')), 'invalid_time');
    expectError(setSessionTimes(state, s.id, t('18:00'), t('18:00')), 'invalid_time');
    expectError(setSessionTimes(state, s.id, Number.NaN, t('18:50')), 'invalid_time');
  });
});

describe('Requirement: Delete a workout', () => {
  const twoPushA = () => {
    let state = plan({ 'Push A': [{ name: 'Bench press', start_sets: 1 }], 'Pull A': [{ name: 'Row' }] });
    state = workout(state, 'Push A', { 'Bench press': [[75, 8, '18:05']] }, t('18:00', '2026-11-20'), t('18:40', '2026-11-20'));
    state = workout(state, 'Push A', { 'Bench press': [[80, 8, '18:05']] }, t('18:00', '2026-11-26'), t('18:40', '2026-11-26'));
    return state;
  };

  test('Scenario: Delete confirmed', () => {
    let state = twoPushA();
    state = unwrap(deleteSession(state, lastSession(state).id, true));
    expect(finishedSessions(state)).toHaveLength(1);
    state = unwrap(startSession(state, state.plan.days[0]!.id, t('18:00', '2026-11-28')));
    expect(activeSession(state)!.exercises[0]!.sets[0]!.weight_kg).toBe(75);
  });

  test('Scenario: Delete cancelled', () => {
    const state = twoPushA();
    expectError(deleteSession(state, lastSession(state).id, false), 'confirm_required');
  });

  test('Deleting the workout shown as summary closes the summary', () => {
    let state = plan({ 'Push A': [{ name: 'Bench press', start_sets: 1 }] });
    state = unwrap(startSession(state, state.plan.days[0]!.id, t('18:00')));
    const e = activeSession(state)!.exercises[0]!;
    state = unwrap(completeSet(state, e.exercise_id, e.sets[0]!.id, t('18:05')));
    state = unwrap(finishSession(state, t('18:10')));
    state = unwrap(deleteSession(state, state.active_session_id!, true));
    expect(state.active_session_id).toBeNull();
    expect(state.sessions).toHaveLength(0);
  });
});

describe('Requirement: Undo finish', () => {
  const finished = () => {
    let state = plan({ 'Push A': [{ name: 'Bench press', start_sets: 2 }] });
    state = unwrap(startSession(state, state.plan.days[0]!.id, t('18:00')));
    const e = activeSession(state)!.exercises[0]!;
    state = unwrap(completeSet(state, e.exercise_id, e.sets[0]!.id, t('18:41')));
    return unwrap(finishSession(state, t('18:42')));
  };

  test('Scenario: Finished by mistake', () => {
    const state = finished();
    expect(canReopen(activeSession(state)!, t('18:43'))).toBe(true);
    const next = unwrap(reopenSession(state, t('18:43')));
    const s = activeSession(next)!;
    expect([s.ended_at, s.end_reason, s.started_at]).toEqual([null, null, iso(t('18:00'))]);
    expect(s.exercises[0]!.sets[0]!.completed_at).toBe(iso(t('18:41')));
  });

  test('Scenario: Too late to continue', () => {
    const state = finished();
    expect(canReopen(activeSession(state)!, t('18:53'))).toBe(false);
    expectError(reopenSession(state, t('18:53')), 'reopen_expired');
  });
});

describe('Requirement: Rename an exercise for today', () => {
  const running = () => {
    const state = plan({ 'Push A': [{ name: 'Bench press', start_sets: 1 }] });
    return unwrap(startSession(state, state.plan.days[0]!.id, t('18:00')));
  };

  test('Scenario: Machine taken', () => {
    let state = running();
    const e = activeSession(state)!.exercises[0]!;
    state = unwrap(renameSessionExercise(state, e.exercise_id, '  Dumbbell bench press '));
    expect(activeSession(state)!.exercises[0]!.name).toBe('Dumbbell bench press');
    expect(state.plan.days[0]!.exercises[0]!.name).toBe('Bench press');
    // next session: plan name again, values from this workout
    state = unwrap(updateSet(state, e.exercise_id, e.sets[0]!.id, { weight_kg: 30, reps: 10 }));
    state = unwrap(completeSet(state, e.exercise_id, e.sets[0]!.id, t('18:05')));
    state = dismissSession(unwrap(finishSession(state, t('18:10'))));
    state = unwrap(startSession(state, state.plan.days[0]!.id, t('19:00')));
    const next = activeSession(state)!.exercises[0]!;
    expect([next.name, next.sets[0]!.weight_kg]).toEqual(['Bench press', 30]);
  });

  test('Scenario: Empty name rejected', () => {
    const state = running();
    expectError(renameSessionExercise(state, activeSession(state)!.exercises[0]!.exercise_id, '   '), 'name_required');
  });
});

describe('Requirement: Explicit edit mode', () => {
  const base = () => workout(plan({ 'Push A': [{ name: 'Bench press', start_sets: 1 }] }), 'Push A', { 'Bench press': [[80, 8, '18:05']] }, t('18:00'), t('18:43'));

  test('Scenario: Save applies all changes', () => {
    const state = base();
    const original = lastSession(state);
    const e = ex(original, 'Bench press');
    // edits run against a draft state; only the resulting session is kept
    let draftState = unwrap(updatePastSet(state, original.id, e.exercise_id, e.sets[0]!.id, { weight_kg: '82.5' }));
    draftState = unwrap(setSessionTimes(draftState, original.id, t('18:00'), t('18:50')));
    const draft = lastSession(draftState);
    expect(lastSession(state)).toBe(original); // nothing stored yet
    const saved = unwrap(saveSessionEdit(state, draft));
    expect(ex(lastSession(saved), 'Bench press').sets[0]!.weight_kg).toBe(82.5);
    expect(lastSession(saved).ended_at).toBe(iso(t('18:50')));
  });

  test('Save rejects a deleted or running workout and an end before the start', () => {
    const state = base();
    const session = lastSession(state);
    expectError(saveSessionEdit(state, { ...session, id: 'gone' }), 'not_found');
    expectError(saveSessionEdit(state, { ...session, ended_at: null }), 'not_found');
    expectError(saveSessionEdit(state, { ...session, ended_at: iso(t('17:00')) }), 'invalid_time');
  });
});
