// App state document (schema_version 6). See openspec design D4.
// Timestamps are ISO 8601 strings; durations carry their unit in the key.

export type Id = string;

export interface PlannedExercise {
  id: Id;
  name: string;
  rest_s: number;
  start_sets: number;
  /** Both null, or both set with min <= max; a single target has min = max. */
  target_reps_min: number | null;
  target_reps_max: number | null;
  start_weight_kg: number | null;
  /** Own display unit of this exercise; null follows the app unit (design X1 of add-exercise-weight-unit). */
  weight_unit: WeightUnit | null;
  /** Link to an exercise catalog entry; null = not linked (spec: exercise-guide, design G2). */
  catalog_id: string | null;
}

export interface TrainingDay {
  id: Id;
  name: string;
  exercises: PlannedExercise[];
}

export interface Plan {
  days: TrainingDay[];
}

export interface SetEntry {
  id: Id;
  weight_kg: number | null;
  reps: number | null;
  completed_at: string | null;
}

export interface SessionExercise {
  exercise_id: Id;
  name: string;
  rest_s: number;
  /** Starting sets from the plan at session start (null for sessions before schema 3). */
  target_sets: number | null;
  /** Target reps from the plan at session start (null for sessions from schema 1). */
  target_reps_min: number | null;
  target_reps_max: number | null;
  /** Snapshot of the plan exercise's unit; null follows the app unit. */
  weight_unit: WeightUnit | null;
  /** Snapshot of the catalog link; null = not linked. */
  catalog_id: string | null;
  sets: SetEntry[];
}

export type EndReason = 'user' | 'auto';

export interface Session {
  id: Id;
  day_id: Id;
  day_name: string;
  started_at: string;
  ended_at: string | null;
  end_reason: EndReason | null;
  exercises: SessionExercise[];
}

export interface RestState {
  started_at: string;
  duration_s: number;
}

export type WeightUnit = 'kg' | 'lb';

/** Display language of a profile (spec: localization). */
export type Language = 'en' | 'de';
export const LANGUAGES: readonly Language[] = ['en', 'de'];

/** User preferences (design U2); moves into each profile's document with profiles. */
export interface Settings {
  weight_unit: WeightUnit;
  /** Remind to start/stop strength training in Google Health (spec: health-handoff). */
  health_reminder: boolean;
  /** Display language of this profile (spec: localization). */
  language: Language;
  /** Name of the iOS Shortcut that receives the export on finish; null = off (spec: data-safety, design S4). */
  export_shortcut: string | null;
}

export const DEFAULT_SETTINGS: Settings = { weight_unit: 'kg', health_reminder: false, language: 'en', export_shortcut: null };

export const SCHEMA_VERSION = 9;

export interface AppState {
  schema_version: typeof SCHEMA_VERSION;
  plan: Plan;
  sessions: Session[];
  /** Session shown on the workout screen: running, or just ended (summary). */
  active_session_id: Id | null;
  rest: RestState | null;
  last_backup_at: string | null;
  settings: Settings;
}

export type ErrorCode =
  | 'name_required'
  | 'invalid_rest'
  | 'invalid_sets'
  | 'invalid_reps'
  | 'invalid_weight'
  | 'not_found'
  | 'no_days'
  | 'session_running'
  | 'no_running_session'
  | 'confirm_required'
  | 'invalid_backup'
  | 'invalid_time'
  | 'reopen_expired'
  | 'name_taken'
  | 'profile_active'
  | 'switch_blocked'
  | 'not_in_plan'
  | 'plan_not_empty';

export type Result<T = AppState> = { ok: true; value: T } | { ok: false; error: ErrorCode };

export const ok = <T>(value: T): Result<T> => ({ ok: true, value });
export const fail = <T = AppState>(error: ErrorCode): Result<T> => ({ ok: false, error });

export type NewId = () => Id;
export const defaultNewId: NewId = () => crypto.randomUUID();

export const DEFAULT_REST_S = 90;
export const DEFAULT_START_SETS = 3;
export const AUTO_END_AFTER_MS = 10 * 60 * 1000;

export function emptyState(): AppState {
  return {
    schema_version: SCHEMA_VERSION,
    plan: { days: [] },
    sessions: [],
    active_session_id: null,
    rest: null,
    last_backup_at: null,
    settings: { ...DEFAULT_SETTINGS },
  };
}

export const iso = (ms: number): string => new Date(ms).toISOString();
export const ms = (isoString: string): number => Date.parse(isoString);
