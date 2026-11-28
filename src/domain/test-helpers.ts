// Shared helpers for domain tests.
import { expect } from 'vitest';
import type { AppState, NewId, Result } from './types';

export function unwrap<T>(result: Result<T>): T {
  if (!result.ok) throw new Error(`expected ok, got ${result.error}`);
  return result.value;
}

export function expectError<T>(result: Result<T>, error: string): void {
  expect(result.ok).toBe(false);
  if (!result.ok) expect(result.error).toBe(error);
}

export function sequentialIds(prefix = 'id'): NewId {
  let n = 0;
  return () => `${prefix}-${++n}`;
}

/** Local wall-clock helper: t('18:04:00') on a fixed date, in ms. */
export function t(time: string, date = '2026-11-28'): number {
  return Date.parse(`${date}T${time.length === 5 ? `${time}:00` : time}Z`);
}

export const dayIds = (state: AppState): string[] => state.plan.days.map((d) => d.id);
export const dayNames = (state: AppState): string[] => state.plan.days.map((d) => d.name);
