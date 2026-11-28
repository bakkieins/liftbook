# Proposal

## Why

The user logs every set but cannot see progress. The original wish list asked for "weight per exercise and total weight per day over time", and gym feedback 18 asks to tap an exercise and see its weight history.

## What Changes

- **Exercise progress** (per planned exercise, kept separate per training day):
  - the heaviest completed set per workout over time (line);
  - the exercise volume per workout over time (line), as a second chart, not a second axis;
  - below, a list of past workouts with their sets ("80 × 8, 80 × 8, 77.5 × 7"), newest first.
- **Workout volume**: total volume of each finished workout over time (columns, colored by training day, with legend), for the most recent 30 workouts.
- **Where**: top of the History tab shows the workout volume chart and a list of exercises grouped by training day; tapping an exercise name in a past workout opens its progress.
- Touching a chart shows the date and value of the nearest workout.

## Capabilities

### New Capabilities
- `progress`: exercise progress (heaviest set, exercise volume, set list) and workout volume over time, opened from the history.

### Modified Capabilities
- None. The History tab (from `add-workout-history`) gains content but its requirements do not change.

## Impact

- Domain: pure progress queries over finished sessions (`src/domain/progress.ts`).
- UI: hand-built SVG chart components (no chart library), progress screen, History tab header.
- No new dependencies, no data model change.

## Out of scope

- Estimated 1RM, personal-record badges, goals.
- Combining same-named exercises across training days (user chose separate).
- Date-range filters (all data for exercises; last 30 workouts for the volume chart).
- Charts during a running workout.

## Open points

- [NEEDS CLARIFICATION] None. Assumption: bodyweight sets (no weight) count as 0 kg for volume and are ignored for the heaviest set.
