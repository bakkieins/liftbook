# Proposal

## Why

User feedback after `add-weight-units`: in the gym some equipment is labelled in pounds (e.g. cable stacks) and some in kilograms (plates, dumbbells). Switching the whole app is too coarse. During a workout the user wants to tap the unit label of a set row and see the weight converted, for that exercise.

## What Changes

- In a running workout the unit label next to the weight ("kg"/"lb") is a button. Tapping it switches that exercise to the other unit; all its weights are shown converted immediately.
- The exercise remembers its unit in the plan, so the next workout of that exercise starts in the same unit. Choosing the app's default unit again makes the exercise follow the default.
- Everything that shows one exercise's weights uses its unit: set rows (live and history), plan start weight, start screen preview, exercise progress, the Notes summary. Totals across exercises (workout volume, week) keep the app's unit.
- Storage stays in kilograms (schema 6 adds the optional per-exercise unit).

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `weight-units`: adds a per-exercise unit with a quick switch during a workout.

## Impact

- Domain: `weight_unit` (nullable) on plan and session exercises, schema 6 migration and validation, `setExerciseUnit`, `exerciseUnit`. Swap carries the unit.
- UI: unit button in set rows; unit lookup per exercise in plan, start screen, history, progress, export.
- No new dependencies.

## Out of scope

- A unit per set; unit switching in past workouts' edit mode.
- A unit switch in the plan editor (the unit follows the last choice in a workout).

## Open points

- [NEEDS CLARIFICATION] None. Decided by the user: the switch applies per exercise.
