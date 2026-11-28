// Persists the app state document synchronously (design D3). Never silently drops data.
import { isAppState } from '../domain/backup';
import { migrateState } from '../domain/migrate';
import { type AppState, emptyState } from '../domain/types';

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** Key name is fixed; the schema version lives inside the document. */
export const STATE_KEY = 'liftbook_state_v1';
export const CORRUPT_KEY_PREFIX = 'liftbook_state_corrupt_';
export const SIZE_WARNING_BYTES = 3 * 1024 * 1024;

export type LoadResult =
  | { status: 'empty'; state: AppState }
  | { status: 'loaded'; state: AppState }
  /** Stored data was unreadable; it was copied to `preserved_key` and an empty state is used. */
  | { status: 'corrupt'; state: AppState; preserved_key: string | null };

export function loadState(storage: KeyValueStorage, now: number = Date.now()): LoadResult {
  const raw = storage.getItem(STATE_KEY);
  if (raw === null) return { status: 'empty', state: emptyState() };
  try {
    const parsed = migrateState(JSON.parse(raw));
    if (isAppState(parsed)) return { status: 'loaded', state: parsed };
  } catch {
    // fall through to preserve the raw value
  }
  const key = `${CORRUPT_KEY_PREFIX}${now}`;
  try {
    storage.setItem(key, raw);
    return { status: 'corrupt', state: emptyState(), preserved_key: key };
  } catch {
    return { status: 'corrupt', state: emptyState(), preserved_key: null };
  }
}

export type SaveResult = { ok: true; size_bytes: number; near_limit: boolean } | { ok: false };

export function saveState(storage: KeyValueStorage, state: AppState): SaveResult {
  const text = JSON.stringify(state);
  try {
    storage.setItem(STATE_KEY, text);
  } catch {
    return { ok: false };
  }
  // UTF-16 in browsers; string length * 2 is a safe upper bound for the quota.
  const size_bytes = text.length * 2;
  return { ok: true, size_bytes, near_limit: size_bytes >= SIZE_WARNING_BYTES };
}
