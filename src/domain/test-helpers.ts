// Shared helpers for domain tests.
import { expect } from 'vitest';
import { addDay, addExercise } from './plan';
import { activeSession, addSet, completeSet, dismissSession, finishSession, startSession, updateSet } from './session';
import { type AppState, emptyState, type NewId, type Result } from './types';

export function unwrap<T>(result: Result<T>): T {
  if (!result.ok) throw new Error(`expected ok, got ${result.error}`);
  return result.value;
}

export function expectError<T>(result: Result<T>, error: string): void {
  expect(result.ok).toBe(false);
  if (!result.ok) expect(result.error).toBe(error);
}

export function sequentialIds(prefix = 'id'): NewId {
  let n = 0;
  return () => `${prefix}-${++n}`;
}

/** Local wall-clock helper: t('18:04:00') on a fixed date, in ms. */
export function t(time: string, date = '2026-11-28'): number {
  return Date.parse(`${date}T${time.length === 5 ? `${time}:00` : time}Z`);
}

export const dayIds = (state: AppState): string[] => state.plan.days.map((d) => d.id);
export const dayNames = (state: AppState): string[] => state.plan.days.map((d) => d.name);

/** Plan with days and exercises; ids day-N / ex-N in creation order. */
export function buildPlan(days: Record<string, Array<{ name: string; rest_s?: number; start_sets?: number }>>): AppState {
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

/** Run and finish a workout of `day`. Rows per exercise name: [weight, reps, completed time or null]. */
export function logWorkout(
  state: AppState,
  day: string,
  rows: Record<string, Array<[number | null, number, string | null]>>,
  start: number,
  end: number,
  date = '2026-11-28',
): AppState {
  const dayId = state.plan.days.find((d) => d.name === day)!.id;
  let s = unwrap(startSession(state, dayId, start));
  for (const [name, values] of Object.entries(rows)) {
    const exercise = () => activeSession(s)!.exercises.find((e) => e.name === name)!;
    while (exercise().sets.length < values.length) s = unwrap(addSet(s, exercise().exercise_id, start));
    values.forEach(([weight, reps, at], i) => {
      const set = exercise().sets[i]!;
      s = unwrap(updateSet(s, exercise().exercise_id, set.id, { weight_kg: weight, reps }));
      if (at) s = unwrap(completeSet(s, exercise().exercise_id, set.id, t(at, date)));
    });
  }
  return dismissSession(unwrap(finishSession(s, end)));
}
