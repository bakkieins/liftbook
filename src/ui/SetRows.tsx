// Set rows "reps × weight unit" with check and remove, plus "+ Set". Shared by live workouts and the history.
import type { SessionExercise, WeightUnit } from '../domain/types';
import { weightInput } from '../domain/units';
import { Field } from './common';
import { weightText } from './format';
import { strings } from './strings';

const W = strings.workout;

export interface SetHandlers {
  /** Return true when the value was accepted. */
  update: (setId: string, input: { reps?: string; weight_kg?: string | number | null }) => boolean;
  toggle: (setId: string, done: boolean) => void;
  remove: (setId: string) => void;
  add: () => void;
}

export function SetRows({
  exercise,
  unit,
  currentSetId,
  on,
  readOnly = false,
  onToggleUnit,
}: {
  exercise: SessionExercise;
  unit: WeightUnit;
  /** When set, the unit label is a button that switches this exercise's unit. */
  onToggleUnit?: () => void;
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
            <span class="value weight">{set.weight_kg === null ? '–' : weightText(set.weight_kg, unit)}</span>
            <span class="unit">{unit}</span>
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
                ariaLabel={unit}
                value={weightText(set.weight_kg, unit)}
                onCommit={(text) => on.update(set.id, { weight_kg: weightInput(text, unit) })}
              />
              {onToggleUnit ? (
                <button class="unit unit-btn" aria-label={W.switchUnit(unit === 'kg' ? 'lb' : 'kg')} onClick={onToggleUnit}>
                  {unit}
                </button>
              ) : (
                <span class="unit">{unit}</span>
              )}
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
