// Plan editor (spec: training-plan): days in rotation order, exercises with rest and start sets.
import { useState } from 'preact/hooks';
import { applyTemplate } from '../domain/template/template';
import { exerciseUnit, weightInput } from '../domain/units';
import {
  addDay,
  addExercise,
  deleteDay,
  deleteExercise,
  moveDay,
  moveExercise,
  renameDay,
  updateExercise,
} from '../domain/plan';
import type { PlannedExercise, TrainingDay } from '../domain/types';
import { type ConfirmRequest, Field } from './common';
import { DragHandle, SortableList } from './SortableList';
import type { Store } from './store';
import { weightText } from './format';
import { strings } from './strings';

const S = strings.plan;

interface Props {
  store: Store;
  confirm: (request: ConfirmRequest) => void;
}

export function PlanScreen({ store, confirm }: Props) {
  const { state, run } = store;
  const [openDayId, setOpenDayId] = useState<string | null>(null);
  const [newDay, setNewDay] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submitDay = (e: Event) => {
    e.preventDefault();
    const code = run((s) => addDay(s, newDay));
    setError(code ? strings.errors[code] : null);
    if (!code) setNewDay('');
  };

  return (
    <section class="screen">
      {state.plan.days.length === 0 && (
        <div class="card stack template-card">
          <button class="btn btn-primary" onClick={() => {
              const code = run((s) => applyTemplate(s));
              setError(code ? strings.errors[code] : null);
            }}>
            {strings.template.use}
          </button>
          <p class="muted template-hint">{strings.template.hint}</p>
        </div>
      )}
      <SortableList class="day-list" handle="day-handle" onMove={(from, to) => run((s) => moveDay(s, from, to))}>
        {state.plan.days.map((day) => (
          <DayCard
            key={day.id}
            day={day}
            open={openDayId === day.id}
            onToggle={() => setOpenDayId(openDayId === day.id ? null : day.id)}
            store={store}
            confirm={confirm}
          />
        ))}
      </SortableList>

      <form class="inline-form" onSubmit={submitDay}>
        <input
          class="field grow"
          placeholder={S.dayNamePlaceholder}
          value={newDay}
          onInput={(e) => setNewDay((e.target as HTMLInputElement).value)}
        />
        <button class="btn btn-primary" type="submit">
          {S.addDay}
        </button>
      </form>
      {error && <p class="error-text">{error}</p>}
    </section>
  );
}

function DayCard({
  day,
  open,
  onToggle,
  store,
  confirm,
}: {
  day: TrainingDay;
  open: boolean;
  onToggle: () => void;
  store: Store;
  confirm: (request: ConfirmRequest) => void;
}) {
  const { run } = store;
  const [newExercise, setNewExercise] = useState('');
  const [error, setError] = useState<string | null>(null);

  const report = (code: ReturnType<Store['run']>) => {
    setError(code ? strings.errors[code] : null);
    return code === null;
  };

  const submitExercise = (e: Event) => {
    e.preventDefault();
    if (report(run((s) => addExercise(s, day.id, { name: newExercise })))) setNewExercise('');
  };

  return (
    <div class="card">
      <div class="card-header">
        <button class="card-title" onClick={onToggle}>
          <span>{day.name}</span>
          <span class="muted">{S.exercises(day.exercises.length)}</span>
        </button>
        <DragHandle label={strings.workout.dragHandle} handle="day-handle" />
      </div>

      {open && (
        <div class="card-body">
          <div class="row">
            <Field
              class="grow"
              value={day.name}
              ariaLabel={S.rename}
              onCommit={(text) => report(run((s) => renameDay(s, day.id, text)))}
            />
            <button
              class="btn btn-danger-outline"
              onClick={() =>
                confirm({
                  title: S.deleteDayTitle,
                  text: `${day.name}. ${S.deleteText}`,
                  confirmLabel: S.delete,
                  onConfirm: () => run((s) => deleteDay(s, day.id)),
                })
              }
            >
              {S.delete}
            </button>
          </div>

          <SortableList class="exercise-list" handle="exercise-handle" onMove={(from, to) => run((s) => moveExercise(s, day.id, from, to))}>
            {day.exercises.map((exercise) => (
              <ExerciseEditor key={exercise.id} dayId={day.id} exercise={exercise} store={store} confirm={confirm} report={report} />
            ))}
          </SortableList>

          <form class="inline-form" onSubmit={submitExercise}>
            <input
              class="field grow"
              placeholder={S.exerciseNamePlaceholder}
              value={newExercise}
              onInput={(e) => setNewExercise((e.target as HTMLInputElement).value)}
            />
            <button class="btn btn-primary" type="submit">
              {S.addExercise}
            </button>
          </form>
          {error && <p class="error-text">{error}</p>}
        </div>
      )}
    </div>
  );
}

function ExerciseEditor({
  dayId,
  exercise,
  store,
  confirm,
  report,
}: {
  dayId: string;
  exercise: PlannedExercise;
  store: Store;
  confirm: (request: ConfirmRequest) => void;
  report: (code: ReturnType<Store['run']>) => boolean;
}) {
  const { run } = store;
  const unit = exerciseUnit(exercise.weight_unit, store.state.settings);
  const update = (input: Parameters<typeof updateExercise>[3]) => report(run((s) => updateExercise(s, dayId, exercise.id, input)));

  return (
    <div class="exercise-editor">
      <div class="row">
        <Field class="grow" value={exercise.name} ariaLabel={S.exerciseNamePlaceholder} onCommit={(name) => update({ name })} />
        <button
          class="icon-btn"
          aria-label={S.delete}
          onClick={() =>
            confirm({
              title: S.deleteExerciseTitle,
              text: `${exercise.name}. ${S.deleteText}`,
              confirmLabel: S.delete,
              onConfirm: () => run((s) => deleteExercise(s, dayId, exercise.id)),
            })
          }
        >
          ✕
        </button>
        <DragHandle label={strings.workout.dragHandle} handle="exercise-handle" />
      </div>
      <div class="grid-4">
        <label>
          <span>{S.rest}</span>
          <Field inputMode="numeric" value={String(exercise.rest_s)} onCommit={(rest_s) => update({ rest_s })} />
        </label>
        <label>
          <span>{S.sets}</span>
          <Field inputMode="numeric" value={String(exercise.start_sets)} onCommit={(start_sets) => update({ start_sets })} />
        </label>
        <label>
          <span>{S.targetReps}</span>
          <span class="rep-range">
            <Field
              inputMode="numeric"
              placeholder={S.repsFrom}
              ariaLabel={`${S.targetReps} ${S.repsFrom}`}
              value={exercise.target_reps_min === null ? '' : String(exercise.target_reps_min)}
              onCommit={(target_reps_min) => update({ target_reps_min })}
            />
            <span class="range-dash">–</span>
            <Field
              inputMode="numeric"
              placeholder={S.repsTo}
              ariaLabel={`${S.targetReps} ${S.repsTo}`}
              value={
                exercise.target_reps_max === null || exercise.target_reps_max === exercise.target_reps_min
                  ? ''
                  : String(exercise.target_reps_max)
              }
              onCommit={(target_reps_max) => update({ target_reps_max })}
            />
          </span>
        </label>
        <label>
          <span>{S.startWeight(unit)}</span>
          <Field
            inputMode="decimal"
            value={weightText(exercise.start_weight_kg, unit)}
            onCommit={(text) => update({ start_weight_kg: weightInput(text, unit) })}
          />
        </label>
      </div>
    </div>
  );
}
