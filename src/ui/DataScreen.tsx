// Data screen (spec: data-safety): backup, restore, storage status.
import { useState } from 'preact/hooks';
import { backupFileName, createBackup, markBackedUp, parseBackup, serializeBackup } from '../domain/backup';
import { dismissSession } from '../domain/session';
import type { StorageStatus } from '../platform/environment';
import { readTextFile, saveTextFile } from '../platform/files';
import { type ConfirmRequest } from './common';
import { formatDate } from './format';
import type { Store } from './store';
import { strings } from './strings';

const D = strings.data;

export function DataScreen({
  store,
  status,
  confirm,
}: {
  store: Store;
  status: StorageStatus | null;
  confirm: (r: ConfirmRequest) => void;
}) {
  const { state, run } = store;
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const save = async () => {
    const now = Date.now();
    const outcome = await saveTextFile(backupFileName(now), serializeBackup(createBackup(state, now)));
    if (outcome !== 'cancelled') run((s) => markBackedUp(s, now));
  };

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
        <h2>{D.storageTitle}</h2>
        <ul class="status-list">
          <li>{D.storageUsed(Math.max(1, Math.round(store.sizeBytes / 1024)))}</li>
          {status && <li>{status.standalone ? D.installed : D.notInstalled}</li>}
          {status && <li>{status.persisted ? D.persisted : D.notPersisted}</li>}
        </ul>
      </div>
    </section>
  );
}
