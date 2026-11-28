// Weight units (spec: weight-units, design U1, U3). Storage is always kilograms; conversion only at the edges. Pure.
import { formatWeightKg, parseWeightKg } from './parse';
import type { AppState, WeightUnit } from './types';

export type { WeightUnit };
export const WEIGHT_UNITS: readonly WeightUnit[] = ['kg', 'lb'];

/** Exact international avoirdupois pound. */
export const KG_PER_LB = 0.45359237;

export const toKg = (value: number, unit: WeightUnit): number => (unit === 'kg' ? value : value * KG_PER_LB);
export const fromKg = (kg: number, unit: WeightUnit): number => (unit === 'kg' ? kg : kg / KG_PER_LB);

/** Number without unit label: kg up to 3 decimals (as before), lb up to 2; empty for null. */
export function formatWeight(kg: number | null, unit: WeightUnit): string {
  if (kg === null) return '';
  if (unit === 'kg') return formatWeightKg(kg);
  return String(Math.round(fromKg(kg, 'lb') * 100) / 100);
}

/** "2,205 lb": whole units with thousands separators and the label. */
export function formatVolume(kg: number, unit: WeightUnit): string {
  return `${Math.round(fromKg(kg, unit)).toLocaleString('en-US')} ${unit}`;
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
