// Parsing of user input. Weight accepts "." or "," (iOS German keypad shows ",").

export type Parsed<T> = { ok: true; value: T } | { ok: false };

/** Empty -> null; non-negative decimal number otherwise. */
export function parseWeightKg(input: string | number | null): Parsed<number | null> {
  if (input === null) return { ok: true, value: null };
  if (typeof input === 'number') return Number.isFinite(input) && input >= 0 ? { ok: true, value: input } : { ok: false };
  const text = input.trim().replace(',', '.');
  if (text === '') return { ok: true, value: null };
  if (!/^\d+(\.\d+)?$|^\.\d+$/.test(text)) return { ok: false };
  return { ok: true, value: Number(text) };
}

/** Empty -> null; whole number >= 0 otherwise. */
export function parseWholeOrNull(input: string | number | null): Parsed<number | null> {
  if (input === null) return { ok: true, value: null };
  if (typeof input === 'number') return Number.isInteger(input) && input >= 0 ? { ok: true, value: input } : { ok: false };
  const text = input.trim();
  if (text === '') return { ok: true, value: null };
  if (!/^\d+$/.test(text)) return { ok: false };
  return { ok: true, value: Number(text) };
}

/** Display a weight with a decimal point, without trailing zeros. */
export function formatWeightKg(value: number | null): string {
  if (value === null) return '';
  return String(Math.round(value * 1000) / 1000);
}
