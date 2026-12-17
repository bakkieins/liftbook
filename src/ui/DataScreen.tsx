// Data screen (spec: data-safety): backup, restore, storage status.
import { useState } from 'preact/hooks';
import { parseBackup } from '../domain/backup';
import { dismissSession } from '../domain/session';
import { setHealthReminder } from '../domain/health';
import { LANGUAGES, setLanguage } from '../domain/language';
import { WEIGHT_UNITS, setWeightUnit } from '../domain/units';
import type { StorageStatus } from '../platform/environment';
import { readTextFile } from '../platform/files';
import { storageNotice } from '../platform/storage-notice';
import { saveBackup } from './backup-action';
import { ShortcutCard } from './ShortcutCard';
import { MediaCard } from './MediaCard';
import { type ConfirmRequest } from './common';
import { formatDate } from './format';
import { ProfilesCard } from './ProfilesCard';
import type { ProfilesApi } from './Root';
import type { Store } from './store';
import { strings } from './strings';

const D = strings.data;

export function DataScreen({
  store,
  status,
  confirm,
  profiles,
  running,
}: {
  store: Store;
  status: StorageStatus | null;
  confirm: (r: ConfirmRequest) => void;
  profiles: ProfilesApi;
  running: boolean;
}) {
  const { state, run } = store;
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const save = () => void saveBackup(store);

  const onFile = async (event: Event) => {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const parsed = parseBackup(await readTextFile(file));
    if (!parsed.ok) {
      setMessage({ kind: 'error', text: D.invalidBackup });
      return;
    }
    setMessage(null);
    confirm({
      title: D.restoreTitle,
      text: D.restoreText,
      confirmLabel: D.restoreConfirm,
      onConfirm: () => {
        // An ended session's summary is not reopened after a restore; a running one stays.
        run(() => dismissSession(parsed.value));
        setMessage({ kind: 'ok', text: D.restored });
      },
    });
  };

  return (
    <section class="screen">
      <div class="card">
        <h2>{D.backupTitle}</h2>
        <p class="muted">
          {D.lastBackup}: {state.last_backup_at ? formatDate(state.last_backup_at) : D.never}
        </p>
        <div class="stack">
          <button class="btn btn-primary" onClick={save}>
            {D.saveBackup}
          </button>
          <label class="btn file-btn">
            {D.restore}
            <input type="file" accept="application/json,.json" onChange={onFile} hidden />
          </label>
        </div>
        {message && <p class={message.kind === 'error' ? 'error-text' : 'ok-text'}>{message.text}</p>}
      </div>

      <div class="card">
        <h2>{D.settingsTitle}</h2>
        <p class="muted">{D.weightUnit}</p>
        <div class="segmented" role="radiogroup" aria-label={D.weightUnit}>
          {WEIGHT_UNITS.map((unit) => (
            <button
              key={unit}
              role="radio"
              aria-checked={state.settings.weight_unit === unit}
              class={state.settings.weight_unit === unit ? 'active' : ''}
              onClick={() => run((s) => setWeightUnit(s, unit))}
            >
              {D.unitNames[unit]}
            </button>
          ))}
        </div>
        <p class="muted">{D.language}</p>
        <div class="segmented" role="radiogroup" aria-label={D.language}>
          {LANGUAGES.map((language) => (
            <button
              key={language}
              role="radio"
              lang={language}
              aria-checked={state.settings.language === language}
              class={state.settings.language === language ? 'active' : ''}
              onClick={() => run((s) => setLanguage(s, language))}
            >
              {D.languageNames[language]}
            </button>
          ))}
        </div>
        <label class="toggle-row">
          <span class="grow">
            <strong>{D.healthReminder}</strong>
            <span class="muted">{D.healthReminderHint}</span>
          </span>
          <input
            type="checkbox"
            class="toggle"
            checked={state.settings.health_reminder}
            onChange={(e) => run((s) => setHealthReminder(s, (e.target as HTMLInputElement).checked))}
          />
        </label>
      </div>

      <ShortcutCard store={store} />
      <MediaCard store={store} confirm={confirm} />

      <ProfilesCard profiles={profiles} running={running} confirm={confirm} />

      <div class="card">
        <h2>{D.storageTitle}</h2>
        <ul class="status-list">
          <li>{D.storageUsed(Math.max(1, Math.round(store.sizeBytes / 1024)))}</li>
          {status && <li>{status.standalone ? D.installed : D.notInstalled}</li>}
          {status && status.standalone && <li>{storageNotice(status) === 'info_not_persisted' ? D.notPersisted : D.persisted}</li>}
        </ul>
      </div>
    </section>
  );
}
