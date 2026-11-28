# Design

## Context

Start screen = `StartView` in `src/ui/WorkoutScreen.tsx` (day select + start button). History detail lives in `HistoryScreen` with internal view state. Progress queries exist in `src/domain/progress.ts`.

## Goals / Non-Goals

**Goals:** use the empty start screen for the day preview, the week and the last workout; keep "Start workout" at the top. **Non-Goals:** merging tabs, new charts.

## Decisions

### S1 Queries in `src/domain/progress.ts`
- `dayPreview(state, dayId)` → per planned exercise: id, name, target sets/reps, last top set `{ reps, weight_kg } | null` (heaviest completed set with a weight in the most recent finished workout containing the exercise; ties: the later set).
- `weekSummary(state, now)` → `{ workouts, volume_kg }` for finished workouts started on or after Monday 00:00 local time of `now`'s week.

### S2 Layout
Start card (day select, start button) stays first. Below it inside the same card: the preview rows (name; muted line "3 × 6–10 reps · last 8 × 80 kg"). Then a single "This week" row and the "Last workout" card, styled like a history list item with a chevron.

### S3 Opening a workout across tabs
`App` keeps `historyRequest: { id, nonce } | null`; tapping the last workout sets it and switches to the History tab. `HistoryScreen` reacts to a new nonce by opening that workout (its back button then returns to the list). The History screen is already kept mounted (design H8 of `add-workout-history`).

### S4 Platform limits
None affected.

## Risks / Trade-offs

- [Longer start screen] → the start button stays above the fold; the preview is short (5 rows per day in the user's plan).
- [Week start differs by culture] → Monday chosen (user is in Germany); stated in the spec.
