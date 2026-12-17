// Export via an iOS Shortcut (spec: data-safety, design S1, S4, S5). Pure.
import { createBackup, serializeBackup } from './backup';
import { type AppState, fail, ok, type Result } from './types';

export const DEFAULT_SHORTCUT_NAME = 'Liftbook Export';

/** `null` turns shortcut export off; a name is trimmed and must not be empty. */
export function setExportShortcut(state: AppState, name: string | null): Result {
  if (name === null) return ok({ ...state, settings: { ...state.settings, export_shortcut: null } });
  const trimmed = name.trim();
  if (trimmed === '') return fail('name_required');
  return ok({ ...state, settings: { ...state.settings, export_shortcut: trimmed } });
}

export interface ShortcutHandoff {
  /** Link that starts the shortcut with `text` as its input. */
  url: string;
  /** Complete backup; goes through the clipboard because its size is unbounded (design S1). */
  clipboard_text: string;
}

export function shortcutHandoff(state: AppState, name: string, text: string, now: number): ShortcutHandoff {
  return {
    url: `shortcuts://run-shortcut?name=${encodeURIComponent(name)}&input=text&text=${encodeURIComponent(text)}`,
    clipboard_text: serializeBackup(createBackup(state, now)),
  };
}
