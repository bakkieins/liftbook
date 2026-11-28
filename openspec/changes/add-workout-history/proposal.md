# Proposal

## Why

After the first gym session the user could not find the workout again: finished workouts are stored but there is no screen for them (feedback 22). The first workout also lacked its last set and rest, so its duration (43:02) is too short, and there is no way to fix it (21). The user also wants to undo an accidental "Finish workout" (19), correct past workouts with sensible times (20), and rename an exercise for one session when a machine is taken (15).

## What Changes

- New **History** tab: finished workouts, newest first, with date, training day, time range, duration, sets and volume.
- Opening a workout shows its exercises and sets and lets the user:
  - change reps and weight, add, complete, uncomplete and remove sets;
  - set start and end time by hand;
  - delete the whole workout after confirmation.
- Sets completed afterwards get an **estimated completion time**: the previous completion in that exercise plus the session's usual interval between sets of that exercise (fallback: rest time plus 45 s). If that lies after the end, the end time moves with it.
- **Undo finish** on the summary right after finishing, while the last completed set is less than 10 minutes ago; the workout continues as if never finished.
- **Rename an exercise for today** during a running workout; the plan stays unchanged.

## Capabilities

### New Capabilities
- `workout-history`: listing finished workouts and viewing, editing (sets, times) and deleting them, including time estimates for sets added afterwards.

### Modified Capabilities
- `workout-session`: adds "Undo finish" and "Rename an exercise for today". The capability is introduced by `add-workout-mvp`, which must be archived before this change.

## Impact

- Domain: session edits take a session id instead of only the active session; new pure functions for estimates, times, delete, reopen, rename. Data model unchanged (schema 3).
- UI: fourth tab, history list and detail screen; summary gets "Continue workout"; exercise name becomes editable in a running session.
- No new dependencies.

## Out of scope

- Adding a workout for a past date that was done without the app (later change).
- Charts and per-exercise progress (`add-progress-charts`).
- Editing a past workout's exercise list (adding or removing exercises) or its training day.
- Adjusting completion times of other sets when one set is changed or removed.

## Open points

- [NEEDS CLARIFICATION] None blocking. Assumption: a past workout's time fields use the workout's own date; crossing midnight is not supported in v1 of this feature.
