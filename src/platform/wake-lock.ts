// Keeps the screen awake while a session runs (design D8). Re-acquired after the page becomes visible.

let wanted = false;
let sentinel: WakeLockSentinel | null = null;

async function acquire(): Promise<void> {
  if (!wanted || sentinel || document.visibilityState !== 'visible' || !('wakeLock' in navigator)) return;
  try {
    sentinel = await navigator.wakeLock.request('screen');
    console.info('[liftbook] wake lock acquired');
    sentinel.addEventListener('release', () => {
      sentinel = null;
      console.info('[liftbook] wake lock released');
    });
  } catch (error) {
    console.warn('[liftbook] wake lock failed', error);
  }
}

function release(): void {
  void sentinel?.release();
  sentinel = null;
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') void acquire();
});

export function setWakeLockWanted(value: boolean): void {
  if (value === wanted) return;
  wanted = value;
  if (wanted) void acquire();
  else release();
}

export const wakeLockSupported = (): boolean => 'wakeLock' in navigator;
