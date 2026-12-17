// Backup export/restore and state validation (spec: data-safety). Pure functions.
import { migrateState } from './migrate';
import { type AppState, fail, iso, ok, type Result, SCHEMA_VERSION } from './types';

export const BACKUP_FORMAT = 'liftbook-backup';

export interface Backup {
  format: typeof BACKUP_FORMAT;
  schema_version: typeof SCHEMA_VERSION;
  exported_at: string;
  data: AppState;
}

export function createBackup(state: AppState, now: number): Backup {
  return { format: BACKUP_FORMAT, schema_version: SCHEMA_VERSION, exported_at: iso(now), data: state };
}

export function serializeBackup(backup: Backup): string {
  return `${JSON.stringify(backup, null, 2)}\n`;
}

/** File name with the device's local date, e.g. liftbook-backup-2026-11-28.json */
/** With a profile label (two or more profiles, design P6) the name tells whose backup it is. */
export function backupFileName(now: number, profileLabel: string | null = null): string {
  const d = new Date(now);
  const pad = (n: number) => String(n).padStart(2, '0');
  const slug = profileLabel
    ?.normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const label = slug ? `${slug}-` : '';
  return `liftbook-backup-${label}${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.json`;
}

export function markBackedUp(state: AppState, now: number): AppState {
  return { ...state, last_backup_at: iso(now) };
}

export function parseBackup(text: string): Result<AppState> {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return fail('invalid_backup');
  }
  if (!isObject(raw) || raw.format !== BACKUP_FORMAT) return fail('invalid_backup');
  const version = raw.schema_version;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1 || version > SCHEMA_VERSION) {
    return fail('invalid_backup');
  }
  const data = migrateState(raw.data);
  if (!isAppState(data)) return fail('invalid_backup');
  return ok(data);
}

/** Replace all data with the backup, but only when confirmed. Invalid files change nothing. */
export function restoreBackup(state: AppState, text: string, confirmed: boolean): Result<AppState> {
  const parsed = parseBackup(text);
  if (!parsed.ok) return parsed;
  return ok(confirmed ? parsed.value : state);
}

// ---- structural validation ----

type Obj = Record<string, unknown>;
const isObject = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const isString = (v: unknown): v is string => typeof v === 'string';
const isTimestamp = (v: unknown): boolean => isString(v) && !Number.isNaN(Date.parse(v));
const isNullableTimestamp = (v: unknown): boolean => v === null || isTimestamp(v);
const isWhole = (v: unknown): boolean => typeof v === 'number' && Number.isInteger(v) && v >= 0;
const isNullableWhole = (v: unknown): boolean => v === null || isWhole(v);
const isNullableWeight = (v: unknown): boolean => v === null || (typeof v === 'number' && Number.isFinite(v) && v >= 0);
const isArrayOf = (v: unknown, check: (x: unknown) => boolean): boolean => Array.isArray(v) && v.every(check);

const isRepTarget = (min: unknown, max: unknown): boolean =>
  (min === null && max === null) || (isWhole(min) && isWhole(max) && (min as number) <= (max as number));

const isNullableUnit = (v: unknown): boolean => v === null || v === 'kg' || v === 'lb';
const isCatalogLink = (v: unknown): boolean => v === null || (isString(v) && v !== '');

const isPlannedExercise = (v: unknown): boolean =>
  isObject(v) &&
  isString(v.id) &&
  isString(v.name) &&
  isWhole(v.rest_s) &&
  isWhole(v.start_sets) &&
  isRepTarget(v.target_reps_min, v.target_reps_max) &&
  isNullableWeight(v.start_weight_kg) &&
  isNullableUnit(v.weight_unit) &&
  isCatalogLink(v.catalog_id);

const isDay = (v: unknown): boolean =>
  isObject(v) && isString(v.id) && isString(v.name) && isArrayOf(v.exercises, isPlannedExercise);

const isSet = (v: unknown): boolean =>
  isObject(v) && isString(v.id) && isNullableWeight(v.weight_kg) && isNullableWhole(v.reps) && isNullableTimestamp(v.completed_at);

const isSessionExercise = (v: unknown): boolean =>
  isObject(v) &&
  isString(v.exercise_id) &&
  isString(v.name) &&
  isWhole(v.rest_s) &&
  isNullableWhole(v.target_sets) &&
  isRepTarget(v.target_reps_min, v.target_reps_max) &&
  isNullableUnit(v.weight_unit) &&
  isCatalogLink(v.catalog_id) &&
  isArrayOf(v.sets, isSet);

const isSession = (v: unknown): boolean =>
  isObject(v) &&
  isString(v.id) &&
  isString(v.day_id) &&
  isString(v.day_name) &&
  isTimestamp(v.started_at) &&
  isNullableTimestamp(v.ended_at) &&
  (v.end_reason === null || v.end_reason === 'user' || v.end_reason === 'auto') &&
  isArrayOf(v.exercises, isSessionExercise);

const isRest = (v: unknown): boolean =>
  v === null || (isObject(v) && isTimestamp(v.started_at) && typeof v.duration_s === 'number' && v.duration_s >= 0);

const isSettings = (v: unknown): boolean =>
  isObject(v) && (v.weight_unit === 'kg' || v.weight_unit === 'lb') &&
  typeof v.health_reminder === 'boolean' &&
  (v.language === 'en' || v.language === 'de') &&
  (v.export_shortcut === null || (typeof v.export_shortcut === 'string' && v.export_shortcut.trim() !== ''));

export function isAppState(v: unknown): v is AppState {
  return (
    isObject(v) &&
    v.schema_version === SCHEMA_VERSION &&
    isObject(v.plan) &&
    isArrayOf(v.plan.days, isDay) &&
    isArrayOf(v.sessions, isSession) &&
    (v.active_session_id === null || isString(v.active_session_id)) &&
    isRest(v.rest) &&
    isNullableTimestamp(v.last_backup_at) &&
    isSettings(v.settings)
  );
}
