# Proposal

## Why

Core job 2 of the constitution: swap an exercise quickly. In the gym a machine is taken or broken and another exercise is done instead. Today the user can only rename an exercise for the day, which keeps its identity, so the replacement's sets end up in the wrong exercise's progress and its weights start from the wrong values.

## What Changes

- Each exercise in a running workout gets a swap button. A sheet lists the plan's other exercises (by day) and offers a new name; a switch at the top chooses "Today only" (default) or "Also in plan". One tap on a target swaps: two taps in total.
- The replacement takes the target's rest time, targets and last logged weights; the number of open sets stays.
- Sets already completed stay with the original exercise; the replacement is inserted right after it with the remaining sets.
- "Also in plan" replaces the exercise in this day's plan for future workouts; past workouts keep the original exercise.

## Capabilities

### New Capabilities
- `exercise-swap`: swap during a workout, for today or also in the plan.

### Modified Capabilities
- None (renaming for today stays as it is).

## Impact

- Domain: `src/domain/swap.ts` (pure, tested). UI: swap button on the exercise card, swap sheet.
- No data model change, no new dependencies.

## Out of scope

- A separate swap action on the Plan screen (the plan's exercises can already be renamed, added and deleted there).
- An exercise library or suggestions of similar exercises.
- Swapping in past workouts.

## Open points

- [NEEDS CLARIFICATION] None. Assumptions: a target picked from another day counts toward that exercise's progress when swapped for today only; with "Also in plan" the replacement becomes a new plan exercise of this day with its own progress.
