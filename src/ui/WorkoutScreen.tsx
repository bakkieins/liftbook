// Workout screen (specs: workout-session, rest-timer).
import { useEffect, useRef, useState } from 'preact/hooks';
import { canReopen, finishedSessions, renameSessionExercise, reopenSession } from '../domain/history';
import { exerciseUnit, setExerciseUnit } from '../domain/units';
import { dayPreview, weekSummary } from '../domain/progress';
import { adjustRest, restView, skipRest } from '../domain/rest';
import {
  activeSession,
  addSet,
  completeSet,
  currentSet,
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
import { vibrateRestOver } from '../platform/vibrate';
import { activeShortcut, exportViaShortcut, saveBackup } from './backup-action';
import { workoutSummaryText } from '../domain/export';
import type { ConfirmRequest } from './common';
import { formatClock, formatDate, formatDuration, formatTime, summaryFormatters, volumeText, weightText } from './format';
import { SetRows } from './SetRows';
import { ShareSummary } from './ShareSummary';
import { SwapSheet } from './SwapSheet';
import { ExerciseSheet } from './ExerciseSheet';
import { applyTemplate } from '../domain/template/template';
import { addExerciseToWorkout, exerciseCandidates, removeExerciseFromWorkout } from '../domain/add-exercise';
import { startReminderVisible, stopReminderVisible } from '../domain/health';
import { DragHandle, SortableList } from './SortableList';
import { type Store, useNow } from './store';
import { strings } from './strings';

const W = strings.workout;

interface Props {
  store: Store;
  confirm: (request: ConfirmRequest) => void;
  goToPlan: () => void;
  onWorkoutStart: () => void;
  onOpenWorkout: (sessionId: string) => void;
}

export function WorkoutScreen({ store, confirm, goToPlan, onWorkoutStart, onOpenWorkout }: Props) {
  const session = activeSession(store.state);
  if (store.state.plan.days.length === 0 && !session) {
    return (
      <section class="screen empty">
        <p>{W.noDays}</p>
        <button class="btn btn-primary" onClick={() => store.run((s) => applyTemplate(s))}>
          {strings.template.use}
        </button>
        <p class="muted template-hint">{strings.template.hint}</p>
        <button class="btn" onClick={goToPlan}>
          {W.goToPlan}
        </button>
      </section>
    );
  }
  if (!session) return <StartView store={store} onWorkoutStart={onWorkoutStart} onOpenWorkout={onOpenWorkout} />;
  return <SessionView store={store} session={session} confirm={confirm} />;
}

function StartView({
  store,
  onWorkoutStart,
  onOpenWorkout,
}: {
  store: Store;
  onWorkoutStart: () => void;
  onOpenWorkout: (sessionId: string) => void;
}) {
  const { state, run } = store;
  const unit = state.settings.weight_unit;
  const suggestion = suggestedDayId(state);
  const [dayId, setDayId] = useState(suggestion ?? '');
  useEffect(() => setDayId(suggestion ?? ''), [suggestion]);
  const preview = dayPreview(state, dayId);
  const week = weekSummary(state, Date.now());
  const last = finishedSessions(state)[0];
  const lastSummary = last ? summarize(last, Date.now()) : null;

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
        {preview.length > 0 && (
          <ul class="preview">
            {preview.map((e) => {
              const target = W.target(e.target_sets, e.target_reps_min, e.target_reps_max);
              const lastText = e.last ? W.lastTime(`${e.last.reps ?? '–'} × ${weightText(e.last.weight_kg, exerciseUnit(e.weight_unit, state.settings))} ${exerciseUnit(e.weight_unit, state.settings)}`) : null;
              return (
                <li key={e.id}>
                  <span class="preview-name">{e.name}</span>
                  <span class="muted">{[target, lastText].filter(Boolean).join(' · ')}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {last && lastSummary && (
        <>
          <div class="card week-row">
            <span class="stat-label">{W.thisWeek}</span>
            <span>
              <strong>{W.workouts(week.workouts)}</strong> <span class="muted">· {volumeText(week.volume_kg, unit)}</span>
            </span>
          </div>
          <button class="card history-item" onClick={() => onOpenWorkout(last.id)}>
            <span class="stat-label">{W.lastWorkout}</span>
            <span class="history-title">
              <strong>{last.day_name}</strong>
              <span class="muted">{formatDuration(lastSummary.duration_ms)} ›</span>
            </span>
            <span class="muted">
              {formatDate(last.started_at)} · {strings.history.sets(lastSummary.completed_sets)} · {volumeText(lastSummary.volume_kg, unit)}
            </span>
          </button>
        </>
      )}
    </section>
  );
}

function SessionView({ store, session, confirm }: { store: Store; session: Session; confirm: (r: ConfirmRequest) => void }) {
  const { state, run } = store;
  const running = session.ended_at === null;
  const now = useNow(running || state.rest !== null);
  const current = running ? currentSet(session) : null;
  const headerRef = useRef<HTMLElement>(null);
  const [reminderDismissed, setReminderDismissed] = useState(false);
  const [adding, setAdding] = useState(false);
  const [shortcutFailed, setShortcutFailed] = useState(false);

  // Remove at once without completed sets, otherwise ask first (design E7 of add-exercise-to-workout).
  const onRemove = (exercise: SessionExercise) => {
    const done = exercise.sets.filter((s) => s.completed_at !== null).length;
    const remove = () => run((s) => removeExerciseFromWorkout(s, exercise.exercise_id));
    if (done === 0) {
      remove();
      return;
    }
    confirm({
      title: strings.swap.removeTitle(exercise.name),
      text: strings.swap.removeText(done),
      confirmLabel: strings.swap.removeConfirm,
      onConfirm: remove,
    });
  };

  // Opening the app or returning to it: bring the current exercise just below the sticky header.
  useEffect(() => {
    if (!running) return;
    const scrollToCurrent = () => {
      const live = activeSession(store.getState());
      const target = live ? currentSet(live) : null;
      if (!target) return;
      const card = document.querySelector<HTMLElement>(`[data-exercise-id="${CSS.escape(target.exercise_id)}"]`);
      if (!card) return;
      const headerBottom = headerRef.current?.getBoundingClientRect().bottom ?? 0;
      window.scrollTo({ top: window.scrollY + card.getBoundingClientRect().top - headerBottom - 8 });
    };
    scrollToCurrent();
    const onVisible = () => document.visibilityState === 'visible' && scrollToCurrent();
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
    // Only on mount and on return to the app; not on every set change.
  }, [running, session.id]);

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
      // Same tap: end the session, then export (share sheet and clipboard need this user activation).
      if (run((s, t) => finishSession(s, t)) === null) {
        setShortcutFailed(false);
        const latest = store.getState();
        const shortcut = activeShortcut(latest);
        const ended = latest.sessions.find((s) => s.id === session.id);
        if (shortcut && ended) {
          // With shortcut export on, the shortcut replaces the backup share sheet (spec: data-safety).
          const text = workoutSummaryText(ended, latest.settings.weight_unit, summaryFormatters());
          void exportViaShortcut(store, shortcut, text).then((outcome) => setShortcutFailed(outcome !== 'opened'));
        } else {
          void saveBackup(store);
        }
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
      <header class="session-header" ref={headerRef}>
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
        <span class="clock-block">
          <span class="clock">{formatClock(elapsedMs(session, now) / 1000)}</span>
          <span class="started-at">{W.startedAt(formatTime(session.started_at))}</span>
        </span>
      </header>

      {!running && <Summary store={store} session={session} shortcutFailed={shortcutFailed} />}
      {startReminderVisible(state, session) && !reminderDismissed && (
        <div class="notice health-notice" role="status">
          <span class="grow">{strings.health.start}</span>
          <button class="btn" onClick={() => setReminderDismissed(true)}>
            {strings.health.dismiss}
          </button>
        </div>
      )}
      {session.end_reason === 'auto' && <p class="notice">{W.autoEnded}</p>}
      {session.exercises.length === 0 && <p class="muted">{W.noExercises}</p>}

      <SortableList class="session-list" handle="session-handle" onMove={(from, to) => run((s) => reorderExercises(s, from, to))}>
        {session.exercises.map((exercise) => (
          <ExerciseCard key={exercise.exercise_id} exercise={exercise} store={store} currentSetId={current?.exercise_id === exercise.exercise_id ? current.set_id : null}
            running={running}
            onRemove={() => onRemove(exercise)}
            confirm={confirm}
          />
        ))}
      </SortableList>

      {running && (
        <button class="btn add-set add-exercise" onClick={() => setAdding(true)}>
          {strings.addExercise.button}
        </button>
      )}
      {adding && (
        <ExerciseSheet
          title={strings.addExercise.title}
          scopeLabel={strings.addExercise.scope}
          candidates={exerciseCandidates(state, session)}
          onPick={(target, scope) => run((s) => addExerciseToWorkout(s, target, scope))}
          onClose={() => setAdding(false)}
        />
      )}

      {running && (
        <button class="btn btn-finish" onClick={onFinish}>
          {W.finish}
        </button>
      )}

      {state.rest && running && <RestBar store={store} now={now} />}
    </section>
  );
}

function ExerciseCard({
  exercise,
  store,
  currentSetId,
  running,
  onRemove,
  confirm,
}: {
  exercise: SessionExercise;
  store: Store;
  currentSetId: string | null;
  running: boolean;
  onRemove: () => void;
  confirm: (r: ConfirmRequest) => void;
}) {
  const { run } = store;
  const id = exercise.exercise_id;
  const target = W.target(exercise.target_sets, exercise.target_reps_min, exercise.target_reps_max);
  const [renaming, setRenaming] = useState(false);
  const [renameInvalid, setRenameInvalid] = useState(false);
  const [swapping, setSwapping] = useState(false);
  const unit = exerciseUnit(exercise.weight_unit, store.state.settings);

  // A completed set is only removed after a question; its ✕ sits next to the check (design P1 of polish-ui).
  const removeOrAsk = (setId: string) => {
    const remove = () => run((s) => removeSet(s, id, setId));
    const index = exercise.sets.findIndex((s) => s.id === setId);
    const set = exercise.sets[index];
    if (!set?.completed_at) {
      remove();
      return;
    }
    confirm({
      title: W.removeSetTitle(index + 1),
      text: `${exercise.name}: ${set.reps ?? '–'} × ${set.weight_kg === null ? '–' : weightText(set.weight_kg, unit)} ${unit}`,
      confirmLabel: strings.swap.removeConfirm,
      onConfirm: remove,
    });
  };

  const commitRename = (input: HTMLInputElement) => {
    const name = input.value;
    setRenaming(false);
    if (name.trim() === exercise.name) return;
    if (run((s) => renameSessionExercise(s, id, name)) !== null) {
      setRenameInvalid(true);
      setTimeout(() => setRenameInvalid(false), 1200);
    }
  };

  return (
    <div class="card exercise-card" data-exercise-id={id}>
      <div class="card-header">
        <div class="exercise-title">
          {renaming ? (
            <input
              class="field rename-field"
              aria-label={W.renameForToday}
              defaultValue={exercise.name}
              autoFocus
              onBlur={(e) => commitRename(e.target as HTMLInputElement)}
              onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
            />
          ) : (
            <h2
              class={`exercise-name ${running ? 'renamable' : ''} ${renameInvalid ? 'invalid-text' : ''}`}
              onClick={() => running && setRenaming(true)}
              title={running ? W.renameForToday : undefined}
            >
              {exercise.name}
            </h2>
          )}
          <span class="rest-label">
            {target ? `${target} · ` : ''}
            {W.rest} {formatClock(exercise.rest_s)}
          </span>
        </div>
        {running && (
          <button class="icon-btn swap-btn" aria-label={strings.swap.button(exercise.name)} onClick={() => setSwapping(true)}>
            ⇄
          </button>
        )}
        <DragHandle label={W.dragHandle} handle="session-handle" />
      </div>
      {swapping && <SwapSheet store={store} exerciseId={id} name={exercise.name} onRemove={onRemove} onClose={() => setSwapping(false)} />}
      <SetRows
        exercise={exercise}
        unit={unit}
        onToggleUnit={running ? () => run((s) => setExerciseUnit(s, id, unit === 'kg' ? 'lb' : 'kg')) : undefined}
        currentSetId={currentSetId}
        on={{
          update: (setId, input) => run((s) => updateSet(s, id, setId, input)) === null,
          toggle: (setId, done) => {
            unlockAudio();
            run((s, now) => (done ? uncompleteSet(s, id, setId) : completeSet(s, id, setId, now)));
          },
          remove: removeOrAsk,
          add: () => run((s, now) => addSet(s, id, now)),
        }}
      />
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
      vibrateRestOver();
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

function Summary({ store, session, shortcutFailed }: { store: Store; session: Session; shortcutFailed: boolean }) {
  const { state, run } = store;
  const summary = summarize(session, Date.now());
  const S = strings.summary;
  // Saved = a backup was taken after this session ended (from the finish tap or this button).
  const saved = state.last_backup_at !== null && session.ended_at !== null && state.last_backup_at >= session.ended_at;
  const save = () => void saveBackup(store);

  return (
    <div class="card summary">
      <h2>{S.title}</h2>
      {stopReminderVisible(state, session) && <p class="notice">{strings.health.stop}</p>}
      <p class="muted">
        {formatDate(session.started_at)} · {formatTime(session.started_at)}–{session.ended_at ? formatTime(session.ended_at) : ''}
      </p>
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
          <span class="stat-value">{volumeText(summary.volume_kg, store.state.settings.weight_unit)}</span>
        </div>
      </div>
      {canReopen(session, Date.now()) && (
        <button class="btn" onClick={() => run((s, now) => reopenSession(s, now))}>
          {S.continueWorkout}
        </button>
      )}
      {shortcutFailed && !saved && <p class="error-text">{S.shortcutFailed}</p>}
      <div class="row">
        <button class="btn btn-primary grow" onClick={save}>
          {saved ? `${S.backupSaved} ✓` : S.saveBackup}
        </button>
        <button class="btn grow" onClick={() => run(dismissSession)}>
          {S.done}
        </button>
      </div>
      <ShareSummary session={session} unit={state.settings.weight_unit} />
    </div>
  );
}
