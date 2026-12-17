// Exercise sheet (spec: exercise-guide, design G8): demonstration, muscles, alternatives with scope,
// rename/swap/remove, "Choose exercise type" and adding or replacing the animation.
import { useRef, useState } from 'preact/hooks';
import { alternatives, type CatalogEntry, catalogName, findEntry, searchCatalog } from '../domain/catalog/catalog';
import { type LinkScope, relinkCatalog, renameToCatalog } from '../domain/catalog/link';
import type { Session, SessionExercise } from '../domain/types';
import { mediaStore } from '../platform/media-idb';
import { importMedia, MEDIA_ACCEPT } from '../platform/media-store';
import { MediaView, useMedia } from './media';
import type { Store } from './store';
import { strings } from './strings';

interface Props {
  store: Store;
  session: Session;
  exercise: SessionExercise;
  onRename: () => void;
  onSwap: () => void;
  onRemove: () => void;
  onClose: () => void;
}

export function ExerciseInfoSheet({ store, session, exercise, onRename, onSwap, onRemove, onClose }: Props) {
  const G = strings.guide;
  const language = store.state.settings.language;
  const running = session.ended_at === null;
  const entry = findEntry(exercise.catalog_id);
  const [version, setVersion] = useState(0);
  const media = useMedia(entry?.id ?? null, version);
  const [scope, setScope] = useState<LinkScope>('today');
  const [choosing, setChoosing] = useState(false);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<File | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const inWorkout = session.exercises.flatMap((e) => (e.catalog_id && e.exercise_id !== exercise.exercise_id ? [e.catalog_id] : []));
  const options = entry && running ? alternatives(entry, inWorkout) : [];

  const show = (code: string | null) => setError(code ? (strings.errors as Record<string, string>)[code] ?? code : null);
  const pickAlternative = (alt: CatalogEntry) => {
    const code = store.run((s) => renameToCatalog(s, exercise.exercise_id, alt.id, scope, language));
    show(code);
  };
  const relink = (id: string | null) => {
    const code = store.run((s) => relinkCatalog(s, exercise.exercise_id, id, scope));
    show(code);
    if (!code) {
      setChoosing(false);
      setQuery('');
    }
  };

  const save = async (file: File) => {
    if (!entry) return;
    setPending(null);
    const result = await importMedia(mediaStore(), entry.id, file, Date.now());
    if (result === 'ok') {
      setError(null);
      setVersion((v) => v + 1);
    } else setError(result === 'unsupported' ? G.unsupported : result === 'storage_full' ? G.storageFull : G.failed);
  };
  const onFile = (input: HTMLInputElement) => {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (media.record) setPending(file); // replacing asks first
    else void save(file);
  };

  const scopeSwitch = (
    <div class="segmented" role="radiogroup" aria-label={G.scope}>
      {(['today', 'plan'] as const).map((s) => (
        <button key={s} role="radio" aria-checked={scope === s} class={scope === s ? 'active' : ''} onClick={() => setScope(s)}>
          {strings.swap.scopes[s]}
        </button>
      ))}
    </div>
  );

  const results = choosing ? searchCatalog(query).slice(0, 20) : [];

  return (
    <div class="modal-backdrop" onClick={onClose}>
      <div class="modal swap-sheet guide-sheet" role="dialog" aria-modal="true" aria-label={exercise.name} onClick={(e) => e.stopPropagation()}>
        <h2>{exercise.name}</h2>

        {entry && media.record && media.url && <MediaView record={media.record} url={media.url} label={catalogName(entry, language)} />}

        {entry ? (
          <div class="guide-muscles">
            <p>
              <span class="stat-label">{G.primary}</span> <strong>{G.muscles[entry.primary_muscle]}</strong>
              <span class="muted"> · {G.equipment[entry.equipment]}</span>
            </p>
            {entry.secondary_muscles.length > 0 && (
              <p class="muted">
                {G.secondary}: {entry.secondary_muscles.map((m) => G.muscles[m]).join(', ')}
              </p>
            )}
            {catalogName(entry, language) !== exercise.name && <p class="muted">{catalogName(entry, language)}</p>}
          </div>
        ) : (
          <p class="muted">{G.notLinked}</p>
        )}

        {entry && (
          <>
            <input ref={fileInput} type="file" accept={MEDIA_ACCEPT} hidden onChange={(e) => onFile(e.target as HTMLInputElement)} />
            {pending ? (
              <div class="guide-confirm">
                <p>{G.replaceAsk(pending.name)}</p>
                <div class="modal-actions">
                  <button class="btn" onClick={() => setPending(null)}>
                    {strings.confirm.cancel}
                  </button>
                  <button class="btn btn-primary" onClick={() => void save(pending)}>
                    {G.replaceConfirm}
                  </button>
                </div>
              </div>
            ) : (
              <button class={`btn ${media.record ? 'btn-ghost' : ''}`} onClick={() => fileInput.current?.click()}>
                {media.record ? G.replaceAnimation : G.addAnimation}
              </button>
            )}
          </>
        )}

        {running && (entry || choosing) && scopeSwitch}

        {running && entry && !choosing && (
          <div class="swap-list">
            <p class="muted day-label">{G.alternatives}</p>
            {options.map((alt) => (
              <button key={alt.id} class="btn swap-option" onClick={() => pickAlternative(alt)}>
                <span>{catalogName(alt, language)}</span>
                <span class="muted">· {G.equipment[alt.equipment]}</span>
              </button>
            ))}
            {options.length === 0 && <p class="muted">{G.noAlternatives}</p>}
          </div>
        )}

        {running && choosing && (
          <div class="swap-list">
            <input
              class="field"
              type="search"
              autoComplete="off"
              autoFocus
              placeholder={G.search}
              aria-label={G.search}
              value={query}
              onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
            />
            {results.map((r) => (
              <button key={r.id} class={`btn swap-option ${r.id === entry?.id ? 'active' : ''}`} onClick={() => relink(r.id)}>
                <span>{catalogName(r, language)}</span>
                <span class="muted">· {G.muscles[r.primary_muscle]}</span>
              </button>
            ))}
            {query.trim() !== '' && results.length === 0 && <p class="muted">{G.noResults}</p>}
            {entry && (
              <button class="btn btn-ghost" onClick={() => relink(null)}>
                {G.noLink}
              </button>
            )}
          </div>
        )}

        {error && <p class="error-text">{error}</p>}

        {running && (
          <div class="guide-actions">
            {!choosing && (
              <button class="btn" onClick={() => setChoosing(true)}>
                {G.chooseType}
              </button>
            )}
            <button
              class="btn"
              onClick={() => {
                onClose();
                onRename();
              }}
            >
              {G.rename}
            </button>
            <button
              class="btn"
              onClick={() => {
                onClose();
                onSwap();
              }}
            >
              {G.swap}
            </button>
            <button
              class="btn btn-danger-outline"
              onClick={() => {
                onClose();
                onRemove();
              }}
            >
              {strings.swap.remove}
            </button>
          </div>
        )}
        <button class="btn btn-ghost" onClick={onClose}>
          {G.close}
        </button>
      </div>
    </div>
  );
}
