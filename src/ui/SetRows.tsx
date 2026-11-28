// Set rows "reps × weight kg" with check and remove, plus "+ Set". Shared by live workouts and the history.
import { formatWeightKg } from '../domain/parse';
import type { SessionExercise } from '../domain/types';
import { Field } from './common';
import { strings } from './strings';

const W = strings.workout;

export interface SetHandlers {
  /** Return true when the value was accepted. */
  update: (setId: string, input: { reps?: string; weight_kg?: string }) => boolean;
  toggle: (setId: string, done: boolean) => void;
  remove: (setId: string) => void;
  add: () => void;
}

export function SetRows({
  exercise,
  currentSetId,
  on,
  readOnly = false,
}: {
  exercise: SessionExercise;
  currentSetId?: string | null;
  on: SetHandlers;
  readOnly?: boolean;
}) {
  if (readOnly) {
    return (
      <div class="sets">
        {exercise.sets.map((set, index) => (
          <div key={set.id} class={`set-row read-only ${set.completed_at ? 'done' : ''}`}>
            <span class="set-index">{index + 1}</span>
            <span class="value reps">{set.reps ?? '–'}</span>
            <span class="times">×</span>
            <span class="value weight">{set.weight_kg === null ? '–' : formatWeightKg(set.weight_kg)}</span>
            <span class="unit">{W.kg}</span>
            <span class={`check ${set.completed_at ? 'checked' : ''}`} aria-label={set.completed_at ? W.done : W.notDone}>
              ✓
            </span>
            <span />
          </div>
        ))}
      </div>
    );
  }
  return (
    <>
      <div class="sets">
        {exercise.sets.map((set, index) => {
          const done = set.completed_at !== null;
          return (
            <div key={set.id} class={`set-row ${done ? 'done' : ''} ${set.id === currentSetId ? 'current' : ''}`}>
              <span class="set-index">{index + 1}</span>
              <Field
                class="reps"
                inputMode="numeric"
                ariaLabel={W.reps}
                value={set.reps === null ? '' : String(set.reps)}
                onCommit={(text) => on.update(set.id, { reps: text })}
              />
              <span class="times">×</span>
              <Field
                class="weight"
                inputMode="decimal"
                ariaLabel={W.kg}
                value={formatWeightKg(set.weight_kg)}
                onCommit={(text) => on.update(set.id, { weight_kg: text })}
              />
              <span class="unit">{W.kg}</span>
              <button class={`check ${done ? 'checked' : ''}`} aria-pressed={done} onClick={() => on.toggle(set.id, done)}>
                ✓
              </button>
              <button class="icon-btn remove" aria-label={W.removeSet} onClick={() => on.remove(set.id)}>
                ✕
              </button>
            </div>
          );
        })}
      </div>
      <button class="btn btn-ghost add-set" onClick={on.add}>
        {W.addSet}
      </button>
    </>
  );
}
