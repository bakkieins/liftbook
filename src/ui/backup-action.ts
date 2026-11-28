// Shared "save backup" action. Must be called from a tap handler: navigator.share needs user activation.
import { backupFileName, createBackup, markBackedUp, serializeBackup } from '../domain/backup';
import { type SaveOutcome, saveTextFile } from '../platform/files';
import type { Store } from './store';

export function saveBackup(store: Store): Promise<SaveOutcome> {
  const now = Date.now();
  const text = serializeBackup(createBackup(store.getState(), now));
  return saveTextFile(backupFileName(now, store.backupLabel), text).then((outcome) => {
    if (outcome !== 'cancelled') store.run((s) => markBackedUp(s, now));
    return outcome;
  });
}
