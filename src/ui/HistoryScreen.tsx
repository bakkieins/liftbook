// History tab: finished workouts and editing them (spec: workout-history, design H6).
import { useState } from 'preact/hooks';
import {
  addPastSet,
  completePastSet,
  deleteSession,
  finishedSessions,
  removePastSet,
  setSessionTimes,
  uncompletePastSet,
  updatePastSet,
} from '../domain/history';
import { summarize } from '../domain/session';
import type { Session } from '../domain/types';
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
  const [timeError, setTimeError] = useState(false);
  const summary = summarize(session, Date.now());

  const setTimes = (start: string, end: string) => {
    const error = run((s) => setSessionTimes(s, session.id, onWorkoutDate(session, start), onWorkoutDate(session, end)));
    setTimeError(error !== null);
  };
  const start = formatTime(session.started_at);
  const end = session.ended_at ? formatTime(session.ended_at) : start;

  return (
    <section class="screen">
      <div class="row">
        <button class="btn" onClick={onBack}>
          ← {H.back}
        </button>
        <h1 class="grow">{session.day_name}</h1>
      </div>

      <div class="card summary">
        <p class="muted">{formatDate(session.started_at)}</p>
        <div class="row">
          <label class="time-field">
            <span class="stat-label">{H.start}</span>
            <input class="field" type="time" value={start} onChange={(e) => setTimes((e.target as HTMLInputElement).value, end)} />
          </label>
          <label class="time-field">
            <span class="stat-label">{H.end}</span>
            <input class="field" type="time" value={end} onChange={(e) => setTimes(start, (e.target as HTMLInputElement).value)} />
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

      {session.exercises.map((exercise) => {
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
              on={{
                update: (setId, input) => run((s) => updatePastSet(s, session.id, id, setId, input)) === null,
                toggle: (setId, done) =>
                  run((s) => (done ? uncompletePastSet(s, session.id, id, setId) : completePastSet(s, session.id, id, setId))),
                remove: (setId) => run((s) => removePastSet(s, session.id, id, setId)),
                add: () => run((s) => addPastSet(s, session.id, id)),
              }}
            />
          </div>
        );
      })}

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
    </section>
  );
}
