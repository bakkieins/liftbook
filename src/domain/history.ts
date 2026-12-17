// Finished workouts: list, edit, times, delete; undo finish and rename for today (specs: workout-history, workout-session).
// Pure functions; time is injected. Past-workout edits never touch the rest timer or auto-end.
import { cleanName } from './plan';
import { matchCatalog } from './catalog/catalog';
import { activeSession, applySetInput, editExercise, replaceSession, runningSession, type SetInput } from './session';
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
} from './types';

/** Fallback set duration added to the rest time when no usual interval is known. */
export const FALLBACK_SET_S = 45;

// ---- list ----

/** Finished workouts, newest first. */
export function finishedSessions(state: AppState): Session[] {
  return state.sessions.filter((s) => s.ended_at !== null).sort((a, b) => ms(b.started_at) - ms(a.started_at));
}

// ---- editing a finished workout ----

function editFinished(state: AppState, sessionId: Id, fn: (session: Session) => Result<Session>): Result {
  const session = state.sessions.find((s) => s.id === sessionId);
  if (!session || session.ended_at === null) return fail('not_found');
  const result = fn(session);
  if (!result.ok) return result;
  return ok(replaceSession(state, result.value));
}

export function updatePastSet(state: AppState, sessionId: Id, exerciseId: Id, setId: Id, input: SetInput): Result {
  return editFinished(state, sessionId, (session) =>
    editExercise(session, exerciseId, (exercise) => applySetInput(exercise, setId, input)),
  );
}

export function addPastSet(state: AppState, sessionId: Id, exerciseId: Id, newId: NewId = defaultNewId): Result {
  return editFinished(state, sessionId, (session) =>
    editExercise(session, exerciseId, (exercise) => {
      const last = exercise.sets.at(-1);
      const added = { id: newId(), weight_kg: last?.weight_kg ?? null, reps: last?.reps ?? null, completed_at: null };
      return ok({ ...exercise, sets: [...exercise.sets, added] });
    }),
  );
}

export function removePastSet(state: AppState, sessionId: Id, exerciseId: Id, setId: Id): Result {
  return editFinished(state, sessionId, (session) =>
    editExercise(session, exerciseId, (exercise) => {
      if (!exercise.sets.some((s) => s.id === setId)) return fail('not_found');
      return ok({ ...exercise, sets: exercise.sets.filter((s) => s.id !== setId) });
    }),
  );
}

export function uncompletePastSet(state: AppState, sessionId: Id, exerciseId: Id, setId: Id): Result {
  return editFinished(state, sessionId, (session) =>
    editExercise(session, exerciseId, (exercise) => {
      if (!exercise.sets.some((s) => s.id === setId)) return fail('not_found');
      return ok({ ...exercise, sets: exercise.sets.map((s) => (s.id === setId ? { ...s, completed_at: null } : s)) });
    }),
  );
}

// ---- time estimate (design H2) ----

function median(values: number[]): number {
  const sorted = values.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

/** Estimated completion time (ms) for a set completed after the workout. */
export function estimateCompletion(session: Session, exercise: SessionExercise, setIndex: number): number {
  const fallbackMs = (exercise.rest_s + FALLBACK_SET_S) * 1000;
  const times = exercise.sets.flatMap((s) => (s.completed_at ? [ms(s.completed_at)] : [])).sort((a, b) => a - b);
  const earlier = exercise.sets
    .slice(0, setIndex)
    .flatMap((s) => (s.completed_at ? [ms(s.completed_at)] : []));
  if (earlier.length === 0) {
    const all = session.exercises.flatMap((e) => e.sets.flatMap((s) => (s.completed_at ? [ms(s.completed_at)] : [])));
    const base = all.length ? Math.max(...all) : ms(session.started_at);
    return base + fallbackMs;
  }
  const gaps = times.slice(1).map((t, i) => t - times[i]!);
  const interval = gaps.length ? median(gaps) : fallbackMs;
  return Math.max(...earlier) + interval;
}

export function completePastSet(state: AppState, sessionId: Id, exerciseId: Id, setId: Id): Result {
  return editFinished(state, sessionId, (session) => {
    const exercise = session.exercises.find((e) => e.exercise_id === exerciseId);
    const index = exercise ? exercise.sets.findIndex((s) => s.id === setId) : -1;
    if (!exercise || index < 0) return fail('not_found');
    if (exercise.sets[index]!.completed_at) return ok(session);
    const at = estimateCompletion(session, exercise, index);
    const sets = exercise.sets.map((s, i) => (i === index ? { ...s, completed_at: iso(at) } : s));
    const exercises = session.exercises.map((e) => (e.exercise_id === exerciseId ? { ...e, sets } : e));
    const ended_at = iso(Math.max(ms(session.ended_at!), at));
    return ok({ ...session, exercises, ended_at });
  });
}

// ---- times, delete ----

/** Set start and end (ms). The UI builds them from HH:MM on the workout's date. */
export function setSessionTimes(state: AppState, sessionId: Id, startMs: number, endMs: number): Result {
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) return fail('invalid_time');
  return editFinished(state, sessionId, (session) => ok({ ...session, started_at: iso(startMs), ended_at: iso(endMs) }));
}

export function deleteSession(state: AppState, sessionId: Id, confirmed: boolean): Result {
  const session = state.sessions.find((s) => s.id === sessionId);
  if (!session || session.ended_at === null) return fail('not_found');
  if (!confirmed) return fail('confirm_required');
  return ok({
    ...state,
    sessions: state.sessions.filter((s) => s.id !== sessionId),
    active_session_id: state.active_session_id === sessionId ? null : state.active_session_id,
  });
}

/** Store an edited copy of a finished workout (design H8). */
export function saveSessionEdit(state: AppState, draft: Session): Result {
  const stored = state.sessions.find((s) => s.id === draft.id);
  if (!stored || stored.ended_at === null || draft.ended_at === null) return fail('not_found');
  if (ms(draft.ended_at) <= ms(draft.started_at)) return fail('invalid_time');
  return ok(replaceSession(state, draft));
}

// ---- undo finish, rename for today (spec: workout-session) ----

function lastCompletion(session: Session): number | null {
  const all = session.exercises.flatMap((e) => e.sets.flatMap((s) => (s.completed_at ? [ms(s.completed_at)] : [])));
  return all.length ? Math.max(...all) : null;
}

/** "Continue workout" is offered while the last set is less than the auto-end window ago (design H4). */
export function canReopen(session: Session, now: number): boolean {
  const last = lastCompletion(session);
  return session.ended_at !== null && last !== null && now - last < AUTO_END_AFTER_MS;
}

export function reopenSession(state: AppState, now: number): Result {
  const session = activeSession(state);
  if (!session || session.ended_at === null) return fail('not_found');
  if (!canReopen(session, now)) return fail('reopen_expired');
  return ok(replaceSession(state, { ...session, ended_at: null, end_reason: null }));
}

export function renameSessionExercise(state: AppState, exerciseId: Id, name: string): Result {
  const session = runningSession(state);
  if (!session) return fail('no_running_session');
  const clean = cleanName(name);
  if (!clean) return fail('name_required');
  return ok(
    replaceSession(state, {
      ...session,
      exercises: session.exercises.map((e) =>
        e.exercise_id === exerciseId ? { ...e, name: clean, catalog_id: matchCatalog(clean) ?? e.catalog_id } : e,
      ),
    }),
  );
}
