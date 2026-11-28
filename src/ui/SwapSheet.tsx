// Swap sheet (spec: exercise-swap, design W5): scope switch, plan exercises by day, new name.
import { useState } from 'preact/hooks';
import { type SwapScope, type SwapTarget, swapCandidates, swapExercise } from '../domain/swap';
import type { Id } from '../domain/types';
import type { Store } from './store';
import { strings } from './strings';

const X = strings.swap;

export function SwapSheet({ store, exerciseId, name, onClose }: { store: Store; exerciseId: Id; name: string; onClose: () => void }) {
  const [scope, setScope] = useState<SwapScope>('today');
  const [newName, setNewName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const candidates = swapCandidates(store.state);

  const swap = (target: SwapTarget) => {
    const code = store.run((s) => swapExercise(s, exerciseId, target, scope));
    if (code) setError(strings.errors[code]);
    else onClose();
  };

  return (
    <div class="modal-backdrop" onClick={onClose}>
      <div class="modal swap-sheet" role="dialog" aria-modal="true" aria-label={X.title(name)} onClick={(e) => e.stopPropagation()}>
        <h2>{X.title(name)}</h2>
        <div class="segmented" role="radiogroup" aria-label={X.scope}>
          {(['today', 'plan'] as const).map((s) => (
            <button key={s} role="radio" aria-checked={scope === s} class={scope === s ? 'active' : ''} onClick={() => setScope(s)}>
              {X.scopes[s]}
            </button>
          ))}
        </div>
        <div class="swap-list">
          {candidates.map((day) => (
            <div key={day.day_id}>
              <p class="muted day-label">{day.day_name}</p>
              {day.exercises.map((e) => (
                <button key={e.id} class="btn swap-option" onClick={() => swap({ kind: 'planned', exercise_id: e.id })}>
                  {e.name}
                </button>
              ))}
            </div>
          ))}
          {candidates.length === 0 && <p class="muted">{X.noCandidates}</p>}
        </div>
        <div class="row">
          <input
            class="field grow"
            type="text"
            autoComplete="off"
            placeholder={X.newName}
            aria-label={X.newName}
            value={newName}
            onInput={(e) => setNewName((e.target as HTMLInputElement).value)}
            onKeyDown={(e) => e.key === 'Enter' && swap({ kind: 'new', name: newName })}
          />
          <button class="btn" onClick={() => swap({ kind: 'new', name: newName })}>
            {X.use}
          </button>
        </div>
        {error && <p class="error-text">{error}</p>}
        <button class="btn btn-ghost" onClick={onClose}>
          {strings.confirm.cancel}
        </button>
      </div>
    </div>
  );
}
