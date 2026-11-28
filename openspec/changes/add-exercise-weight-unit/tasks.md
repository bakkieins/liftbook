# Tasks

## 1. Domain (spec: weight-units)

- [x] 1.1 Schema 6 (`weight_unit` on plan and session exercises), migration, validation, fixture and manifest; session start and swap copy the unit; tests for migration and snapshot; verify tests pass
- [x] 1.2 Tests for "Tap the unit", "Remembered next time", "Back to the default" and "Exercise not in the plan", then implement `setExerciseUnit` and `exerciseUnit`; test "Exercise in pounds, app in kilograms" with the export text; verify tests pass

## 2. UI

- [x] 2.1 Unit button in the running workout's set rows; per-exercise unit in plan, start preview, history, progress and export; verify in the browser (done: app in lb, tap on bench press "lb" → 132.28 lb shown as 60 kg, plan stores kg; tap again → back to lb and plan null; entry "62,5" in kg stored as 62.5 kg; plan shows "Start weight (kg)" for bench press and lb for cable fly)

## 3. Verification

- [ ] 3.1 Run `npm test`, `npm run typecheck`, `npm run build` and `openspec validate add-exercise-weight-unit --strict`; deploy and verify the new version is served; manual check on iPhone Safari: tap the unit during a workout
