# Design

## Context

- `src/domain/swap.ts` already has the building blocks:
  - plan candidates (`swapCandidates`: by day, excluding the running workout's exercises, each name once);
  - prefill from the last logged workout (`lastLogged`);
  - the plan-copy identity rule (W2 of `add-exercise-swap`).
- Past workouts are edited as a draft. `HistoryScreen` runs domain functions on `replaceSession(state, draft)` and stores the result only on Save (H8 of `add-workout-history`).
- Progress charts list plan exercises and pick a workout's sets by `exercise_id` (`src/domain/progress.ts`). Workout volume sums all completed sets of a workout.

## Goals / Non-Goals

**Goals:**
- One domain function shared by the running and the past workout.
- One reusable picker sheet.
- An added plan exercise counts toward that exercise's chart.

**Non-Goals:**
- A new schema.
- Charts for exercises that are not in the plan.
- Changing how swap matches names.

## Decisions

### E1 Domain API (`src/domain/add-exercise.ts`, pure)
- `exerciseCandidates(state, session)`: the logic of `swapCandidates`, generalized to any session. `swapCandidates(state)` becomes `exerciseCandidates(state, runningSession(state))`, so the swap behaviour is unchanged. It lives in `swap.ts` next to `findPlanned` and `lastLogged` (avoids an import cycle) and is re-exported by `add-exercise.ts`.
- `addExerciseToWorkout(state, target, scope, newId)` works on the running session and appends at the end.
  - Errors: `no_running_session`, `not_found`, `name_required`, `name_taken`.
- `addExerciseToPastWorkout(state, sessionId, target, newId)` works on a finished session and appends at the end, today only.
  - Errors: `not_found`, `name_required`, `name_taken`.
- `target` reuses `SwapTarget = { kind: 'planned', exercise_id } | { kind: 'new', name }`.

### E2 Name resolution
- A new name is cleaned with `cleanName`.
- If it equals a name already in the session (ignoring case), the add fails with `name_taken`.
- If it equals a plan exercise name (ignoring case, first match in plan order), it becomes `{ kind: 'planned', exercise_id }`.
- A planned target already in the session also fails with `name_taken`. The picker never offers it.

### E3 Identity (consistent with swap W2)
- **Today only.**
  - Planned target: the session exercise uses the plan id, so its sets count toward that exercise's chart.
  - New name: a fresh id. That exercise has no chart until it is in the plan.
- **Also in plan** (running workout only).
  - If the target is already in this workout's training day, nothing is added to the plan and the plan id is used.
  - Otherwise a new plan exercise with a fresh id is appended to the day, and the session uses that id. For a planned target from another day it is a copy, the same as a swap "also in plan".

### E4 Prefill
- **Planned target.** Sets come from the completed sets of its most recent finished workout. The count equals that workout's sets, and values are taken in order. If there is none, `start_sets` open sets with start weight and minimum target reps.
- **New name.**
  - Session exercise: one open set with empty weight and empty reps, `rest_s = DEFAULT_REST_S`, null targets, `weight_unit` null.
  - With "also in plan", the plan exercise gets the plan defaults (`addExercise` in `plan.ts`).
- All added sets are open. In a past workout, completing them uses the existing estimated-time rule.

### E5 UI
- `SwapSheet` becomes a generic `ExerciseSheet`. Props:
  - title;
  - `showScope`;
  - candidates;
  - `onPick(target, scope) → ErrorCode | null`.
- `SwapSheet` keeps its behaviour through it.
- **Running workout:** a "+ Exercise" button below the last exercise card opens the sheet with the scope switch.
- **Past workout:** in edit mode, a "+ Exercise" button below the last exercise opens the sheet without the scope switch. The pick goes through the draft `apply()`, so Cancel discards it.
- New strings go into `strings.ts` and `strings.de.ts`.

### E6 Platform limits
None affected. The change is pure data and UI. No dependency, so no decision record.

### E7 Remove an exercise (running workout)
- **Domain.** `removeExerciseFromWorkout(state, exerciseId)` in `src/domain/add-exercise.ts`; errors `no_running_session`, `not_found`. It removes the session exercise only; the plan and the rest timer stay unchanged. A workout may end up with no exercises.
- **Confirmation.** The UI asks via the existing confirm dialog only when the exercise has completed sets, and names their count. Open sets alone are cheap to re-add, so no question.
- **Place.** A "Remove from this workout" button at the bottom of the exercise sheet in swap mode (opened by ⇄ on the card). No new icon on the card, which is already full on narrow screens.

## Risks / Trade-offs

- **A typed name silently becomes the plan exercise.** This is intended, so charts stay together. The sheet shows the plan list first, so the match is unsurprising.
- **"Also in plan" with another day's exercise creates a copy with its own chart.** This matches swap. The user can instead add the exercise from the Plan tab to keep one id.
- **Archive order.** `workout-history` is created as a main spec when `add-workout-history` is archived. Archive that change before this one.
