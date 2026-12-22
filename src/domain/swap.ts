// Swap an exercise during a running workout (spec: exercise-swap, design W1-W4). Pure.
import { findEntry, matchCatalog } from './catalog/catalog';
import { finishedSessions } from './history';
import { cleanName } from './plan';
import { replaceSession, runningSession } from './session';
import {
  type AppState,
  defaultNewId,
  fail,
  type Id,
  type NewId,
  ok,
  type PlannedExercise,
  type Result,
  type Session,
  type SessionExercise,
  type SetEntry,
} from './types';

export type SwapTarget = { kind: 'planned'; exercise_id: Id } | { kind: 'new'; name: string };
export type SwapScope = 'today' | 'plan';

export interface SwapCandidates {
  day_id: Id;
  day_name: string;
  exercises: Array<{ id: Id; name: string }>;
}

export interface SwapTargets {
  /** Same main muscle as the exercise to swap; empty when that muscle is unknown. */
  same_muscle: SwapCandidates['exercises'];
  days: SwapCandidates[];
}

/** Targets for swapping `exerciseId` in the running workout: same main muscle first, the rest by day (design P2 of polish-ui). */
export function swapCandidates(state: AppState, exerciseId: Id): SwapTargets {
  const session = runningSession(state);
  const days = exerciseCandidates(state, session);
  const muscle = findEntry(session?.exercises.find((e) => e.exercise_id === exerciseId)?.catalog_id)?.primary_muscle;
  if (!muscle) return { same_muscle: [], days };
  const isSame = (e: { id: Id }) => findEntry(findPlanned(state, e.id)?.catalog_id)?.primary_muscle === muscle;
  return {
    same_muscle: days.flatMap((d) => d.exercises.filter(isSame)),
    days: days.map((d) => ({ ...d, exercises: d.exercises.filter((e) => !isSame(e)) })).filter((d) => d.exercises.length > 0),
  };
}

/** Plan exercises not in `session`, by day in plan order, each name once (case-insensitive; design E1 of add-exercise-to-workout). */
export function exerciseCandidates(state: AppState, session: Session | null): SwapCandidates[] {
  const inWorkout = new Set(session?.exercises.map((e) => e.exercise_id) ?? []);
  const names = new Set(session?.exercises.map((e) => e.name.trim().toLowerCase()) ?? []);
  const result: SwapCandidates[] = [];
  for (const day of state.plan.days) {
    const exercises = day.exercises.filter((e) => {
      const name = e.name.trim().toLowerCase();
      if (inWorkout.has(e.id) || names.has(name)) return false;
      names.add(name);
      return true;
    });
    if (exercises.length) result.push({ day_id: day.id, day_name: day.name, exercises: exercises.map((e) => ({ id: e.id, name: e.name })) });
  }
  return result;
}

export function findPlanned(state: AppState, id: Id): PlannedExercise | null {
  for (const day of state.plan.days) {
    const found = day.exercises.find((e) => e.id === id);
    if (found) return found;
  }
  return null;
}

/** Completed sets of the most recent finished workout containing the exercise (design W3). */
export function lastLogged(state: AppState, exerciseId: Id): SetEntry[] {
  for (const session of finishedSessions(state)) {
    const done = session.exercises.find((e) => e.exercise_id === exerciseId)?.sets.filter((s) => s.completed_at !== null);
    if (done?.length) return done;
  }
  return [];
}

export function swapExercise(
  state: AppState,
  exerciseId: Id,
  target: SwapTarget,
  scope: SwapScope,
  newId: NewId = defaultNewId,
): Result {
  const session = runningSession(state);
  if (!session) return fail('no_running_session');
  const index = session.exercises.findIndex((e) => e.exercise_id === exerciseId);
  if (index < 0) return fail('not_found');
  const original = session.exercises[index]!;

  const source = target.kind === 'planned' ? findPlanned(state, target.exercise_id) : null;
  if (target.kind === 'planned' && !source) return fail('not_found');
  // A target already in the workout is never offered; refuse it so ids stay unique.
  if (source && session.exercises.some((e) => e.exercise_id === source.id)) return fail('not_found');
  const newName = target.kind === 'new' ? cleanName(target.name) : null;
  if (target.kind === 'new' && !newName) return fail('name_required');

  const day = state.plan.days.find((d) => d.id === session.day_id);
  const planIndex = day?.exercises.findIndex((e) => e.id === exerciseId) ?? -1;
  if (scope === 'plan' && (!day || planIndex < 0)) return fail('not_in_plan');

  const done = original.sets.filter((s) => s.completed_at !== null);
  const open = original.sets.filter((s) => s.completed_at === null);
  const count = Math.max(open.length, done.length ? 1 : 0) || 1;

  // Identity (design W2).
  const id = scope === 'plan' ? newId() : source ? source.id : newId();
  const old = day?.exercises[planIndex];
  const planned: PlannedExercise = source
    ? { ...source, id }
    : {
        id,
        name: newName!,
        rest_s: original.rest_s,
        start_sets: old?.start_sets ?? original.target_sets ?? count,
        target_reps_min: original.target_reps_min,
        target_reps_max: original.target_reps_max,
        start_weight_kg: null,
        weight_unit: original.weight_unit,
        catalog_id: matchCatalog(newName!),
      };

  const logged = source ? lastLogged(state, source.id) : [];
  const sets: SetEntry[] = Array.from({ length: count }, (_, i) => {
    if (!source) return { id: newId(), weight_kg: null, reps: open[i]?.reps ?? open.at(-1)?.reps ?? original.target_reps_min, completed_at: null };
    const from = logged[i] ?? logged.at(-1);
    return from
      ? { id: newId(), weight_kg: from.weight_kg, reps: from.reps, completed_at: null }
      : { id: newId(), weight_kg: source.start_weight_kg, reps: source.target_reps_min, completed_at: null };
  });

  const replacement: SessionExercise = {
    exercise_id: id,
    name: planned.name,
    rest_s: planned.rest_s,
    target_sets: planned.start_sets,
    target_reps_min: planned.target_reps_min,
    target_reps_max: planned.target_reps_max,
    weight_unit: planned.weight_unit,
    catalog_id: planned.catalog_id,
    sets,
  };

  const exercises = session.exercises.slice();
  if (done.length) exercises.splice(index, 1, { ...original, sets: done }, replacement);
  else exercises.splice(index, 1, replacement);
  let next = replaceSession(state, { ...session, exercises });

  if (scope === 'plan' && day) {
    const dayExercises = day.exercises.slice();
    dayExercises[planIndex] = planned;
    next = { ...next, plan: { ...next.plan, days: next.plan.days.map((d) => (d.id === day.id ? { ...d, exercises: dayExercises } : d)) } };
  }
  return ok(next);
}
