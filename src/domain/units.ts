// Weight units (spec: weight-units, design U1, U3). Storage is always kilograms; conversion only at the edges. Pure.
import { formatWeightKg, parseWeightKg } from './parse';
import { runningSession } from './session';
import { type AppState, fail, type Id, ok, type Result, type WeightUnit } from './types';

export type { WeightUnit };
export const WEIGHT_UNITS: readonly WeightUnit[] = ['kg', 'lb'];

/** Exact international avoirdupois pound. */
export const KG_PER_LB = 0.45359237;

export const toKg = (value: number, unit: WeightUnit): number => (unit === 'kg' ? value : value * KG_PER_LB);
export const fromKg = (kg: number, unit: WeightUnit): number => (unit === 'kg' ? kg : kg / KG_PER_LB);

/**
 * Number without unit label: kg up to 3 decimals (as before), lb up to 2; empty for null.
 * `decimal` is the separator of the display language (design L3 of add-profile-language).
 */
export function formatWeight(kg: number | null, unit: WeightUnit, decimal: '.' | ',' = '.'): string {
  if (kg === null) return '';
  const text = unit === 'kg' ? formatWeightKg(kg) : String(Math.round(fromKg(kg, 'lb') * 100) / 100);
  return decimal === '.' ? text : text.replace('.', decimal);
}

/** "2,205 lb" ("2.205 lb" in de-DE): whole units with thousands separators and the label. */
export function formatVolume(kg: number, unit: WeightUnit, locale = 'en-US'): string {
  return `${Math.round(fromKg(kg, unit)).toLocaleString(locale)} ${unit}`;
}

/**
 * Turns weight input in the chosen unit into domain input in kilograms.
 * kg: unchanged. lb: a number in kilograms, null for empty, or the original text when invalid
 * so the domain rejects it with `invalid_weight`.
 */
export function weightInput(text: string, unit: WeightUnit): string | number | null {
  if (unit === 'kg') return text;
  const parsed = parseWeightKg(text);
  if (!parsed.ok) return text;
  return parsed.value === null ? null : toKg(parsed.value, 'lb');
}

/** Sets the weight unit; stored weights are not touched (spec: Switching the unit keeps data). */
export function setWeightUnit(state: AppState, unit: WeightUnit): AppState {
  return { ...state, settings: { ...state.settings, weight_unit: unit } };
}

/** Display unit of one exercise: its own unit, or the app unit (design X2 of add-exercise-weight-unit). */
export function exerciseUnit(override: WeightUnit | null | undefined, settings: { weight_unit: WeightUnit }): WeightUnit {
  return override ?? settings.weight_unit;
}

/**
 * Switches one exercise of the running workout to `unit` and remembers it in the plan (design X3).
 * Equal to the app unit → stored as null (follows the app unit). Not in the plan → this workout only.
 */
export function setExerciseUnit(state: AppState, exerciseId: Id, unit: WeightUnit): Result {
  const session = runningSession(state);
  if (!session) return fail('no_running_session');
  if (!session.exercises.some((e) => e.exercise_id === exerciseId)) return fail('not_found');
  const value = unit === state.settings.weight_unit ? null : unit;
  const sessions = state.sessions.map((s) =>
    s.id === session.id
      ? { ...s, exercises: s.exercises.map((e) => (e.exercise_id === exerciseId ? { ...e, weight_unit: value } : e)) }
      : s,
  );
  const days = state.plan.days.map((d) =>
    d.exercises.some((e) => e.id === exerciseId)
      ? { ...d, exercises: d.exercises.map((e) => (e.id === exerciseId ? { ...e, weight_unit: value } : e)) }
      : d,
  );
  return ok({ ...state, sessions, plan: { ...state.plan, days } });
}
