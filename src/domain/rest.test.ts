import { describe, expect, test } from 'vitest';
import { addDay, addExercise } from './plan';
import { adjustRest, restView, skipRest } from './rest';
import { activeSession, addSet, completeSet, startSession } from './session';
import { sequentialIds, t, unwrap } from './test-helpers';
import { type AppState, emptyState, iso } from './types';

function session(exercises: Array<{ name: string; rest_s: number; start_sets?: number }>): AppState {
  let state = unwrap(addDay(emptyState(), 'Push A', () => 'day-1'));
  const exId = sequentialIds('ex');
  for (const e of exercises) state = unwrap(addExercise(state, 'day-1', e, exId));
  return unwrap(startSession(state, 'day-1', t('18:00')));
}

const ex = (state: AppState, i: number) => activeSession(state)!.exercises[i]!;

describe('Requirement: Rest starts after a completed set', () => {
  test('Scenario: Different rest per exercise', () => {
    let state = session([
      { name: 'Bench press', rest_s: 180 },
      { name: 'Incline dumbbell press', rest_s: 90 },
    ]);
    state = unwrap(completeSet(state, ex(state, 1).exercise_id, ex(state, 1).sets[0]!.id, t('18:10')));
    expect(state.rest).toEqual({ started_at: iso(t('18:10')), duration_s: 90 });
    state = unwrap(completeSet(state, ex(state, 0).exercise_id, ex(state, 0).sets[0]!.id, t('18:12')));
    expect(state.rest?.duration_s).toBe(180);
  });

  test('Scenario: No rest after the last set', () => {
    let state = session([{ name: 'Bench press', rest_s: 90, start_sets: 3 }]);
    state = unwrap(completeSet(state, ex(state, 0).exercise_id, ex(state, 0).sets[2]!.id, t('18:10')));
    expect(state.rest).toBeNull();
  });

  test('Scenario: Set added after the last row', () => {
    let state = session([{ name: 'Bench press', rest_s: 90, start_sets: 3 }]);
    state = unwrap(completeSet(state, ex(state, 0).exercise_id, ex(state, 0).sets[2]!.id, t('18:10:00')));
    expect(state.rest).toBeNull();
    state = unwrap(addSet(state, ex(state, 0).exercise_id, t('18:10:20')));
    expect(restView(state.rest!, t('18:10:20')).remaining_s).toBe(70);
  });

  test('adding a set after the rest time has passed starts no countdown', () => {
    let state = session([{ name: 'Bench press', rest_s: 90, start_sets: 1 }]);
    state = unwrap(completeSet(state, ex(state, 0).exercise_id, ex(state, 0).sets[0]!.id, t('18:10:00')));
    state = unwrap(addSet(state, ex(state, 0).exercise_id, t('18:12:00')));
    expect(state.rest).toBeNull();
  });

  test('Scenario: New set replaces running countdown', () => {
    let state = session([
      { name: 'Bench press', rest_s: 120 },
      { name: 'Dips', rest_s: 90 },
    ]);
    state = unwrap(completeSet(state, ex(state, 0).exercise_id, ex(state, 0).sets[0]!.id, t('18:10:00')));
    expect(restView(state.rest!, t('18:11:00')).remaining_s).toBe(60);
    state = unwrap(completeSet(state, ex(state, 1).exercise_id, ex(state, 1).sets[0]!.id, t('18:11:00')));
    expect(restView(state.rest!, t('18:11:00')).remaining_s).toBe(90);
  });
});

describe('Requirement: Adjust and skip', () => {
  function resting(remainingAt: number) {
    let state = session([{ name: 'Bench press', rest_s: 90 }]);
    state = unwrap(completeSet(state, ex(state, 0).exercise_id, ex(state, 0).sets[0]!.id, remainingAt));
    return state;
  }

  test('Scenario: Extend', () => {
    let state = resting(t('18:10:00'));
    const now = t('18:11:10'); // 20 s left
    expect(restView(state.rest!, now).remaining_s).toBe(20);
    state = adjustRest(state, 15, now);
    expect(restView(state.rest!, now).remaining_s).toBe(35);
    expect(ex(state, 0).rest_s).toBe(90);
  });

  test('subtract never goes below zero', () => {
    let state = resting(t('18:10:00'));
    const now = t('18:11:20'); // 10 s left
    state = adjustRest(state, -15, now);
    expect(restView(state.rest!, now)).toEqual({ remaining_s: 0, over: true, overrun_s: 0 });
  });

  test('Scenario: Skip', () => {
    const state = skipRest(resting(t('18:10:00')));
    expect(state.rest).toBeNull();
  });
});

describe('Requirement: Signal at the end of rest', () => {
  test('Scenario: Rest over (state level)', () => {
    const state = session([{ name: 'Bench press', rest_s: 90 }]);
    const done = unwrap(completeSet(state, ex(state, 0).exercise_id, ex(state, 0).sets[0]!.id, t('18:10:00')));
    expect(restView(done.rest!, t('18:11:29')).over).toBe(false);
    expect(restView(done.rest!, t('18:11:30')).over).toBe(true);
  });

  test('Scenario: Returning after background', () => {
    const state = session([{ name: 'Bench press', rest_s: 90 }]);
    const done = unwrap(completeSet(state, ex(state, 0).exercise_id, ex(state, 0).sets[0]!.id, t('18:10:00')));
    expect(restView(done.rest!, t('18:12:00'))).toEqual({ remaining_s: 0, over: true, overrun_s: 30 });
  });
});
