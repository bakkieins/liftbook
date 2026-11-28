// Upgrades stored documents and backups from earlier schema versions (spec: data-safety, design D4).
// Works on untrusted JSON; validation of the result is done by isAppState.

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

/** Returns the document in the current schema; unknown input is returned unchanged for validation to reject. */
export function migrateState(raw: unknown): unknown {
  if (!isObject(raw)) return raw;
  if (raw.schema_version === 1) return v1ToV2(raw);
  return raw;
}
