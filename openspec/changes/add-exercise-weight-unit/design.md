# Design

## Context

`add-weight-units` stores kilograms and converts at the edges with the app unit `settings.weight_unit`. Session exercises are snapshots of plan exercises (`exercise_id` = plan id) made at session start; swaps can add exercises that are not in the plan.

## Goals / Non-Goals

**Goals:** one-tap unit switch per exercise during a workout, remembered in the plan. **Non-Goals:** per-set units, editing units in the plan editor.

## Decisions

### X1 Data (schema 6)
`weight_unit: 'kg' | 'lb' | null` on `PlannedExercise` and `SessionExercise`; `null` = follow the app unit. Migration v5→v6 adds `null` everywhere; backups 1–6 accepted. A session exercise snapshots the plan's value at session start (and on swap).

### X2 Effective unit
`exerciseUnit(override, settings)` = `override ?? settings.weight_unit`. Volumes and week totals keep the app unit, because they add up exercises with different units.

### X3 Switching
`setExerciseUnit(state, exerciseId, unit)` on the running session: stores `unit`, or `null` when it equals the app unit, on the session exercise and on every plan exercise with that id (the plan id is unique). Not in the plan → session only.

### X4 UI
`SetRows` gets an optional `onToggleUnit`; when set, the unit label is a button (large enough tap target, same look as the label with a subtle underline). Only the running workout passes it. Other places look up the exercise's unit: plan editor (planned value), start preview (planned value), history and progress (session value; progress uses the plan's current value, falling back to the latest session value), Notes export (session value per exercise).

### X5 Platform limits
None affected.

## Risks / Trade-offs

- [Charts mix units over time if the unit changes] → charts convert all points to the exercise's current unit, so the line stays continuous.
