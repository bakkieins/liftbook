// Data screen card "Exercise animations" (spec: exercise-guide, design G7): import several files with a suggested
// catalog entry each, count, remove all. Media stays on this device (decision 0004).
import { useEffect, useState } from 'preact/hooks';
import { CATALOG, catalogName, matchFileName } from '../domain/catalog/catalog';
import { mediaStore } from '../platform/media-idb';
import { importMedia, isAcceptedMedia, MEDIA_ACCEPT, removeAllMedia } from '../platform/media-store';
import type { ConfirmRequest } from './common';
import type { Store } from './store';
import { strings } from './strings';

interface Row {
  file: File;
  accepted: boolean;
  catalog_id: string;
}

export function MediaCard({ store, confirm }: { store: Store; confirm: (r: ConfirmRequest) => void }) {
  const M = strings.media;
  const G = strings.guide;
  const language = store.state.settings.language;
  const [ids, setIds] = useState<string[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const reload = () => mediaStore().ids().then(setIds).catch(() => setIds([]));
  useEffect(() => void reload(), []);

  const sorted = [...CATALOG].sort((a, b) => catalogName(a, language).localeCompare(catalogName(b, language), language));

  const onPick = (input: HTMLInputElement) => {
    const files = [...(input.files ?? [])];
    input.value = '';
    setMessage(null);
    setRows(files.map((file) => ({ file, accepted: isAcceptedMedia(file), catalog_id: matchFileName(file.name) ?? '' })));
  };

  const save = async () => {
    setBusy(true);
    let saved = 0;
    let error: string | null = null;
    for (const row of rows) {
      if (!row.accepted || !row.catalog_id) continue;
      const result = await importMedia(mediaStore(), row.catalog_id, row.file, Date.now());
      if (result === 'ok') saved++;
      else {
        error = result === 'storage_full' ? G.storageFull : G.failed;
        break; // earlier media stays; stop on the first failure
      }
    }
    setBusy(false);
    setRows([]);
    await reload();
    setMessage(error ? { kind: 'error', text: `${saved ? `${M.saved(saved)} ` : ''}${error}` } : { kind: 'ok', text: M.saved(saved) });
  };

  const removeAll = () =>
    confirm({
      title: M.removeAllTitle,
      text: M.removeAllText,
      confirmLabel: M.removeAllConfirm,
      onConfirm: () => void removeAllMedia(mediaStore()).then(reload),
    });

  return (
    <div class="card">
      <h2>{M.title}</h2>
      <p class="muted">{M.text}</p>
      <p>{M.count(ids.length)}</p>

      {rows.length > 0 && (
        <div class="stack media-rows">
          {rows.map((row, i) => (
            <div key={`${row.file.name}-${i}`} class="media-row">
              <span class="media-file">{row.file.name}</span>
              {row.accepted ? (
                <>
                  <select
                    class="field"
                    aria-label={M.assign(row.file.name)}
                    value={row.catalog_id}
                    onChange={(e) => {
                      const value = (e.target as HTMLSelectElement).value;
                      setRows((all) => all.map((r, j) => (j === i ? { ...r, catalog_id: value } : r)));
                    }}
                  >
                    <option value="">{M.skip}</option>
                    {sorted.map((entry) => (
                      <option key={entry.id} value={entry.id}>
                        {catalogName(entry, language)}
                      </option>
                    ))}
                  </select>
                  {row.catalog_id && ids.includes(row.catalog_id) && <span class="muted">{M.replaces}</span>}
                </>
              ) : (
                <span class="error-text">{G.unsupported}</span>
              )}
            </div>
          ))}
          <div class="modal-actions">
            <button class="btn" onClick={() => setRows([])}>
              {strings.confirm.cancel}
            </button>
            <button class="btn btn-primary" disabled={busy || !rows.some((r) => r.accepted && r.catalog_id)} onClick={() => void save()}>
              {M.save}
            </button>
          </div>
        </div>
      )}

      {message && <p class={message.kind === 'error' ? 'error-text' : 'ok-text'}>{message.text}</p>}

      {rows.length === 0 && (
        <div class="stack">
          <label class="btn file-btn">
            {M.import}
            <input type="file" accept={MEDIA_ACCEPT} multiple hidden onChange={(e) => onPick(e.target as HTMLInputElement)} />
          </label>
          {ids.length > 0 && (
            <button class="btn btn-danger-outline" onClick={removeAll}>
              {M.removeAll}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
