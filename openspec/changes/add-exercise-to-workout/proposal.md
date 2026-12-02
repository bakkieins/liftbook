# Proposal

## Why

Gym feedback (2026-12-01): there was no way to add Hammer curls to a running workout. The user logged them as the last two sets of Reverse Flys. That puts wrong values into the Reverse Flys progress chart, and Hammer curls have no data at all.

## What Changes

- **Add an exercise during a workout.** "Add exercise" at the end of a running workout lists plan exercises that are not in the workout and accepts a new name.
  - "Today only" is the default: it adds the exercise to this workout only.
  - "Also in plan" appends the exercise to the training day as well.
- **Remove an exercise from a running workout** (feedback 2026-12-02). The exercise and all its sets leave today's workout; the plan stays unchanged. With completed sets the app asks first.
- **Add an exercise to a past workout.** In edit mode, a finished workout gets the same "Add exercise" action (today only). It becomes part of the draft, so Save keeps it and Cancel drops it.
- **One identity per name.** A new name that matches a plan exercise (ignoring case) is treated as that plan exercise. Its sets then count toward that exercise's progress chart.
- **Data fix stays manual (user decision).** The user corrects the Hammer curls workout themselves:
  1. add Hammer curls to the plan;
  2. in the past workout, add Hammer curls and enter the two sets;
  3. remove the two wrong sets from Reverse Flys.

  Workout volume is unchanged. The per-exercise charts follow.

## Capabilities

### New Capabilities
- None

### Modified Capabilities
- `workout-session`: new requirements "Add an exercise during a workout" (with its name and set rules) and "Remove an exercise from a running workout".
- `workout-history`: new requirement "Add an exercise to a past workout". The `workout-history` main spec is created when `add-workout-history` is archived, so that change must be archived first.

## Impact

- **Code:**
  - Domain: new `src/domain/add-exercise.ts`, reusing candidate and prefill logic from `swap.ts`.
  - UI: `WorkoutScreen.tsx`, `HistoryScreen.tsx`, a sheet based on `SwapSheet.tsx`.
  - Text: `strings.ts` and `strings.de.ts`.
- **Data:** no schema change. A session exercise already carries everything it needs.

## Out of scope

- Moving sets from one exercise to another. The user declined it.
- Removing an exercise from a past workout. Its sets can already be removed one by one in edit mode.
- Removing an exercise from the plan during a workout. The plan is edited in the Plan tab.
- Listing exercises that are not in the plan in the progress charts.
- "Also in plan" for past workouts. The plan is edited in the Plan tab.
