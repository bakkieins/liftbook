// History tab: finished workouts and editing them (spec: workout-history, design H6).
import { useEffect, useRef, useState } from 'preact/hooks';
import {
  addPastSet,
  completePastSet,
  deleteSession,
  finishedSessions,
  removePastSet,
  saveSessionEdit,
  setSessionTimes,
  uncompletePastSet,
  updatePastSet,
} from '../domain/history';
import { exerciseUnit, fromKg, toKg } from '../domain/units';
import { exercisesByDay, exerciseProgress, workoutVolumes } from '../domain/progress';
import { replaceSession, summarize } from '../domain/session';
import { type AppState, type ErrorCode, ms, type Result, type Session } from '../domain/types';
import { addExerciseToPastWorkout, exerciseCandidates } from '../domain/add-exercise';
import { ExerciseSheet } from './ExerciseSheet';
import { ColumnChart, DAY_COLORS, FALLBACK_COLOR, LineChart } from './charts/charts';
import type { ConfirmRequest } from './common';
import { formatClock, formatDate, formatDuration, formatShortDate, formatTime, volumeText, weightText } from './format';
import { SetRows } from './SetRows';
import { ShareSummary } from './ShareSummary';
import type { Store } from './store';
import { strings } from './strings';

const H = strings.history;
const S = strings.summary;
const P = strings.progress;

interface Props {
  store: Store;
  confirm: (request: ConfirmRequest) => void;
  /** Open this workout (from the start screen); a new nonce re-opens. */
  request?: { id: string; nonce: number } | null;
}

type View = { kind: 'list' } | { kind: 'workout'; id: string } | { kind: 'exercise'; id: string; back: View };

export function HistoryScreen({ store, confirm, request }: Props) {
  const [view, setView] = useState<View>({ kind: 'list' });
  useEffect(() => {
    if (request) setView({ kind: 'workout', id: request.id });
  }, [request?.nonce]);
  const [tab, setTab] = useState<'workouts' | 'exercises'>('workouts');
  const sessions = finishedSessions(store.state);

  if (view.kind === 'exercise') {
    return <ExerciseProgress state={store.state} exerciseId={view.id} onBack={() => setView(view.back)} />;
  }
  const open = view.kind === 'workout' ? sessions.find((s) => s.id === view.id) : undefined;
  if (open) {
    return (
      <WorkoutDetail
        store={store}
        session={open}
        confirm={confirm}
        onBack={() => setView({ kind: 'list' })}
        onOpenExercise={(id) => setView({ kind: 'exercise', id, back: view })}
      />
    );
  }

  return (
    <section class="screen">
      {sessions.length === 0 && <p class="muted">{H.empty}</p>}
      {sessions.length > 0 && <VolumeChart state={store.state} />}
      {sessions.length > 0 && (
        <div class="segmented" role="tablist">
          {(['workouts', 'exercises'] as const).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} class={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
              {P.tabs[t]}
            </button>
          ))}
        </div>
      )}
      {tab === 'exercises' && sessions.length > 0
        ? exercisesByDay(store.state).map((day) => (
            <div key={day.day_id} class="card">
              <h2 class="day-heading">{day.day_name}</h2>
              <div class="chips">
                {day.exercises.map((e) => (
                  <button key={e.id} class="chip" onClick={() => setView({ kind: 'exercise', id: e.id, back: { kind: 'list' } })}>
                    {e.name}
                  </button>
                ))}
              </div>
            </div>
          ))
        : sessions.map((session) => {
            const summary = summarize(session, Date.now());
            return (
              <button key={session.id} class="card history-item" onClick={() => setView({ kind: 'workout', id: session.id })}>
                <span class="history-title">
                  <strong>{session.day_name}</strong>
                  <span class="muted">{formatDuration(summary.duration_ms)}</span>
                </span>
                <span class="muted">{dateRange(session)}</span>
                <span class="muted">
                  {H.sets(summary.completed_sets)} · {volumeText(summary.volume_kg, store.state.settings.weight_unit)}
                </span>
              </button>
            );
          })}
    </section>
  );
}

function VolumeChart({ state }: { state: AppState }) {
  const unit = state.settings.weight_unit;
  const volumes = workoutVolumes(state);
  const colorOf = (dayId: string) => {
    const index = state.plan.days.findIndex((d) => d.id === dayId);
    return index >= 0 && index < DAY_COLORS.length ? DAY_COLORS[index]! : FALLBACK_COLOR;
  };
  const legend: Array<{ name: string; color: string }> = [];
  for (const day of state.plan.days) {
    if (volumes.some((v) => v.day_id === day.id)) legend.push({ name: day.name, color: colorOf(day.id) });
  }
  if (volumes.some((v) => !state.plan.days.some((d) => d.id === v.day_id))) legend.push({ name: P.otherDays, color: FALLBACK_COLOR });
  return (
    <div class="card">
      <ColumnChart
        title={P.workoutVolume}
        columns={volumes.map((v) => ({ value: fromKg(v.volume_kg, unit), color: colorOf(v.day_id), name: v.day_name, label: formatShortDate(v.date) }))}
        legend={legend}
        format={(v) => volumeText(toKg(v, unit), unit)}
      />
    </div>
  );
}

function ExerciseProgress({ state, exerciseId, onBack }: { state: AppState; exerciseId: string; onBack: () => void }) {
  const points = exerciseProgress(state, exerciseId);
  const day = state.plan.days.find((d) => d.exercises.some((e) => e.id === exerciseId));
  const planned = day?.exercises.find((e) => e.id === exerciseId);
  const lastLogged = state.sessions.flatMap((s) => s.exercises).filter((e) => e.exercise_id === exerciseId).at(-1);
  const lastName = lastLogged?.name;
  const name = planned?.name ?? lastName ?? '';
  // Chart values are converted to the exercise's unit before charting, so axes match (design U4, X4).
  const unit = exerciseUnit(planned ? planned.weight_unit : lastLogged?.weight_unit, state.settings);
  const weight = (v: number) => `${weightText(toKg(v, unit), unit)} ${unit}`;
  const volume = (v: number) => volumeText(toKg(v, unit), unit);

  return (
    <section class="screen">
      <div class="row">
        <button class="btn" onClick={onBack}>
          ← {P.back}
        </button>
        <div class="grow">
          <h1>{name}</h1>
          {day && <span class="muted">{day.name}</span>}
        </div>
      </div>
      {points.length === 0 && <p class="muted">{P.noData}</p>}
      {points.length > 0 && (
        <>
          <div class="card">
            <LineChart
              title={P.heaviest}
              points={points.flatMap((p) => (p.heaviest_kg === null ? [] : [{ x: ms(p.date), y: fromKg(p.heaviest_kg, unit), label: formatShortDate(p.date) }]))}
              format={weight}
              empty={P.noWeights}
            />
          </div>
          <div class="card">
            <LineChart
              title={P.volume}
              points={points.map((p) => ({ x: ms(p.date), y: fromKg(p.volume_kg, unit), label: formatShortDate(p.date) }))}
              format={volume}
              empty={P.noData}
            />
          </div>
          <div class="card set-list">
            <h2 class="day-heading">{P.sets}</h2>
            {points
              .slice()
              .reverse()
              .map((p) => (
                <div key={p.session_id} class="set-list-row">
                  <span class="muted">{formatDate(p.date)}</span>
                  <span>{p.sets.map((s) => `${s.reps ?? '–'} × ${s.weight_kg === null ? '–' : weightText(s.weight_kg, unit)}`).join(', ')} {unit}</span>
                </div>
              ))}
          </div>
        </>
      )}
    </section>
  );
}

function dateRange(session: Session): string {
  return `${formatDate(session.started_at)} · ${formatTime(session.started_at)}–${session.ended_at ? formatTime(session.ended_at) : ''}`;
}

/** Local HH:MM on the workout's start date -> epoch ms. */
function onWorkoutDate(session: Session, hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date(session.started_at);
  d.setHours(h ?? Number.NaN, m ?? Number.NaN, 0, 0);
  return d.getTime();
}

function WorkoutDetail({
  store,
  session,
  confirm,
  onBack,
  onOpenExercise,
}: {
  store: Store;
  session: Session;
  confirm: Props['confirm'];
  onBack: () => void;
  onOpenExercise: (exerciseId: string) => void;
}) {
  const { run } = store;
  const [draft, setDraftState] = useState<Session | null>(null);
  // Latest draft, also between an edit and the next render (e.g. typing, then tapping Save at once).
  const draftRef = useRef<Session | null>(null);
  const setDraft = (next: Session | null) => {
    draftRef.current = next;
    setDraftState(next);
  };
  const [editStart, setEditStart] = useState<Session | null>(null);
  const [timeError, setTimeError] = useState(false);
  const shown = draft ?? session;
  const editing = draft !== null;
  const isDirty = () => draftRef.current !== null && draftRef.current !== editStart;
  const summary = summarize(shown, Date.now());

  /** Apply a domain edit to the draft only (design H8). Returns the error, or null when accepted. */
  const applyEdit = (fn: (state: AppState) => Result): ErrorCode | null => {
    const current = draftRef.current;
    if (!current) return 'not_found';
    const result = fn(replaceSession(store.getState(), current));
    if (!result.ok) return result.error;
    setDraft(result.value.sessions.find((s) => s.id === current.id) ?? current);
    return null;
  };
  const apply = (fn: (state: AppState) => Result): boolean => applyEdit(fn) === null;
  const [adding, setAdding] = useState(false);

  const startEdit = () => {
    setDraft(session);
    setEditStart(session);
    setTimeError(false);
  };
  const stopEdit = () => {
    setAdding(false);
    setDraft(null);
    setEditStart(null);
    setTimeError(false);
  };
  const save = () => {
    const current = draftRef.current;
    if (!current) return;
    if (run((s) => saveSessionEdit(s, current)) === null) stopEdit();
  };
  const back = () => {
    if (!isDirty()) {
      stopEdit();
      onBack();
      return;
    }
    confirm({
      title: H.discardTitle,
      text: H.discardText,
      confirmLabel: H.discard,
      onConfirm: () => {
        stopEdit();
        onBack();
      },
    });
  };

  const start = formatTime(shown.started_at);
  const end = shown.ended_at ? formatTime(shown.ended_at) : start;
  const setTimes = (startText: string, endText: string) => {
    setTimeError(!apply((s) => setSessionTimes(s, shown.id, onWorkoutDate(shown, startText), onWorkoutDate(shown, endText))));
  };

  return (
    <section class={`screen ${editing ? 'with-actions' : ''}`}>
      <div class="row">
        <button class="btn" onClick={back}>
          ← {H.back}
        </button>
        <h1 class="grow">{shown.day_name}</h1>
        {!editing && (
          <button class="btn btn-primary" onClick={startEdit}>
            {H.edit}
          </button>
        )}
      </div>

      <div class={`card summary ${editing ? 'editing' : ''}`}>
        <p class="muted">{formatDate(shown.started_at)}</p>
        <div class="time-row">
          <label class="time-field">
            <span class="stat-label">{H.start}</span>
            {editing ? (
              <input class="field" type="time" value={start} onChange={(e) => setTimes((e.target as HTMLInputElement).value, end)} />
            ) : (
              <span class="stat-value">{start}</span>
            )}
          </label>
          <label class="time-field">
            <span class="stat-label">{H.end}</span>
            {editing ? (
              <input class="field" type="time" value={end} onChange={(e) => setTimes(start, (e.target as HTMLInputElement).value)} />
            ) : (
              <span class="stat-value">{end}</span>
            )}
          </label>
        </div>
        {timeError && <p class="error-text">{strings.errors.invalid_time}</p>}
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
      </div>

      {shown.exercises.map((exercise) => {
        const id = exercise.exercise_id;
        return (
          <div key={id} class="card exercise-card">
            <div class="exercise-title">
              {editing ? (
                <h2 class="exercise-name">{exercise.name}</h2>
              ) : (
                <button class="exercise-name link" onClick={() => onOpenExercise(id)}>
                  {exercise.name} <span class="muted">›</span>
                </button>
              )}
              <span class="rest-label">
                {strings.workout.rest} {formatClock(exercise.rest_s)}
              </span>
            </div>
            <SetRows
              exercise={exercise}
              unit={exerciseUnit(exercise.weight_unit, store.state.settings)}
              readOnly={!editing}
              on={{
                update: (setId, input) => apply((s) => updatePastSet(s, shown.id, id, setId, input)),
                toggle: (setId, done) =>
                  void apply((s) => (done ? uncompletePastSet(s, shown.id, id, setId) : completePastSet(s, shown.id, id, setId))),
                remove: (setId) => void apply((s) => removePastSet(s, shown.id, id, setId)),
                add: () => void apply((s) => addPastSet(s, shown.id, id)),
              }}
            />
          </div>
        );
      })}

      {editing && (
        <button class="btn add-set add-exercise" onClick={() => setAdding(true)}>
          {strings.addExercise.button}
        </button>
      )}
      {editing && adding && (
        <ExerciseSheet
          title={strings.addExercise.title}
          scopeLabel={null}
          candidates={exerciseCandidates(store.state, shown)}
          onPick={(target) => applyEdit((s) => addExerciseToPastWorkout(s, shown.id, target))}
          onClose={() => setAdding(false)}
        />
      )}

      {editing ? (
        <div class="action-bar">
          <button class="btn grow" onClick={stopEdit}>
            {H.cancel}
          </button>
          <button class="btn btn-primary grow" onClick={save}>
            {H.save}
          </button>
        </div>
      ) : (
        <>
        <ShareSummary session={session} unit={store.state.settings.weight_unit} />
        <button
          class="btn btn-danger-outline"
          onClick={() =>
            confirm({
              title: H.deleteTitle,
              text: `${session.day_name}, ${dateRange(session)}. ${H.deleteText}`,
              confirmLabel: H.delete,
              onConfirm: () => {
                if (run((s) => deleteSession(s, session.id, true)) === null) onBack();
              },
            })
          }
        >
          {H.delete}
        </button>
        </>
      )}
    </section>
  );
}
