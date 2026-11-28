# Proposal

## Why

The user trains a six-day split (Push/Pull/Legs, each in an A and a B variant) and wants to log today's workout on an iPhone with per-exercise rest times and last session's weights at hand. No existing app fits this lean, tailored flow (see docs/decisions/0001). This change delivers the smallest version that can be used in the gym today, so real training experience drives the next iterations.

## What Changes

- Configure a training plan: an ordered rotation of training days (six in practice), each with an ordered list of free-text exercises, a rest time per exercise and a starting number of sets.
- Run a workout: the app suggests the next day in the rotation, the user can pick another day, sets are pre-filled from the last session of that day, each set is one row (weight, reps, done), sets can be added and removed freely, exercises can be reordered for today only by drag and drop, and a total workout timer runs.
- Rest timer: completing a set starts that exercise's rest countdown with an audible and visual signal; no timer after the last set of an exercise.
- Stale sessions end automatically after 10 minutes without a completed set, back-dated by the session's average set interval, and resume if another set is completed.
- Data safety: every input is stored on the device immediately; the app requests persistent storage, warns when data is at risk, and offers a one-tap backup file after each workout plus restore from a backup.
- App shell: installable on the iPhone home screen, works offline, keeps the screen awake during a workout, never reloads itself during a running workout.

## Capabilities

### New Capabilities
- `training-plan`: training days in rotation order, their exercises, per-exercise rest time and starting set count.
- `workout-session`: selecting the day, pre-filling, logging sets, reordering, total timer, finishing, auto-ending and the end-of-workout summary.
- `rest-timer`: the per-exercise rest countdown between sets and its signal.
- `data-safety`: immediate on-device persistence, persistence warnings, backup export and restore.
- `app-shell`: installation, offline use, screen wake and safe updates.

### Modified Capabilities
- None (first change).

## Out of scope

- Export formatted for Apple Notes (next iteration).
- Backfilling past workouts, progress charts.
- Rest alarm while the iPhone is locked or the app is in the background (depends on the iOS Shortcuts spike).
- Google Health start/stop, Focus mode.
- Exercise database, swap suggestions, warm-up marking, progression hints.
- Automatic off-device backup, sync between devices, accounts.

## Open points

- [NEEDS CLARIFICATION] Whether the rest signal is audible with the iPhone silent switch on and while music is playing; verified on the device during this change, outcome recorded in design.md.

## Impact

- New web app in `src/` (no code exists yet); new build, test and deploy tooling.
- Hosting on GitHub Pages from a public repository; the first push needs an explicit go from the user and a prior privacy review.
- No external services or network requests at runtime.
