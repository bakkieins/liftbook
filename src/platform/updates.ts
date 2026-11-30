// Service worker updates (spec: app-shell, design F2 of fix-startup-and-rest-sound).
// A new version is never applied in front of the user: only when the app goes to the background
// with no session running. A fully closed app picks up the waiting version on its next start.
import { registerSW } from 'virtual:pwa-register';
import { shouldApplyUpdate } from './update-policy';

export function setupUpdates(isSessionRunning: () => boolean): void {
  let pending = false;

  const updateSW = registerSW({
    onNeedRefresh() {
      pending = true;
      console.info('[liftbook] new version available; applied when the app is in the background');
    },
    onOfflineReady() {
      console.info('[liftbook] ready to work offline');
    },
  });

  document.addEventListener('visibilitychange', () => {
    const hidden = document.visibilityState === 'hidden';
    if (!shouldApplyUpdate({ pending, hidden, running: isSessionRunning() })) return;
    pending = false;
    void updateSW(true);
  });
}
