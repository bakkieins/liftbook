# Tasks

## 1. Preconditions

- [x] 1.1 Confirm `add-workout-mvp` is archived and `openspec/specs/workout-session` exists; verify `openspec validate add-workout-history --strict` passes against the archived specs (done: MVP archived 2026-11-28, specs in openspec/specs, validate green)

## 2. Domain (spec: workout-history, workout-session)

- [ ] 2.1 Write failing tests for "Finished workouts listed", "No workouts yet" and "Running workout not listed", then add the list query (finished sessions, newest first, with summary values); verify tests pass
- [ ] 2.2 Write failing tests for "Correct a weight" and "Invalid value rejected", then add `updatePastSet`, `addPastSet`, `removePastSet`, `uncompletePastSet` for finished sessions only; verify tests pass
- [ ] 2.3 Write failing tests for "Forgotten last set", "End time moves with the estimate", "Single earlier set uses rest time" and "Exercise without any completed set", then add `estimateCompletion` and `completePastSet`; verify tests pass
- [ ] 2.4 Write failing tests for "Correct the end time" and "End before start rejected", then add `setSessionTimes` and the `invalid_time` error; verify tests pass
- [ ] 2.5 Write failing tests for "Delete confirmed" and "Delete cancelled", then add `deleteSession`; verify tests pass
- [ ] 2.6 Write failing tests for "Finished by mistake" and "Too late to continue", then add `reopenSession`; verify tests pass
- [ ] 2.7 Write failing tests for "Machine taken" (rename) and "Empty name rejected", then add `renameSessionExercise`; verify tests pass

## 3. UI

- [ ] 3.1 Add the History tab with the list and the empty state; verify in the browser at 390 px with the sample backup
- [ ] 3.2 Add the workout detail: set editing, time fields, stats, delete with confirmation; verify in the browser that a forgotten last set extends the end time and that a deleted workout disappears
- [ ] 3.3 Add "Continue workout" to the summary and tap-to-rename for exercises in a running workout; verify in the browser

## 4. Verification

- [ ] 4.1 Run `npm test`, `npm run typecheck` and `openspec validate add-workout-history --strict`; verify all green
- [ ] 4.2 After the user's go: deploy and verify the new version is served; on the iPhone the user corrects the 43:02 workout via History, undoes a finish once, renames an exercise for today, and confirms the History tab is usable one-handed
- [ ] 4.3 iPhone checklist carried over from `add-workout-mvp` 9.1, each item with its outcome: "Add to home screen", "Gym without reception", "Long rest", "Re-acquire after returning", "Rest over" (sound with silent switch off/on, with YouTube Music playing; does music resume?), "Opened in a browser tab", "Backup when finishing a workout", "Installed but persistence denied", hold-to-drag on touch, "Update available mid-workout"; record the audio outcome in the archived design D7 notes or a follow-up change
