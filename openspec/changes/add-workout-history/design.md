# Design

## Context

- Sessions are stored in `AppState.sessions` (schema 3). Finished sessions have `ended_at`; the summary is the active session after finishing (`active_session_id` set, `ended_at` set).
- Set edits in `src/domain/session.ts` work only on the active session (`editActive`), and `updateSet`/`completeSet`/`addSet` also drive the rest timer and auto-end resume, which must not happen for past workouts.
- Pre-fill (`lastEndedSession`) and the day suggestion read finished sessions, so deleting a session changes both automatically.
- Depends on `add-workout-mvp` being archived first, because the `workout-session` delta adds to that capability.

## Goals / Non-Goals

**Goals:** a History tab with list and detail, set and time editing for finished workouts with estimated times, delete, undo finish, rename for today. No schema change.

**Non-Goals:** backfilling workouts done without the app, charts, adding or removing exercises in a past workout, re-timing other sets.

## Decisions

### H1 Separate pure functions for past workouts (`src/domain/history.ts`)
`updatePastSet`, `completePastSet`, `uncompletePastSet`, `addPastSet`, `removePastSet`, `setSessionTimes`, `deleteSession` take a session id and only accept finished sessions (`not_found` otherwise). They share small helpers with `session.ts` (set input parsing, session replacement) instead of adding flags to the live functions. Reason: the live functions have rest-timer and auto-end side effects; separate functions keep both paths simple and tested on their own. Alternative: a `sessionId` parameter on the live functions; rejected, it mixes two behaviors in one function.

### H2 Time estimate (`estimateCompletion(session, exerciseId, setId)`)
- Previous completion = latest completion in the same exercise before this set's position; interval = median of consecutive completion gaps in that exercise; fallback = `rest_s + 45 s`.
- Exercise without completions: base = latest completion in the workout (or `started_at`), plus the fallback.
- `ended_at = max(ended_at, estimate)`. Other sets are never re-timed.
- Median instead of mean: one long pause (talking, machine taken) does not distort the estimate.

### H3 Times
Start and end are edited as `HH:MM` on the workout's local date (`<input type="time">`, 24 h). `setSessionTimes` rejects `end <= start` with a new error code `invalid_time`. Seconds are set to 0 for edited times.

### H4 Undo finish
`reopenSession(state, now)` works only on the active, finished session and only while `now - lastCompletion < AUTO_END_AFTER_MS`; it clears `ended_at` and `end_reason`. This window guarantees that auto-end does not immediately end the reopened session again, without a new stored field.

### H5 Rename for today
`renameSessionExercise(state, exerciseId, name)` edits the running session's exercise snapshot name (trimmed, non-empty, `name_required`). Pre-fill links by `exercise_id`, so the next session uses the plan name again with this workout's values.

### H6 UI
- Fourth tab "History" (Workout, Plan, History, Data).
- List: one card per finished workout (newest first): day, "Sat, 28 Nov 2026 · 18:02–18:45", duration, sets, volume.
- Detail: back button, times (two time fields), stats, exercise cards reusing the set-row layout (reps × weight, check, remove, "+ Set"), "Delete workout" with confirm.
- Summary: "Continue workout" button while allowed.
- Running workout: tapping the exercise name turns it into a field (`Field`, commits on blur/Enter).

### H8 Edit mode with a draft (gym feedback: missing confirm button)
The detail view opens read-only. "Edit" copies the session into a component-level draft; every edit runs the same pure functions (H1, H2, H3) against `replaceSession(state, draft)` and keeps only the resulting session, so validation and estimates are identical. "Save" stores the draft with `saveSessionEdit(state, draft)` (session must still exist and be finished, end after start). "Cancel" drops the draft. The History screen stays mounted when switching tabs (hidden), so a draft is not silently lost; the back button asks before discarding a changed draft. "Delete workout" is only offered in read mode and keeps its own confirmation.

### H9 Layout fixes from device screenshots
- iOS time inputs have an intrinsic minimum width that overflowed the summary card: time fields sit in a two-column grid with `min-width: 0` and `appearance: none`.
- With the translucent status bar, content scrolled visibly behind the clock: a fixed backdrop of the safe-area height covers it on all screens.

### H7 Platform limits
Nothing in this change needs the network, background execution or notifications. Editing is local and saved synchronously like all other changes; the backup format is unchanged.

## Risks / Trade-offs

- [Estimated times are guesses] → shown like other times and editable via start/end; only end time moves automatically.
- [Deleting is irreversible] → explicit confirmation; backups keep older states.
- [Four tabs on a small screen] → labels stay short; tap targets unchanged.
- [`add-workout-mvp` not yet archived] → archive it before applying this change; tasks start with that check.
