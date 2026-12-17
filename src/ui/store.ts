// App store: holds the state, saves synchronously after every change (design D3), exposes `run`.
import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { applyAutoEnd } from '../domain/session';
import { deviceLanguage } from '../domain/language';
import { type AppState, emptyState, type ErrorCode, type Result } from '../domain/types';
import { browserStorage } from '../platform/environment';
import { loadState, saveState } from '../storage/local-store';

export type Action = (state: AppState, now: number) => Result | AppState;

export interface Store {
  state: AppState;
  /** Applies an action and saves. Returns the error code if the action was rejected. */
  run: (action: Action) => ErrorCode | null;
  /** Latest state, including changes made earlier in the same tap handler. */
  getState: () => AppState;
  saveFailed: boolean;
  nearLimit: boolean;
  corrupt: boolean;
  sizeBytes: number;
  /** Profile name for backup file names when there are two or more profiles (design P6). */
  backupLabel: string | null;
}

function initial(key: string) {
  const storage = browserStorage();
  if (!storage) return { storage, state: emptyState(), corrupt: false };
  const preferred = typeof navigator === 'undefined' ? [] : navigator.languages?.length ? navigator.languages : [navigator.language];
  const loaded = loadState(storage, Date.now(), key, deviceLanguage(preferred));
  return { storage, state: loaded.state, corrupt: loaded.status === 'corrupt' };
}

/** Store of one profile's document under `key` (the app remounts on a profile switch). */
export function useStore(key: string, backupLabel: string | null = null): Store {
  const [boot] = useState(() => initial(key));
  const [state, setState] = useState<AppState>(boot.state);
  const [saveFailed, setSaveFailed] = useState(boot.storage === null);
  const [nearLimit, setNearLimit] = useState(false);
  const [sizeBytes, setSizeBytes] = useState(0);
  const ref = useRef(state);

  const commit = useCallback(
    (next: AppState) => {
      if (next === ref.current) return;
      ref.current = next;
      if (boot.storage) {
        const saved = saveState(boot.storage, next, key);
        setSaveFailed(!saved.ok);
        if (saved.ok) {
          setNearLimit(saved.near_limit);
          setSizeBytes(saved.size_bytes);
        }
      }
      setState(next);
    },
    [boot.storage, key],
  );

  const run = useCallback(
    (action: Action): ErrorCode | null => {
      const result = action(ref.current, Date.now());
      if ('ok' in result) {
        if (!result.ok) return result.error;
        commit(result.value);
      } else {
        commit(result);
      }
      return null;
    },
    [commit],
  );

  // Auto-end stale sessions on start, when returning to the app and every 30 s.
  useEffect(() => {
    const check = () => run((s, now) => applyAutoEnd(s, now));
    check();
    const timer = setInterval(check, 30_000);
    const onVisible = () => document.visibilityState === 'visible' && check();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [run]);

  // Report size once on start.
  useEffect(() => {
    setSizeBytes(JSON.stringify(ref.current).length * 2);
  }, []);

  const getState = useCallback(() => ref.current, []);

  return { state, run, getState, saveFailed, nearLimit, corrupt: boot.corrupt, sizeBytes, backupLabel };
}

/** Re-renders every second while `active`. */
export function useNow(active: boolean): number {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    const onVisible = () => setNow(Date.now());
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [active]);
  return now;
}
