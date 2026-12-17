// Upgrades stored documents and backups from earlier schema versions (spec: data-safety, design D4).
// Works on untrusted JSON; validation of the result is done by isAppState.
import { matchCatalog } from './catalog/catalog';

type Obj = Record<string, unknown>;
const isObject = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const mapArray = (v: unknown, fn: (x: unknown) => unknown): unknown => (Array.isArray(v) ? v.map(fn) : v);

/** Schema 1 had a single `target_reps`; schema 2 has `target_reps_min` and `target_reps_max`. */
function v1ToV2(doc: Obj): Obj {
  const plan = isObject(doc.plan)
    ? {
        ...doc.plan,
        days: mapArray(doc.plan.days, (day) =>
          isObject(day)
            ? {
                ...day,
                exercises: mapArray(day.exercises, (ex) => {
                  if (!isObject(ex)) return ex;
                  const { target_reps, ...rest } = ex;
                  return { ...rest, target_reps_min: target_reps, target_reps_max: target_reps };
                }),
              }
            : day,
        ),
      }
    : doc.plan;
  const sessions = mapArray(doc.sessions, (session) =>
    isObject(session)
      ? {
          ...session,
          exercises: mapArray(session.exercises, (ex) =>
            isObject(ex) ? { ...ex, target_reps_min: null, target_reps_max: null } : ex,
          ),
        }
      : session,
  );
  return { ...doc, schema_version: 2, plan, sessions };
}

/** Schema 3 records the plan's starting sets as `target_sets` in each session exercise. */
function v2ToV3(doc: Obj): Obj {
  const sessions = mapArray(doc.sessions, (session) =>
    isObject(session)
      ? { ...session, exercises: mapArray(session.exercises, (ex) => (isObject(ex) ? { ...ex, target_sets: null } : ex)) }
      : session,
  );
  return { ...doc, schema_version: 3, sessions };
}

/** Schema 4 adds the settings object with the weight unit (default kilograms). */
function v3ToV4(doc: Obj): Obj {
  return { ...doc, schema_version: 4, settings: { weight_unit: 'kg' } };
}

/** Schema 5 adds the Google Health reminder setting (default off). */
function v4ToV5(doc: Obj): Obj {
  const settings = isObject(doc.settings) ? doc.settings : {};
  return { ...doc, schema_version: 5, settings: { ...settings, health_reminder: false } };
}

/** Schema 6 adds an optional display unit per plan and session exercise (null = app unit). */
function v5ToV6(doc: Obj): Obj {
  const withUnit = (ex: unknown) => (isObject(ex) ? { ...ex, weight_unit: null } : ex);
  const plan = isObject(doc.plan)
    ? { ...doc.plan, days: mapArray(doc.plan.days, (day) => (isObject(day) ? { ...day, exercises: mapArray(day.exercises, withUnit) } : day)) }
    : doc.plan;
  const sessions = mapArray(doc.sessions, (session) =>
    isObject(session) ? { ...session, exercises: mapArray(session.exercises, withUnit) } : session,
  );
  return { ...doc, schema_version: 6, plan, sessions };
}

/** Schema 7 adds the display language per profile (default English). */
function v6ToV7(doc: Obj): Obj {
  const settings = isObject(doc.settings) ? doc.settings : {};
  return { ...doc, schema_version: 7, settings: { ...settings, language: 'en' } };
}

/** Schema 8 adds shortcut export per profile (default off). */
function v7ToV8(doc: Obj): Obj {
  const settings = isObject(doc.settings) ? doc.settings : {};
  return { ...doc, schema_version: 8, settings: { ...settings, export_shortcut: null } };
}

/** Schema 9 links plan and session exercises to the exercise catalog by name (null when unknown). */
function v8ToV9(doc: Obj): Obj {
  const link = (ex: unknown) => (isObject(ex) ? { ...ex, catalog_id: typeof ex.name === 'string' ? matchCatalog(ex.name) : null } : ex);
  const plan = isObject(doc.plan)
    ? { ...doc.plan, days: mapArray(doc.plan.days, (day) => (isObject(day) ? { ...day, exercises: mapArray(day.exercises, link) } : day)) }
    : doc.plan;
  const sessions = mapArray(doc.sessions, (session) =>
    isObject(session) ? { ...session, exercises: mapArray(session.exercises, link) } : session,
  );
  return { ...doc, schema_version: 9, plan, sessions };
}

/** Returns the document in the current schema; unknown input is returned unchanged for validation to reject. */
export function migrateState(raw: unknown): unknown {
  let doc = raw;
  if (isObject(doc) && doc.schema_version === 1) doc = v1ToV2(doc);
  if (isObject(doc) && doc.schema_version === 2) doc = v2ToV3(doc);
  if (isObject(doc) && doc.schema_version === 3) doc = v3ToV4(doc);
  if (isObject(doc) && doc.schema_version === 4) doc = v4ToV5(doc);
  if (isObject(doc) && doc.schema_version === 5) doc = v5ToV6(doc);
  if (isObject(doc) && doc.schema_version === 6) doc = v6ToV7(doc);
  if (isObject(doc) && doc.schema_version === 7) doc = v7ToV8(doc);
  if (isObject(doc) && doc.schema_version === 8) doc = v8ToV9(doc);
  return doc;
}
