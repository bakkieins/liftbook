# Tasks

## 1. Preconditions

- [x] 1.1 Confirm `add-workout-mvp` is archived and `openspec/specs/workout-session` exists; verify `openspec validate add-workout-history --strict` passes against the archived specs (done: MVP archived 2026-11-28, specs in openspec/specs, validate green)

## 2. Domain (spec: workout-history, workout-session)

- [x] 2.1 Write failing tests for "Finished workouts listed", "No workouts yet" and "Running workout not listed", then add the list query (finished sessions, newest first, with summary values); verify tests pass
- [x] 2.2 Write failing tests for "Correct a weight" and "Invalid value rejected", then add `updatePastSet`, `addPastSet`, `removePastSet`, `uncompletePastSet` for finished sessions only; verify tests pass
- [x] 2.3 Write failing tests for "Forgotten last set", "End time moves with the estimate", "Single earlier set uses rest time" and "Exercise without any completed set", then add `estimateCompletion` and `completePastSet`; verify tests pass
- [x] 2.4 Write failing tests for "Correct the end time" and "End before start rejected", then add `setSessionTimes` and the `invalid_time` error; verify tests pass
- [x] 2.5 Write failing tests for "Delete confirmed" and "Delete cancelled", then add `deleteSession`; verify tests pass
- [x] 2.6 Write failing tests for "Finished by mistake" and "Too late to continue", then add `reopenSession`; verify tests pass
- [x] 2.7 Write failing tests for "Machine taken" (rename) and "Empty name rejected", then add `renameSessionExercise`; verify tests pass

## 3. UI

- [x] 3.1 Add the History tab with the list and the empty state; verify in the browser at 390 px with the sample backup (done: 4 tabs, list item "Push A | 52 min | Thu, 15 Jan 2026 · 19:00–19:52 | 6 sets · 2,143 kg", empty state)
- [x] 3.2 Add the workout detail: set editing, time fields, stats, delete with confirmation; verify in the browser that a forgotten last set extends the end time and that a deleted workout disappears (done: forgotten set estimated 18:25+3:00, end 18:00 rejected and field reset, end 20:05 gives 1 h 05 min, delete with dialog empties the list)
- [x] 3.3 Add "Continue workout" to the summary and tap-to-rename for exercises in a running workout; verify in the browser (done: summary 1 min after finishing offers "Continue workout" and resumes; rename changes the session name only)

## 5. Device feedback (edit mode, layout)

- [x] 5.1 Write failing tests for `saveSessionEdit` ("Save applies all changes", rejects a missing or running session and end before start), then implement it; verify tests pass
- [x] 5.2 Read-only detail with "Edit", draft editing, "Save"/"Cancel", confirm on back with unsaved changes, History kept mounted across tabs ("Read-only by default", "Cancel discards all changes", "Leaving with unsaved changes"); verify in the browser at 390 px (done: read-only by default, cancel keeps 40 kg, back asks "Discard changes?", draft survives a tab switch, typing then tapping Save at once stores the value)
- [x] 5.3 Fix the time field overflow and add the status-bar backdrop (design H9); verify at 390 px and on the iPhone screenshot spots (done at 390 px: time fields 13 px inside the card; confirmed on the iPhone by the user 2026-11-28: fields inside the card, status bar area stays black, edit workflow fits)

## 4. Verification

- [x] 4.1 Run `npm test`, `npm run typecheck` and `openspec validate add-workout-history --strict`; verify all green
- [ ] 4.2 After the user's go: deploy and verify the new version is served; on the iPhone the user corrects the 43:02 workout via History, undoes a finish once, renames an exercise for today, and confirms the History tab is usable one-handed (deployed 2026-11-28: live bundle index-bjirM6Ao.js contains the change and is precached; iPhone part pending)
- [ ] 4.3 iPhone checklist carried over from `add-workout-mvp` 9.1, each item with its outcome: "Add to home screen", "Gym without reception", "Long rest", "Re-acquire after returning", "Rest over" (sound with silent switch off/on, with YouTube Music playing; does music resume?), "Opened in a browser tab", "Backup when finishing a workout", "Installed but persistence denied", hold-to-drag on touch, "Update available mid-workout"; record the audio outcome in the archived design D7 notes or a follow-up change
