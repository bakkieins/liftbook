// Workout screen (specs: workout-session, rest-timer).
import { useEffect, useRef, useState } from 'preact/hooks';
import { formatWeightKg } from '../domain/parse';
import { adjustRest, restView, skipRest } from '../domain/rest';
import {
  activeSession,
  addSet,
  completeSet,
  dismissSession,
  elapsedMs,
  finishSession,
  hasCompletedSet,
  removeSet,
  reorderExercises,
  startSession,
  suggestedDayId,
  summarize,
  switchDay,
  uncompleteSet,
  updateSet,
} from '../domain/session';
import type { Session, SessionExercise } from '../domain/types';
import { beep, unlockAudio } from '../platform/audio';
import { saveBackup } from './backup-action';
import { type ConfirmRequest, Field } from './common';
import { formatClock, formatDate, formatDuration, formatVolume } from './format';
import { DragHandle, SortableList } from './SortableList';
import { type Store, useNow } from './store';
import { strings } from './strings';

const W = strings.workout;

interface Props {
  store: Store;
  confirm: (request: ConfirmRequest) => void;
  goToPlan: () => void;
  onWorkoutStart: () => void;
}

export function WorkoutScreen({ store, confirm, goToPlan, onWorkoutStart }: Props) {
  const session = activeSession(store.state);
  if (store.state.plan.days.length === 0 && !session) {
    return (
      <section class="screen empty">
        <p>{W.noDays}</p>
        <button class="btn btn-primary" onClick={goToPlan}>
          {W.goToPlan}
        </button>
      </section>
    );
  }
  if (!session) return <StartView store={store} onWorkoutStart={onWorkoutStart} />;
  return <SessionView store={store} session={session} confirm={confirm} />;
}

function StartView({ store, onWorkoutStart }: { store: Store; onWorkoutStart: () => void }) {
  const { state, run } = store;
  const suggestion = suggestedDayId(state);
  const [dayId, setDayId] = useState(suggestion ?? '');
  useEffect(() => setDayId(suggestion ?? ''), [suggestion]);

  return (
    <section class="screen">
      <div class="card start-card">
        <label class="today-label">{W.today}</label>
        <select class="day-select" value={dayId} onChange={(e) => setDayId((e.target as HTMLSelectElement).value)}>
          {state.plan.days.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
              {d.id === suggestion ? ` (${W.suggested})` : ''}
            </option>
          ))}
        </select>
        <button
          class="btn btn-primary btn-big"
          onClick={() => {
            unlockAudio();
            onWorkoutStart();
            run((s, now) => startSession(s, dayId, now));
          }}
        >
          {W.start}
        </button>
      </div>
    </section>
  );
}

function SessionView({ store, session, confirm }: { store: Store; session: Session; confirm: (r: ConfirmRequest) => void }) {
  const { state, run } = store;
  const running = session.ended_at === null;
  const now = useNow(running || state.rest !== null);

  const onSwitchDay = (dayId: string) => {
    if (dayId === session.day_id) return;
    if (!hasCompletedSet(session)) {
      run((s) => switchDay(s, dayId, false));
      return;
    }
    confirm({
      title: W.switchConfirmTitle,
      text: W.switchConfirmText,
      confirmLabel: W.switchConfirm,
      onConfirm: () => run((s) => switchDay(s, dayId, true)),
    });
  };

  const onFinish = () => {
    if (hasCompletedSet(session)) {
      // Same tap: end the session, then offer the backup (share sheet needs this user activation).
      if (run((s, t) => finishSession(s, t)) === null) {
        void saveBackup(store);
        window.scrollTo({ top: 0 }); // the summary sits at the top
      }
      return;
    }
    confirm({
      title: W.finishEmptyTitle,
      text: W.finishEmptyText,
      confirmLabel: W.finishEmptyConfirm,
      onConfirm: () => run((s, t) => finishSession(s, t)),
    });
  };

  return (
    <section class={`screen session ${state.rest ? 'with-rest' : ''}`}>
      <header class="session-header">
        {running ? (
          <select class="day-select" value={session.day_id} onChange={(e) => onSwitchDay((e.target as HTMLSelectElement).value)}>
            {state.plan.days.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
            {!state.plan.days.some((d) => d.id === session.day_id) && <option value={session.day_id}>{session.day_name}</option>}
          </select>
        ) : (
          <h1 class="day-title">{session.day_name}</h1>
        )}
        <span class="clock">{formatClock(elapsedMs(session, now) / 1000)}</span>
      </header>

      {!running && <Summary store={store} session={session} />}
      {session.end_reason === 'auto' && <p class="notice">{W.autoEnded}</p>}
      {session.exercises.length === 0 && <p class="muted">{W.noExercises}</p>}

      <SortableList class="session-list" handle="session-handle" onMove={(from, to) => run((s) => reorderExercises(s, from, to))}>
        {session.exercises.map((exercise) => (
          <ExerciseCard key={exercise.exercise_id} exercise={exercise} store={store} />
        ))}
      </SortableList>

      {running && (
        <button class="btn btn-finish" onClick={onFinish}>
          {W.finish}
        </button>
      )}

      {state.rest && running && <RestBar store={store} now={now} />}
    </section>
  );
}

function ExerciseCard({ exercise, store }: { exercise: SessionExercise; store: Store }) {
  const { run } = store;
  const id = exercise.exercise_id;
  return (
    <div class="card exercise-card">
      <div class="card-header">
        <DragHandle label={W.dragHandle} handle="session-handle" />
        <div class="exercise-title">
          <h2 class="exercise-name">{exercise.name}</h2>
          <span class="rest-label">
            {exercise.target_reps_min !== null && exercise.target_reps_max !== null
              ? `${W.target(exercise.target_reps_min, exercise.target_reps_max)} · `
              : ''}
            {W.rest} {formatClock(exercise.rest_s)}
          </span>
        </div>
      </div>
      <div class="sets">
        {exercise.sets.map((set, index) => {
          const done = set.completed_at !== null;
          return (
            <div key={set.id} class={`set-row ${done ? 'done' : ''}`}>
              <span class="set-index">{index + 1}</span>
              <Field
                class="weight"
                inputMode="decimal"
                ariaLabel={W.kg}
                value={formatWeightKg(set.weight_kg)}
                onCommit={(text) => run((s) => updateSet(s, id, set.id, { weight_kg: text })) === null}
              />
              <span class="unit">{W.kg}</span>
              <span class="times">×</span>
              <Field
                class="reps"
                inputMode="numeric"
                ariaLabel={W.reps}
                value={set.reps === null ? '' : String(set.reps)}
                onCommit={(text) => run((s) => updateSet(s, id, set.id, { reps: text })) === null}
              />
              <button
                class={`check ${done ? 'checked' : ''}`}
                aria-pressed={done}
                onClick={() => {
                  unlockAudio();
                  run((s, now) => (done ? uncompleteSet(s, id, set.id) : completeSet(s, id, set.id, now)));
                }}
              >
                ✓
              </button>
              <button class="icon-btn remove" aria-label={W.removeSet} onClick={() => run((s) => removeSet(s, id, set.id))}>
                ✕
              </button>
            </div>
          );
        })}
      </div>
      <button class="btn btn-ghost add-set" onClick={() => run((s, now) => addSet(s, id, now))}>
        {W.addSet}
      </button>
    </div>
  );
}

function RestBar({ store, now }: { store: Store; now: number }) {
  const { state, run } = store;
  const rest = state.rest!;
  const view = restView(rest, now);
  const signaled = useRef<string | null>(null);
  const key = `${rest.started_at}|${rest.duration_s}`;

  // Signal once when the countdown reaches zero while visible (not when returning long after).
  useEffect(() => {
    if (view.over && signaled.current !== key && document.visibilityState === 'visible' && view.overrun_s <= 2) {
      signaled.current = key;
      beep();
    }
  }, [view.over, view.overrun_s, key]);

  if (view.over) {
    return (
      <div class="rest-bar over" role="status">
        <span class="rest-text">
          {strings.restBar.over} <small>+{formatClock(view.overrun_s)}</small>
        </span>
        <button class="btn" onClick={() => run(skipRest)}>
          {strings.restBar.dismiss}
        </button>
      </div>
    );
  }
  return (
    <div class="rest-bar" role="timer">
      <span class="rest-text">
        {strings.restBar.resting} <strong>{formatClock(view.remaining_s)}</strong>
      </span>
      <div class="rest-actions">
        <button class="btn" onClick={() => run((s, t) => adjustRest(s, -15, t))}>
          −15
        </button>
        <button class="btn" onClick={() => run((s, t) => adjustRest(s, 15, t))}>
          +15
        </button>
        <button class="btn" onClick={() => run(skipRest)}>
          {strings.restBar.skip}
        </button>
      </div>
    </div>
  );
}

function Summary({ store, session }: { store: Store; session: Session }) {
  const { state, run } = store;
  const summary = summarize(session, Date.now());
  const S = strings.summary;
  // Saved = a backup was taken after this session ended (from the finish tap or this button).
  const saved = state.last_backup_at !== null && session.ended_at !== null && state.last_backup_at >= session.ended_at;
  const save = () => void saveBackup(store);

  return (
    <div class="card summary">
      <h2>{S.title}</h2>
      <p class="muted">{formatDate(session.started_at)}</p>
      <div class="stats">
        <div>
          <span class="stat-label">{S.duration}</span>
          <span class="stat-value">{formatDuration(summary.duration_ms)}</span>
        </div>
        <div>
          <span class="stat-label">{S.sets}</span>
          <span class="stat-value">{summary.completed_sets}</span>
        </div>
        <div>
          <span class="stat-label">{S.volume}</span>
          <span class="stat-value">{formatVolume(summary.volume_kg)}</span>
        </div>
      </div>
      <div class="row">
        <button class="btn btn-primary grow" onClick={save}>
          {saved ? `${S.backupSaved} ✓` : S.saveBackup}
        </button>
        <button class="btn grow" onClick={() => run(dismissSession)}>
          {S.done}
        </button>
      </div>
    </div>
  );
}
