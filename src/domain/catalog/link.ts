// Pick an alternative (rename + relink) and change the catalog link of a running workout's exercise
// (spec: exercise-guide, design G5). Pure.
import { replaceSession, runningSession } from '../session';
import { type AppState, fail, type Id, type Language, ok, type PlannedExercise, type Result, type SessionExercise } from '../types';
import { catalogName, findEntry } from './catalog';

export type LinkScope = 'today' | 'plan';

type Change = { catalog_id: string | null; name?: string };

function apply(state: AppState, exerciseId: Id, change: Change, scope: LinkScope): Result {
  const session = runningSession(state);
  if (!session) return fail('no_running_session');
  if (!session.exercises.some((e) => e.exercise_id === exerciseId)) return fail('not_found');
  const day = state.plan.days.find((d) => d.id === session.day_id);
  if (scope === 'plan' && !day?.exercises.some((e) => e.id === exerciseId)) return fail('not_in_plan');

  const update = <T extends SessionExercise | PlannedExercise>(e: T): T => ({ ...e, ...change });
  let next = replaceSession(state, {
    ...session,
    exercises: session.exercises.map((e) => (e.exercise_id === exerciseId ? update(e) : e)),
  });
  if (scope === 'plan' && day) {
    next = {
      ...next,
      plan: {
        ...next.plan,
        days: next.plan.days.map((d) =>
          d.id === day.id ? { ...d, exercises: d.exercises.map((e) => (e.id === exerciseId ? update(e) : e)) } : d,
        ),
      },
    };
  }
  return ok(next);
}

/** Rename to a catalog entry's name in the profile language and link it; identity, sets and history stay. */
export function renameToCatalog(state: AppState, exerciseId: Id, catalogId: string, scope: LinkScope, language: Language): Result {
  if (!runningSession(state)) return fail('no_running_session');
  const entry = findEntry(catalogId);
  if (!entry) return fail('not_found');
  return apply(state, exerciseId, { catalog_id: entry.id, name: catalogName(entry, language) }, scope);
}

/** Change or remove the catalog link without renaming ("Choose exercise type"). */
export function relinkCatalog(state: AppState, exerciseId: Id, catalogId: string | null, scope: LinkScope): Result {
  if (!runningSession(state)) return fail('no_running_session');
  if (catalogId !== null && !findEntry(catalogId)) return fail('not_found');
  return apply(state, exerciseId, { catalog_id: catalogId }, scope);
}
