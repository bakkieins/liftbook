// "Export via Shortcut" setting on the data screen, iOS only (spec: data-safety, design S4, S6).
import { useState } from 'preact/hooks';
import { DEFAULT_SHORTCUT_NAME, setExportShortcut } from '../domain/shortcut';
import { currentPlatform } from '../platform/platform';
import type { ShortcutOutcome } from '../platform/shortcut';
import { exportViaShortcut } from './backup-action';
import { formatDate, formatTime } from './format';
import type { Store } from './store';
import { strings } from './strings';

const D = strings.data;

const OUTCOME_TEXT: Record<ShortcutOutcome, () => string> = {
  opened: () => D.shortcutOpened,
  not_opened: () => D.shortcutNotOpened,
  clipboard_failed: () => D.shortcutClipboardFailed,
};

export function ShortcutCard({ store }: { store: Store }) {
  const { state, run } = store;
  const stored = state.settings.export_shortcut;
  const [draft, setDraft] = useState(stored ?? DEFAULT_SHORTCUT_NAME);
  const [nameError, setNameError] = useState(false);
  const [outcome, setOutcome] = useState<ShortcutOutcome | null>(null);
  if (currentPlatform() !== 'ios') return null;

  const on = stored !== null;
  const toggle = (checked: boolean) => {
    setOutcome(null);
    if (!checked) {
      run((s) => setExportShortcut(s, null));
      return;
    }
    const error = run((s) => setExportShortcut(s, draft));
    if (error) {
      // Empty draft: turn on with the default name instead of refusing.
      setDraft(DEFAULT_SHORTCUT_NAME);
      run((s) => setExportShortcut(s, DEFAULT_SHORTCUT_NAME));
    }
    setNameError(false);
  };
  const commitName = (value: string) => {
    setDraft(value);
    if (!on) return;
    const error = run((s) => setExportShortcut(s, value));
    setNameError(error !== null); // the previous name stays stored
  };
  const test = () => {
    if (!stored) return;
    const now = new Date().toISOString();
    void exportViaShortcut(store, stored, D.shortcutTestText(`${formatDate(now)} ${formatTime(now)}`)).then(setOutcome);
  };

  return (
    <div class="card">
      <label class="toggle-row">
        <span class="grow">
          <strong>{D.shortcutTitle}</strong>
          <span class="muted">{D.shortcutHint}</span>
        </span>
        <input type="checkbox" class="toggle" checked={on} onChange={(e) => toggle((e.target as HTMLInputElement).checked)} />
      </label>
      {on && (
        <>
          <p class="muted">{D.shortcutName}</p>
          <input
            class={`field ${nameError ? 'invalid' : ''}`}
            type="text"
            value={draft}
            autocomplete="off"
            onChange={(e) => commitName((e.target as HTMLInputElement).value)}
          />
          {nameError && <p class="error-text">{D.shortcutNameRequired}</p>}
          <p>
            <strong>{D.shortcutStepsTitle}</strong>
          </p>
          <ol class="steps">
            {D.shortcutSteps(stored ?? draft).map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p class="muted">{D.shortcutClipboardNote}</p>
          <button class="btn" onClick={test}>
            {D.shortcutTest}
          </button>
          {outcome && <p class={outcome === 'opened' ? 'ok-text' : 'error-text'}>{OUTCOME_TEXT[outcome]()}</p>}
        </>
      )}
    </div>
  );
}
