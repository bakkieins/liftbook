// Add an exercise to a running or past workout, and remove one from a running workout
// (specs: workout-session, workout-history; design E1-E4, E7 of add-exercise-to-workout). Pure.
import { cleanName } from './plan';
import { matchCatalog } from './catalog/catalog';
import { replaceSession, runningSession } from './session';
import { exerciseCandidates, findPlanned, lastLogged, type SwapScope, type SwapTarget } from './swap';
import {
  type AppState,
  DEFAULT_REST_S,
  DEFAULT_START_SETS,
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

export { exerciseCandidates };
export type AddTarget = SwapTarget;
export type AddScope = SwapScope;

const key = (name: string) => name.trim().toLowerCase();

/** Resolve a pick to a plan exercise or a clean new name (design E2). */
function resolve(state: AppState, session: Session, target: AddTarget): Result<{ source: PlannedExercise | null; name: string }> {
  const names = new Set(session.exercises.map((e) => key(e.name)));
  if (target.kind === 'planned') {
    const source = findPlanned(state, target.exercise_id);
    if (!source) return fail('not_found');
    if (session.exercises.some((e) => e.exercise_id === source.id) || names.has(key(source.name))) return fail('name_taken');
    return ok({ source, name: source.name });
  }
  const name = cleanName(target.name);
  if (!name) return fail('name_required');
  if (names.has(key(name))) return fail('name_taken');
  const source = state.plan.days.flatMap((d) => d.exercises).find((e) => key(e.name) === key(name)) ?? null;
  // A plan match already in the workout under another name (renamed for today) keeps ids unique.
  if (source && session.exercises.some((e) => e.exercise_id === source.id)) return fail('name_taken');
  return ok({ source, name: source?.name ?? name });
}

/**
 * Session exercise with prefilled open sets (design E4). `planned` carries rest and targets.
 * `history` is the plan id whose last values or start values prefill the sets; null gives one empty set.
 */
function build(state: AppState, id: Id, name: string, planned: PlannedExercise | null, history: Id | null, newId: NewId): SessionExercise {
  if (!planned) {
    return {
      exercise_id: id,
      name,
      rest_s: DEFAULT_REST_S,
      target_sets: null,
      target_reps_min: null,
      target_reps_max: null,
      weight_unit: null,
      catalog_id: matchCatalog(name),
      sets: [{ id: newId(), weight_kg: null, reps: null, completed_at: null }],
    };
  }
  const logged = history ? lastLogged(state, history) : [];
  const sets: SetEntry[] = logged.length
    ? logged.map((s) => ({ id: newId(), weight_kg: s.weight_kg, reps: s.reps, completed_at: null }))
    : history
      ? Array.from({ length: planned.start_sets }, () => ({ id: newId(), weight_kg: planned.start_weight_kg, reps: planned.target_reps_min, completed_at: null }))
      : [{ id: newId(), weight_kg: null, reps: null, completed_at: null }];
  return {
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
}

const append = (state: AppState, session: Session, exercise: SessionExercise): AppState =>
  replaceSession(state, { ...session, exercises: [...session.exercises, exercise] });

/** Add an exercise at the end of the running workout, today only or also in its training day (design E3). */
export function addExerciseToWorkout(state: AppState, target: AddTarget, scope: AddScope, newId: NewId = defaultNewId): Result {
  const session = runningSession(state);
  if (!session) return fail('no_running_session');
  const resolved = resolve(state, session, target);
  if (!resolved.ok) return resolved;
  const { source, name } = resolved.value;

  if (scope === 'today') {
    const id = source ? source.id : newId();
    return ok(append(state, session, build(state, id, name, source, source?.id ?? null, newId)));
  }

  const day = state.plan.days.find((d) => d.id === session.day_id);
  if (!day) return fail('not_in_plan');
  if (source && day.exercises.some((e) => e.id === source.id)) {
    return ok(append(state, session, build(state, source.id, name, source, source.id, newId)));
  }
  const planned: PlannedExercise = source
    ? { ...source, id: newId() }
    : {
        id: newId(),
        name,
        rest_s: DEFAULT_REST_S,
        start_sets: DEFAULT_START_SETS,
        target_reps_min: null,
        target_reps_max: null,
        start_weight_kg: null,
        weight_unit: null,
        catalog_id: matchCatalog(name),
      };
  // A copy is prefilled from the original's history; a new name gets one open set (no history).
  const next = append(state, session, build(state, planned.id, name, planned, source?.id ?? null, newId));
  return ok({
    ...next,
    plan: { ...next.plan, days: next.plan.days.map((d) => (d.id === day.id ? { ...d, exercises: [...d.exercises, planned] } : d)) },
  });
}

/** Add an exercise at the end of a finished workout, today only (spec: workout-history). */
export function addExerciseToPastWorkout(state: AppState, sessionId: Id, target: AddTarget, newId: NewId = defaultNewId): Result {
  const session = state.sessions.find((s) => s.id === sessionId && s.ended_at !== null);
  if (!session) return fail('not_found');
  const resolved = resolve(state, session, target);
  if (!resolved.ok) return resolved;
  const { source, name } = resolved.value;
  const id = source ? source.id : newId();
  return ok(append(state, session, build(state, id, name, source, source?.id ?? null, newId)));
}

/** Remove an exercise with all its sets from the running workout; the plan stays unchanged (design E7). */
export function removeExerciseFromWorkout(state: AppState, exerciseId: Id): Result {
  const session = runningSession(state);
  if (!session) return fail('no_running_session');
  if (!session.exercises.some((e) => e.exercise_id === exerciseId)) return fail('not_found');
  return ok(replaceSession(state, { ...session, exercises: session.exercises.filter((e) => e.exercise_id !== exerciseId) }));
}
