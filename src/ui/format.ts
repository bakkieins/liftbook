// Display formatting for durations, dates, weights and volume in the current language (design L3).
import type { TextFormatters } from '../domain/export';
import { decimalOf, LOCALES } from '../domain/language';
import { formatVolume, formatWeight, type WeightUnit } from '../domain/units';
import { currentLanguage, strings } from './strings';

/** Locale of the current language for dates and numbers. */
export const locale = () => LOCALES[currentLanguage()];

const pad = (n: number) => String(n).padStart(2, '0');

/** 75 -> "1:15", 3725 -> "1:02:05" */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
}

/** Duration for summaries: "68 min" or "1 h 08 min" */
export function formatDuration(ms: number): string {
  const minutes = Math.round(ms / 60_000);
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${pad(minutes % 60)} min`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

/** "15 Jan" for chart axes and read-outs. */
export function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
}

/** 24-hour local time, e.g. "18:02" */
export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
}

/** Weight number without unit label, with the language's decimal separator. */
export const weightText = (kg: number | null, unit: WeightUnit): string => formatWeight(kg, unit, decimalOf(currentLanguage()));

/** Volume with thousands separators of the language and the unit label. */
export const volumeText = (kg: number, unit: WeightUnit): string => formatVolume(kg, unit, locale());

/** Formatters for the Notes summary in the current language. */
export const summaryFormatters = (): TextFormatters => ({
  date: formatDate,
  time: formatTime,
  duration: formatDuration,
  sets: (n) => strings.history.sets(n),
  weight: (kg, unit) => weightText(kg, unit),
  volume: volumeText,
  skipped: (names) => strings.export.skipped(names),
});
