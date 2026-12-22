// Exercise picker sheet (design E5 of add-exercise-to-workout): optional scope switch, plan exercises by day,
// new name, optional remove action. Used to swap an exercise and to add one to a running or past workout.
import { useState } from 'preact/hooks';
import type { SwapCandidates, SwapScope, SwapTarget } from '../domain/swap';
import type { ErrorCode } from '../domain/types';
import { strings } from './strings';

export interface ExerciseSheetProps {
  title: string;
  /** Label of the scope switch; no switch when null (past workouts). */
  scopeLabel: string | null;
  /** Exercises for the same main muscle, listed first (swap only). */
  sameMuscle?: SwapCandidates['exercises'];
  candidates: SwapCandidates[];
  /** Returns an error code, or null when the pick was applied. */
  onPick: (target: SwapTarget, scope: SwapScope) => ErrorCode | null;
  /** Destructive action at the bottom (remove from this workout), shown when given. */
  remove?: { label: string; onRemove: () => void };
  onClose: () => void;
}

export function ExerciseSheet({ title, scopeLabel, sameMuscle = [], candidates, onPick, remove, onClose }: ExerciseSheetProps) {
  const X = strings.swap;
  const [scope, setScope] = useState<SwapScope>('today');
  const [newName, setNewName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const pick = (target: SwapTarget) => {
    const code = onPick(target, scope);
    if (code) setError(strings.errors[code]);
    else onClose();
  };

  const group = (key: string, heading: string, exercises: SwapCandidates['exercises']) => (
    <div key={key}>
      <p class="muted day-label">{heading}</p>
      {exercises.map((e) => (
        <button key={e.id} class="btn swap-option" onClick={() => pick({ kind: 'planned', exercise_id: e.id })}>
          {e.name}
        </button>
      ))}
    </div>
  );

  return (
    <div class="modal-backdrop" onClick={onClose}>
      <div class="modal swap-sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <h2>{title}</h2>
        {scopeLabel && (
          <div class="segmented" role="radiogroup" aria-label={scopeLabel}>
            {(['today', 'plan'] as const).map((s) => (
              <button key={s} role="radio" aria-checked={scope === s} class={scope === s ? 'active' : ''} onClick={() => setScope(s)}>
                {X.scopes[s]}
              </button>
            ))}
          </div>
        )}
        {/* Only this part scrolls, so title, scope and cancel stay visible (design P3 of polish-ui). */}
        <div class="sheet-body">
          <div class="swap-list">
            {sameMuscle.length > 0 && group('same-muscle', X.sameMuscle, sameMuscle)}
            {candidates.map((day) => group(day.day_id, day.day_name, day.exercises))}
            {candidates.length === 0 && sameMuscle.length === 0 && <p class="muted">{X.noCandidates}</p>}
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
              onKeyDown={(e) => e.key === 'Enter' && pick({ kind: 'new', name: newName })}
            />
            <button class="btn" onClick={() => pick({ kind: 'new', name: newName })}>
              {X.use}
            </button>
          </div>
          {error && <p class="error-text">{error}</p>}
          {remove && (
            <button
              class="btn btn-danger-outline"
              onClick={() => {
                onClose();
                remove.onRemove();
              }}
            >
              {remove.label}
            </button>
          )}
        </div>
        <button class="btn btn-ghost" onClick={onClose}>
          {strings.confirm.cancel}
        </button>
      </div>
    </div>
  );
}
