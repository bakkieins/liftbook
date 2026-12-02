# Tasks

## 1. Domain

- [x] 1.1 Tests first (scenarios of both requirements): `exerciseCandidates`, name resolution (match plan, `name_taken`, `name_required`), prefill from last logged and from start values, new name with one empty set
- [x] 1.2 Implement `src/domain/add-exercise.ts` (`exerciseCandidates`, `addExerciseToWorkout`, `addExerciseToPastWorkout`); make `swapCandidates` use `exerciseCandidates`; swap tests stay green
- [x] 1.3 Tests and implementation for "Also in plan": appended to the training day; target already in that day keeps its id; planned target from another day becomes a copy with a fresh id
- [x] 1.4 Tests and implementation for `removeExerciseFromWorkout`: removes only the session exercise, plan unchanged, `not_found`, `no_running_session`, last exercise leaves an empty running workout

## 2. UI

- [x] 2.1 Generalize `SwapSheet` into `ExerciseSheet` (title, optional scope switch, candidates, `onPick`); swap uses it unchanged
- [x] 2.2 Running workout: "+ Exercise" below the last exercise card opens the sheet with scope; error text for `name_taken` and `name_required`
- [x] 2.3 Past workout: "+ Exercise" in edit mode opens the sheet without scope and adds to the draft; Cancel drops it
- [x] 2.4 "Remove from this workout" in the exercise sheet (swap mode); confirm dialog with the completed-set count only when sets are completed (design E7)
- [x] 2.5 Strings in `strings.ts` and `strings.de.ts`; the strings test stays green

## 3. Verification

- [ ] 3.1 Run `npm test`, `npm run typecheck` and `npm run build`; browser check of adding (both flows) and removing (with and without completed sets) in English and German; then on iPhone:
  - add Hammer curls to the plan;
  - fix the past workout by adding Hammer curls with 2 sets and removing the 2 wrong Reverse Flys sets;
  - check that the Hammer curls and Reverse Flys charts and the workout volume are correct.
