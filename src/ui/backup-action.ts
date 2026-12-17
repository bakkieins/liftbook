// Shared backup actions. Must be called from a tap handler: the share sheet and the clipboard need user activation.
import { backupFileName, createBackup, markBackedUp, serializeBackup } from '../domain/backup';
import { shortcutHandoff } from '../domain/shortcut';
import type { AppState } from '../domain/types';
import { type SaveOutcome, saveTextFile } from '../platform/files';
import { currentPlatform } from '../platform/platform';
import { runShortcut, type ShortcutOutcome } from '../platform/shortcut';
import type { Store } from './store';

export function saveBackup(store: Store): Promise<SaveOutcome> {
  const now = Date.now();
  const text = serializeBackup(createBackup(store.getState(), now));
  return saveTextFile(backupFileName(now, store.backupLabel), text).then((outcome) => {
    if (outcome !== 'cancelled') store.run((s) => markBackedUp(s, now));
    return outcome;
  });
}

/** The shortcut to export to on finish, or null; shortcuts exist only on iOS (spec: data-safety). */
export function activeShortcut(state: AppState): string | null {
  return currentPlatform() === 'ios' ? state.settings.export_shortcut : null;
}

/** Backup via clipboard plus `text` as the shortcut's input; counts as a backup only when the app left the screen (design S3). */
export function exportViaShortcut(store: Store, name: string, text: string): Promise<ShortcutOutcome> {
  const now = Date.now();
  return runShortcut(shortcutHandoff(store.getState(), name, text, now)).then((outcome) => {
    if (outcome === 'opened') store.run((s) => markBackedUp(s, now));
    return outcome;
  });
}
