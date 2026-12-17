// Hand the export to an iOS Shortcut (spec: data-safety, design S1–S3).
import type { ShortcutHandoff } from '../domain/shortcut';

export type ShortcutOutcome = 'opened' | 'not_opened' | 'clipboard_failed';

/** The app must leave the screen this fast for the hand-off to count (design S3). */
export const HANDOFF_TIMEOUT_MS = 3000;

export interface ShortcutDeps {
  writeClipboard: (text: string) => Promise<void>;
  open: (url: string) => void;
  /** Calls back once the page is hidden; returns an unsubscribe function. */
  onHidden: (cb: () => void) => () => void;
  /** Calls back after `ms`; returns a cancel function. */
  setTimer: (cb: () => void, ms: number) => () => void;
}

const browserDeps = (): ShortcutDeps => ({
  writeClipboard: (text) => navigator.clipboard.writeText(text),
  open: (url) => {
    window.location.href = url;
  },
  onHidden: (cb) => {
    const listener = () => {
      if (document.visibilityState === 'hidden') cb();
    };
    document.addEventListener('visibilitychange', listener);
    return () => document.removeEventListener('visibilitychange', listener);
  },
  setTimer: (cb, ms) => {
    const id = window.setTimeout(cb, ms);
    return () => window.clearTimeout(id);
  },
});

/**
 * Call from the tap handler before any await: the clipboard write needs the tap's user activation (design S2).
 * Never opens the link when the clipboard write fails, so the shortcut cannot save stale clipboard content.
 */
export async function runShortcut(handoff: ShortcutHandoff, deps: ShortcutDeps = browserDeps()): Promise<ShortcutOutcome> {
  try {
    await deps.writeClipboard(handoff.clipboard_text);
  } catch (error) {
    console.warn('[liftbook] clipboard write failed, shortcut not started', error);
    return 'clipboard_failed';
  }
  return new Promise<ShortcutOutcome>((resolve) => {
    let cancelTimer = () => {};
    const unsubscribe = deps.onHidden(() => {
      cancelTimer();
      unsubscribe();
      resolve('opened');
    });
    cancelTimer = deps.setTimer(() => {
      unsubscribe();
      resolve('not_opened');
    }, HANDOFF_TIMEOUT_MS);
    deps.open(handoff.url);
  });
}
