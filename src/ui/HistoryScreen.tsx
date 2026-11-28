// History tab: finished workouts and editing them (spec: workout-history, design H6).
import { useRef, useState } from 'preact/hooks';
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
import { replaceSession, summarize } from '../domain/session';
import type { AppState, Result, Session } from '../domain/types';
import type { ConfirmRequest } from './common';
import { formatClock, formatDate, formatDuration, formatTime, formatVolume } from './format';
import { SetRows } from './SetRows';
import type { Store } from './store';
import { strings } from './strings';

const H = strings.history;
const S = strings.summary;

interface Props {
  store: Store;
  confirm: (request: ConfirmRequest) => void;
}

export function HistoryScreen({ store, confirm }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);
  const sessions = finishedSessions(store.state);
  const open = sessions.find((s) => s.id === openId) ?? null;

  if (open) return <WorkoutDetail store={store} session={open} confirm={confirm} onBack={() => setOpenId(null)} />;

  return (
    <section class="screen">
      {sessions.length === 0 && <p class="muted">{H.empty}</p>}
      {sessions.map((session) => {
        const summary = summarize(session, Date.now());
        return (
          <button key={session.id} class="card history-item" onClick={() => setOpenId(session.id)}>
            <span class="history-title">
              <strong>{session.day_name}</strong>
              <span class="muted">{formatDuration(summary.duration_ms)}</span>
            </span>
            <span class="muted">{dateRange(session)}</span>
            <span class="muted">
              {H.sets(summary.completed_sets)} · {formatVolume(summary.volume_kg)}
            </span>
          </button>
        );
      })}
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

function WorkoutDetail({ store, session, confirm, onBack }: { store: Store; session: Session; confirm: Props['confirm']; onBack: () => void }) {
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

  /** Apply a domain edit to the draft only (design H8). Returns true when accepted. */
  const apply = (fn: (state: AppState) => Result): boolean => {
    const current = draftRef.current;
    if (!current) return false;
    const result = fn(replaceSession(store.getState(), current));
    if (!result.ok) return false;
    setDraft(result.value.sessions.find((s) => s.id === current.id) ?? current);
    return true;
  };

  const startEdit = () => {
    setDraft(session);
    setEditStart(session);
    setTimeError(false);
  };
  const stopEdit = () => {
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
            <span class="stat-value">{formatVolume(summary.volume_kg)}</span>
          </div>
        </div>
      </div>

      {shown.exercises.map((exercise) => {
        const id = exercise.exercise_id;
        return (
          <div key={id} class="card exercise-card">
            <div class="exercise-title">
              <h2 class="exercise-name">{exercise.name}</h2>
              <span class="rest-label">
                {strings.workout.rest} {formatClock(exercise.rest_s)}
              </span>
            </div>
            <SetRows
              exercise={exercise}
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
      )}
    </section>
  );
}
