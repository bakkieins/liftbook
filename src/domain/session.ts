// Workout session operations (spec: workout-session). Pure functions; time is injected.
import { moveItem } from './plan';
import { parseWeightKg, parseWholeOrNull } from './parse';
import { startRest } from './rest';
import {
  type AppState,
  AUTO_END_AFTER_MS,
  defaultNewId,
  fail,
  type Id,
  iso,
  ms,
  type NewId,
  ok,
  type Result,
  type Session,
  type SessionExercise,
  type SetEntry,
  type TrainingDay,
} from './types';

// ---- queries ----

export function activeSession(state: AppState): Session | null {
  return state.sessions.find((s) => s.id === state.active_session_id) ?? null;
}

export function runningSession(state: AppState): Session | null {
  const session = activeSession(state);
  return session && session.ended_at === null ? session : null;
}

export function lastEndedSession(state: AppState, dayId?: Id): Session | null {
  let best: Session | null = null;
  for (const s of state.sessions) {
    if (s.ended_at === null) continue;
    if (dayId !== undefined && s.day_id !== dayId) continue;
    if (!best || ms(s.ended_at) > ms(best.ended_at!)) best = s;
  }
  return best;
}

export function suggestedDayId(state: AppState): Id | null {
  const days = state.plan.days;
  if (days.length === 0) return null;
  const last = lastEndedSession(state);
  const index = last ? days.findIndex((d) => d.id === last.day_id) : -1;
  if (index < 0) return days[0]!.id;
  return days[(index + 1) % days.length]!.id;
}

const completedSets = (session: Session): SetEntry[] =>
  session.exercises.flatMap((e) => e.sets).filter((s) => s.completed_at !== null);

export const hasCompletedSet = (session: Session): boolean => completedSets(session).length > 0;

/** The set to do next: first open set of the first exercise (today's order) that has one. */
export function currentSet(session: Session): { exercise_id: Id; set_id: Id } | null {
  for (const exercise of session.exercises) {
    const open = exercise.sets.find((s) => s.completed_at === null);
    if (open) return { exercise_id: exercise.exercise_id, set_id: open.id };
  }
  return null;
}

// ---- helpers ----

export function replaceSession(state: AppState, session: Session): AppState {
  return { ...state, sessions: state.sessions.map((s) => (s.id === session.id ? session : s)) };
}

function buildExercises(state: AppState, day: TrainingDay, newId: NewId): SessionExercise[] {
  const previous = lastEndedSession(state, day.id);
  return day.exercises.map((planned) => {
    const before = previous?.exercises.find((e) => e.exercise_id === planned.id);
    const sets: SetEntry[] = before
      ? before.sets.map((s) => ({ id: newId(), weight_kg: s.weight_kg, reps: s.reps, completed_at: null }))
      : Array.from({ length: planned.start_sets }, () => ({
          id: newId(),
          weight_kg: planned.start_weight_kg,
          reps: planned.target_reps_min,
          completed_at: null,
        }));
    return {
      exercise_id: planned.id,
      name: planned.name,
      rest_s: planned.rest_s,
      target_sets: planned.start_sets,
      target_reps_min: planned.target_reps_min,
      target_reps_max: planned.target_reps_max,
      weight_unit: planned.weight_unit,
      catalog_id: planned.catalog_id,
      sets,
    };
  });
}

type SessionEdit = (session: Session) => Result<Session>;

function editActive(state: AppState, fn: SessionEdit): Result {
  const session = activeSession(state);
  if (!session) return fail('no_running_session');
  const result = fn(session);
  if (!result.ok) return result;
  return ok(replaceSession(state, result.value));
}

export function editExercise(
  session: Session,
  exerciseId: Id,
  fn: (exercise: SessionExercise) => Result<SessionExercise>,
): Result<Session> {
  const index = session.exercises.findIndex((e) => e.exercise_id === exerciseId);
  if (index < 0) return fail('not_found');
  const result = fn(session.exercises[index]!);
  if (!result.ok) return result;
  const exercises = session.exercises.slice();
  exercises[index] = result.value;
  return ok({ ...session, exercises });
}

// ---- start / switch ----

export function startSession(state: AppState, dayId: Id, now: number, newId: NewId = defaultNewId): Result {
  if (runningSession(state)) return fail('session_running');
  const day = state.plan.days.find((d) => d.id === dayId);
  if (!day) return fail(state.plan.days.length === 0 ? 'no_days' : 'not_found');
  const session: Session = {
    id: newId(),
    day_id: day.id,
    day_name: day.name,
    started_at: iso(now),
    ended_at: null,
    end_reason: null,
    exercises: buildExercises(state, day, newId),
  };
  return ok({ ...state, sessions: [...state.sessions, session], active_session_id: session.id, rest: null });
}

/** Switch the running session to another day. Needs confirm=true once a set is completed. */
export function switchDay(state: AppState, dayId: Id, confirm: boolean, newId: NewId = defaultNewId): Result {
  const session = runningSession(state);
  if (!session) return fail('no_running_session');
  if (hasCompletedSet(session) && !confirm) return fail('confirm_required');
  const day = state.plan.days.find((d) => d.id === dayId);
  if (!day) return fail('not_found');
  const others = { ...state, sessions: state.sessions.filter((s) => s.id !== session.id) };
  const switched: Session = {
    ...session,
    day_id: day.id,
    day_name: day.name,
    exercises: buildExercises(others, day, newId),
  };
  return ok({ ...replaceSession(state, switched), rest: null });
}

/** Close the summary of an ended session. */
export function dismissSession(state: AppState): AppState {
  if (runningSession(state)) return state;
  return { ...state, active_session_id: null };
}

// ---- sets ----

export interface SetInput {
  weight_kg?: string | number | null;
  reps?: string | number | null;
}

/** Apply weight/reps input to one set of an exercise (shared by live and past editing). */
export function applySetInput(exercise: SessionExercise, setId: Id, input: SetInput): Result<SessionExercise> {
  const index = exercise.sets.findIndex((s) => s.id === setId);
  if (index < 0) return fail('not_found');
  const next = { ...exercise.sets[index]! };
  if (input.weight_kg !== undefined) {
    const parsed = parseWeightKg(input.weight_kg);
    if (!parsed.ok) return fail('invalid_weight');
    next.weight_kg = parsed.value;
  }
  if (input.reps !== undefined) {
    const parsed = parseWholeOrNull(input.reps);
    if (!parsed.ok) return fail('invalid_reps');
    next.reps = parsed.value;
  }
  const sets = exercise.sets.slice();
  sets[index] = next;
  return ok({ ...exercise, sets });
}

export function updateSet(state: AppState, exerciseId: Id, setId: Id, input: SetInput): Result {
  return editActive(state, (session) => editExercise(session, exerciseId, (exercise) => applySetInput(exercise, setId, input)));
}

export function completeSet(state: AppState, exerciseId: Id, setId: Id, now: number): Result {
  const session = activeSession(state);
  if (!session) return fail('no_running_session');
  const exercise = session.exercises.find((e) => e.exercise_id === exerciseId);
  const index = exercise ? exercise.sets.findIndex((s) => s.id === setId) : -1;
  if (!exercise || index < 0) return fail('not_found');

  const resumes = session.ended_at !== null && session.end_reason === 'auto';
  const sets = exercise.sets.map((s, i) => (i === index ? { ...s, completed_at: iso(now) } : s));
  let updated: Session = {
    ...session,
    exercises: session.exercises.map((e) => (e.exercise_id === exerciseId ? { ...e, sets } : e)),
  };
  if (resumes) updated = { ...updated, ended_at: null, end_reason: null };

  let next = replaceSession(state, updated);
  if (updated.ended_at === null) {
    const isLastRow = index === exercise.sets.length - 1;
    next = isLastRow ? { ...next, rest: null } : startRest(next, now, exercise.rest_s);
  }
  return ok(next);
}

export function uncompleteSet(state: AppState, exerciseId: Id, setId: Id): Result {
  return editActive(state, (session) =>
    editExercise(session, exerciseId, (exercise) => {
      if (!exercise.sets.some((s) => s.id === setId)) return fail('not_found');
      return ok({ ...exercise, sets: exercise.sets.map((s) => (s.id === setId ? { ...s, completed_at: null } : s)) });
    }),
  );
}

export function addSet(state: AppState, exerciseId: Id, now: number, newId: NewId = defaultNewId): Result {
  const session = activeSession(state);
  if (!session) return fail('no_running_session');
  const exercise = session.exercises.find((e) => e.exercise_id === exerciseId);
  if (!exercise) return fail('not_found');
  const last = exercise.sets[exercise.sets.length - 1];
  const added: SetEntry = { id: newId(), weight_kg: last?.weight_kg ?? null, reps: last?.reps ?? null, completed_at: null };
  let next = replaceSession(state, {
    ...session,
    exercises: session.exercises.map((e) => (e.exercise_id === exerciseId ? { ...e, sets: [...e.sets, added] } : e)),
  });
  // The previous last row is no longer the last one: its rest applies if time remains.
  if (session.ended_at === null && last?.completed_at && !state.rest) {
    const completedAt = ms(last.completed_at);
    if (now - completedAt < exercise.rest_s * 1000) next = startRest(next, completedAt, exercise.rest_s);
  }
  return ok(next);
}

export function removeSet(state: AppState, exerciseId: Id, setId: Id): Result {
  return editActive(state, (session) =>
    editExercise(session, exerciseId, (exercise) => {
      if (!exercise.sets.some((s) => s.id === setId)) return fail('not_found');
      return ok({ ...exercise, sets: exercise.sets.filter((s) => s.id !== setId) });
    }),
  );
}

export function reorderExercises(state: AppState, from: number, to: number): Result {
  return editActive(state, (session) => ok({ ...session, exercises: moveItem(session.exercises, from, to) }));
}

// ---- time, finish, auto-end ----

export function elapsedMs(session: Session, now: number): number {
  const end = session.ended_at ? ms(session.ended_at) : now;
  return Math.max(0, end - ms(session.started_at));
}

export function finishSession(state: AppState, now: number): Result {
  const session = runningSession(state);
  if (!session) return fail('no_running_session');
  if (!hasCompletedSet(session)) {
    return ok({ ...state, sessions: state.sessions.filter((s) => s.id !== session.id), active_session_id: null, rest: null });
  }
  return ok({ ...replaceSession(state, { ...session, ended_at: iso(now), end_reason: 'user' }), rest: null });
}

/** Retroactive end time for a stale session, or null if it is not stale. */
export function autoEndTime(session: Session, now: number): number | null {
  if (session.ended_at !== null) return null;
  const entries = session.exercises.flatMap((e) =>
    e.sets.filter((s) => s.completed_at !== null).map((s) => ({ at: ms(s.completed_at!), rest_s: e.rest_s })),
  );
  if (entries.length === 0) return null;
  entries.sort((a, b) => a.at - b.at);
  const first = entries[0]!;
  const last = entries[entries.length - 1]!;
  if (now - last.at < AUTO_END_AFTER_MS) return null;
  if (entries.length === 1) return last.at + last.rest_s * 1000;
  const averageInterval = (last.at - first.at) / (entries.length - 1);
  return last.at + averageInterval;
}

export function applyAutoEnd(state: AppState, now: number): AppState {
  const session = runningSession(state);
  if (!session) return state;
  const end = autoEndTime(session, now);
  if (end === null) return state;
  return { ...replaceSession(state, { ...session, ended_at: iso(end), end_reason: 'auto' }), rest: null };
}

// ---- summary ----

export interface SessionSummary {
  day_name: string;
  started_at: string;
  duration_ms: number;
  completed_sets: number;
  volume_kg: number;
}

export function summarize(session: Session, now: number): SessionSummary {
  const done = completedSets(session);
  const volume = done.reduce((sum, s) => sum + (s.weight_kg ?? 0) * (s.reps ?? 0), 0);
  return {
    day_name: session.day_name,
    started_at: session.started_at,
    duration_ms: elapsedMs(session, now),
    completed_sets: done.length,
    volume_kg: Math.round(volume * 100) / 100,
  };
}
