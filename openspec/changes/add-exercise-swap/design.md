# Design

## Context

A running session copies each planned exercise into a `SessionExercise` (`exercise_id` = plan exercise id, rest, targets, sets prefilled from the last workout of that day or from start values). Progress groups by `exercise_id`. Renaming for today keeps the id.

## Goals / Non-Goals

**Goals:** swap in two taps with correct identity and sensible prefill. **Non-Goals:** exercise library, plan-screen swap, past workouts.

## Decisions

### W1 Domain API (`src/domain/swap.ts`)
- `swapCandidates(state)` → days in plan order with exercises not in the active session, first occurrence of each name (case-insensitive).
- `swapExercise(state, exerciseId, target, scope, newId)` with `target = { kind: 'planned', exercise_id } | { kind: 'new', name }` and `scope = 'today' | 'plan'`. Errors: `no_running_session`, `not_found`, `name_required`, `not_in_plan`.

### W2 Identity
- Today only + planned target: `exercise_id` = the target's plan id, so the sets count toward that exercise.
- Today only + new name: a fresh id (own identity; not listed under plan progress).
- Also in plan: a new plan exercise with a fresh id replaces the old one in the day; the session exercise uses that id. The old id keeps its past workouts.

### W3 Prefill
Weights and reps come from the target's most recent finished workout containing it (completed sets in order; extra open sets repeat the last value); otherwise start weight and minimum target reps. New name: weight empty, reps = the original open sets' reps.

### W4 Completed sets
If the exercise has completed sets, its open sets are removed from it and the replacement is inserted after it; open-set count 0 → one set. The current set marker then moves to the replacement automatically (first open set in order).

### W5 UI
Swap button (⇄) next to the drag handle on each exercise card of a running workout. A bottom sheet (existing modal styles) shows the scope switch, the candidate list grouped by day and a new-name input with "Use". One tap on a candidate applies and closes the sheet.

### W6 Platform limits
None affected.

## Risks / Trade-offs

- [Today-only swaps to another day's exercise mix two days' identities] → by design: it is the same exercise in the plan, so its progress should include it.
