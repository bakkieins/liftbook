// Service worker updates are applied only while no session runs (spec: app-shell, design D8).
import { registerSW } from 'virtual:pwa-register';

const STARTUP_WINDOW_MS = 10_000;

export function setupUpdates(isSessionRunning: () => boolean): void {
  const loadedAt = Date.now();
  let pending = false;

  const updateSW = registerSW({
    onNeedRefresh() {
      pending = true;
      console.info('[liftbook] new version available');
      if (!isSessionRunning() && Date.now() - loadedAt < STARTUP_WINDOW_MS) apply();
    },
    onOfflineReady() {
      console.info('[liftbook] ready to work offline');
    },
  });

  function apply(): void {
    pending = false;
    void updateSW(true);
  }

  document.addEventListener('visibilitychange', () => {
    if (pending && document.visibilityState === 'hidden' && !isSessionRunning()) apply();
  });
}
