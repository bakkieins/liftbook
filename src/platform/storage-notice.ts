// Which storage notice to show (spec: data-safety, "Persistence warnings"). Pure, unit-tested.
import type { StorageStatus } from './environment';

export type StorageNotice =
  /** Banner: running in a browser tab, data subject to Safari's 7-day deletion. */
  | 'banner_not_installed'
  /** Calm line on the Data screen: installed, saved on device, persistence not granted. */
  | 'info_not_persisted'
  | null;

export function storageNotice(status: StorageStatus | null): StorageNotice {
  if (!status) return null;
  if (!status.standalone) return 'banner_not_installed';
  if (!status.persisted) return 'info_not_persisted';
  return null;
}
