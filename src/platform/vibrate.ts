// Vibration at the end of rest where supported (design A5). iOS Safari has no navigator.vibrate.

const PATTERN_MS = [200, 100, 200];

type VibrateTarget = { vibrate?: (pattern: number[]) => boolean };

/** Returns true when a vibration was requested; never throws. */
export function vibrateRestOver(target: VibrateTarget | undefined = typeof navigator === 'undefined' ? undefined : navigator): boolean {
  if (!target || typeof target.vibrate !== 'function') return false;
  try {
    return target.vibrate(PATTERN_MS);
  } catch {
    return false;
  }
}
