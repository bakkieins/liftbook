// Training plan operations (spec: training-plan). Pure functions.
import { matchCatalog } from './catalog/catalog';
import { parseWeightKg, parseWholeOrNull } from './parse';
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
  type TrainingDay,
} from './types';

export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const copy = items.slice();
  if (from < 0 || from >= copy.length) return copy;
  const [item] = copy.splice(from, 1) as [T];
  copy.splice(Math.max(0, Math.min(to, copy.length)), 0, item);
  return copy;
}

export const cleanName = (name: string): string | null => {
  const trimmed = name.trim();
  return trimmed === '' ? null : trimmed;
};

function withDays(state: AppState, days: TrainingDay[]): AppState {
  return { ...state, plan: { ...state.plan, days } };
}

function updateDay(state: AppState, dayId: Id, fn: (day: TrainingDay) => Result<TrainingDay>): Result {
  const index = state.plan.days.findIndex((d) => d.id === dayId);
  if (index < 0) return fail('not_found');
  const result = fn(state.plan.days[index]!);
  if (!result.ok) return result;
  const days = state.plan.days.slice();
  days[index] = result.value;
  return ok(withDays(state, days));
}

// ---- days ----

export function addDay(state: AppState, name: string, newId: NewId = defaultNewId): Result {
  const clean = cleanName(name);
  if (!clean) return fail('name_required');
  return ok(withDays(state, [...state.plan.days, { id: newId(), name: clean, exercises: [] }]));
}

export function renameDay(state: AppState, dayId: Id, name: string): Result {
  const clean = cleanName(name);
  if (!clean) return fail('name_required');
  return updateDay(state, dayId, (day) => ok({ ...day, name: clean }));
}

export function deleteDay(state: AppState, dayId: Id): Result {
  if (!state.plan.days.some((d) => d.id === dayId)) return fail('not_found');
  return ok(withDays(state, state.plan.days.filter((d) => d.id !== dayId)));
}

export function moveDay(state: AppState, from: number, to: number): Result {
  return ok(withDays(state, moveItem(state.plan.days, from, to)));
}

// ---- exercises ----

export interface ExerciseInput {
  name?: string;
  rest_s?: string | number;
  start_sets?: string | number;
  /** Empty clears the target; above "to" it becomes a single target. */
  target_reps_min?: string | number | null;
  /** Empty means a single target (= "from"); below "from" is rejected. */
  target_reps_max?: string | number | null;
  start_weight_kg?: string | number | null;
}

function applyExerciseInput(base: PlannedExercise, input: ExerciseInput): Result<PlannedExercise> {
  const next = { ...base };
  if (input.name !== undefined) {
    const clean = cleanName(input.name);
    if (!clean) return fail('name_required');
    // A known name relinks; an unknown one keeps the current link (design G2).
    if (clean !== base.name) next.catalog_id = matchCatalog(clean) ?? base.catalog_id;
    next.name = clean;
  }
  if (input.rest_s !== undefined) {
    const parsed = parseWholeOrNull(input.rest_s);
    if (!parsed.ok || parsed.value === null) return fail('invalid_rest');
    next.rest_s = parsed.value;
  }
  if (input.start_sets !== undefined) {
    const parsed = parseWholeOrNull(input.start_sets);
    if (!parsed.ok || parsed.value === null || parsed.value > 50) return fail('invalid_sets');
    next.start_sets = parsed.value;
  }
  if (input.target_reps_min !== undefined) {
    const parsed = parseWholeOrNull(input.target_reps_min);
    if (!parsed.ok) return fail('invalid_reps');
    const min = parsed.value;
    const max = min === null ? null : Math.max(min, next.target_reps_max ?? min);
    next.target_reps_min = min;
    next.target_reps_max = max;
  }
  if (input.target_reps_max !== undefined) {
    const parsed = parseWholeOrNull(input.target_reps_max);
    if (!parsed.ok) return fail('invalid_reps');
    const max = parsed.value;
    if (max === null) {
      next.target_reps_max = next.target_reps_min;
    } else if (next.target_reps_min === null) {
      next.target_reps_min = max;
      next.target_reps_max = max;
    } else if (max < next.target_reps_min) {
      return fail('invalid_reps');
    } else {
      next.target_reps_max = max;
    }
  }
  if (input.start_weight_kg !== undefined) {
    const parsed = parseWeightKg(input.start_weight_kg);
    if (!parsed.ok) return fail('invalid_weight');
    next.start_weight_kg = parsed.value;
  }
  return ok(next);
}

export function addExercise(state: AppState, dayId: Id, input: ExerciseInput, newId: NewId = defaultNewId): Result {
  const base: PlannedExercise = {
    id: newId(),
    name: '',
    rest_s: DEFAULT_REST_S,
    start_sets: DEFAULT_START_SETS,
    target_reps_min: null,
    target_reps_max: null,
    start_weight_kg: null,
    weight_unit: null,
    catalog_id: null,
  };
  const built = applyExerciseInput(base, { ...input, name: input.name ?? '' });
  if (!built.ok) return built;
  return updateDay(state, dayId, (day) => ok({ ...day, exercises: [...day.exercises, built.value] }));
}

export function updateExercise(state: AppState, dayId: Id, exerciseId: Id, input: ExerciseInput): Result {
  return updateDay(state, dayId, (day) => {
    const index = day.exercises.findIndex((e) => e.id === exerciseId);
    if (index < 0) return fail('not_found');
    const updated = applyExerciseInput(day.exercises[index]!, input);
    if (!updated.ok) return updated;
    const exercises = day.exercises.slice();
    exercises[index] = updated.value;
    return ok({ ...day, exercises });
  });
}

export function deleteExercise(state: AppState, dayId: Id, exerciseId: Id): Result {
  return updateDay(state, dayId, (day) => {
    if (!day.exercises.some((e) => e.id === exerciseId)) return fail('not_found');
    return ok({ ...day, exercises: day.exercises.filter((e) => e.id !== exerciseId) });
  });
}

export function moveExercise(state: AppState, dayId: Id, from: number, to: number): Result {
  return updateDay(state, dayId, (day) => ok({ ...day, exercises: moveItem(day.exercises, from, to) }));
}

export function canStartWorkout(state: AppState): boolean {
  return state.plan.days.length > 0;
}
