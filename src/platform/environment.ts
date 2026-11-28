// Install and storage-persistence status (spec: data-safety, persistence warnings).

export interface StorageStatus {
  standalone: boolean;
  persisted: boolean;
}

export function isStandalone(): boolean {
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return iosStandalone || window.matchMedia('(display-mode: standalone)').matches;
}

export async function requestPersistence(): Promise<StorageStatus> {
  const standalone = isStandalone();
  let persisted = false;
  try {
    if (navigator.storage?.persisted) persisted = await navigator.storage.persisted();
    if (!persisted && navigator.storage?.persist) persisted = await navigator.storage.persist();
  } catch (error) {
    console.warn('[liftbook] persistence request failed', error);
  }
  return { standalone, persisted };
}

/** localStorage, or null if the browser blocks it (e.g. some private modes). */
export function browserStorage(): Storage | null {
  try {
    const probe = '__liftbook_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    return null;
  }
}
