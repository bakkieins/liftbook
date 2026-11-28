# Tasks

## 1. Setup

- [x] 1.1 Scaffold Vite + Preact + TypeScript with the exact versions from design D1 (`--save-exact`), `base: "/liftbook/"`; verify `npm run build` succeeds and `npm run dev` serves an empty app shell
- [x] 1.2 Add Vitest and the scripts `test`, `typecheck`, `build`, `dev`; verify `npm test` runs a placeholder test green and `npm run typecheck` passes
- [x] 1.3 Create the folder layout from design D2 and fill the Stack and Commands sections in CLAUDE.md; verify the documented commands run as written

## 2. Training plan domain (spec: training-plan)

- [x] 2.1 Define the AppState types from design D4 and an empty initial state; verify typecheck passes
- [x] 2.2 Implement day operations (create, rename, delete, reorder) with tests for "Six-day split" and "Reorder days"; verify tests pass
- [x] 2.3 Implement exercise operations with defaults and validation, with tests for "Add exercises in order", "Empty name rejected", "Individual rest times", "Defaults for a new exercise", "Invalid rest time rejected"; verify tests pass
- [x] 2.4 Implement rename with stable id, with the test "Rename keeps history" (completed together with 3.2); verify test passes

## 3. Workout session domain (spec: workout-session)

- [x] 3.1 Implement the day suggestion with tests "Next day in rotation", "Wrap around", "First use", "Deleted day"; verify tests pass
- [x] 3.2 Implement session start with pre-fill and snapshots, with tests "Values from last session", "No history", "Last session of another day is ignored", "Edit during workout", "Rename keeps history"; verify tests pass
- [x] 3.3 Implement day switching with tests "Switch before logging", "Switch after logging needs confirmation" (confirmation as an explicit input); verify tests pass
- [x] 3.4 Implement set operations (edit, complete, undo, add, remove, validation) with tests "Complete a set", "Undo completion", "Decimal comma input", "Invalid reps rejected", "Add a fourth set", "Add a set to an empty exercise"; verify tests pass
- [x] 3.5 Implement session reorder with the test "Machine taken"; verify test passes
- [x] 3.6 Implement elapsed time, finish and discard with tests "Correct after background", "Finish", "Discard empty session"; verify tests pass
- [x] 3.7 Implement auto-end and resume with tests "Average interval", "Single set", "Evaluated on reopen", "Waiting for a machine"; verify tests pass
- [x] 3.8 Implement the summary (duration, sets, volume) with the test "Summary values"; verify test passes

## 4. Rest timer domain (spec: rest-timer)

- [x] 4.1 Implement rest start, replace and the last-row rule with tests "Different rest per exercise", "No rest after the last set", "Set added after the last row", "New set replaces running countdown"; verify tests pass
- [x] 4.2 Implement adjust, skip and the derived remaining/overrun state with tests "Extend", "Skip", "Rest over" (state level), "Returning after background"; verify tests pass

## 5. Backup and storage (spec: data-safety)

- [x] 5.1 Implement backup serialization and the structural validator with tests "Backup content" (round trip), "Invalid file", "Restore cancelled", "Restore confirmed"; verify tests pass
- [x] 5.2 Add a fictional sample backup in `data/sample/sample-backup.json` and list it in `data/manifest.json`; verify the validator accepts it in a test
- [x] 5.3 Implement the localStorage adapter (load, synchronous save, failure reporting, 3 MB size warning) with tests "Reload during workout" and "Storage write fails" against a fake storage; verify tests pass

## 6. User interface

- [x] 6.1 Build the app frame with three tabs (Workout, Plan, Data) and `strings.ts`; verify in the dev server that all tabs render on a 390 px wide viewport
- [x] 6.2 Build the Plan screen (days and exercises: add, edit, delete, drag to reorder, rest and set fields) with SortableJS per design D6; verify a six-day plan can be entered in the dev server and survives reload
- [x] 6.3 Build the Workout screen (suggested day, day picker, start, exercise cards with set rows, add/remove set, drag handle, total timer, finish) and the empty-plan state; verify a full workout can be logged in the dev server
- [x] 6.4 Build the rest bar (countdown, +15, -15, skip, "Rest over" with overrun); verify in the dev server with a 10-second rest
- [x] 6.5 Build the summary view with the save-backup action, and the Data screen (backup, restore with confirmation, last backup date, warnings, error banner); verify backup and restore round trip in the dev server

## 7. Platform adapters (spec: app-shell, rest-timer, data-safety)

- [x] 7.1 Implement the audio beep (Web Audio, unlocked on tap, audioSession "transient" when available); verify the beep plays in desktop Safari (done in Chrome: three tones scheduled at rest end; Safari/iPhone audibility moves to 9.1)
- [x] 7.2 Implement wake lock acquire/release/re-acquire tied to the running session; verify via console log in the dev server
- [x] 7.3 Implement share-or-download for the backup file; verify the download fallback in a desktop browser
- [x] 7.4 Implement the persistence request and the standalone/persistence warning banner; verify the banner shows in a normal browser tab
- [x] 7.5 Configure vite-plugin-pwa (manifest, icons 180/192/512, precache, prompt updates applied only without a running session); verify `npm run build && npm run preview` works offline in the browser after first load

## 8. Deploy

- [x] 8.1 Add the GitHub Actions workflow for GitHub Pages (build, upload, deploy on push to main); verify it is valid YAML and the build step runs locally
- [x] 8.2 Run the privacy-review agent on the repository; verify it reports no secrets or personal data
- [x] 8.3 After the user's explicit go: create the public repo `liftbook`, push, enable Pages; verify the app loads from the Pages URL on the iPhone (deployed 2026-11-28 to https://bakkieins.github.io/liftbook/, HTTP checks green; iPhone load confirmed by the user training with it)

## 9. Device verification on iPhone Safari (integration)

- [x] 9.1 Moved to `add-workout-history` task 4.3 by the user's decision on 2026-11-28 (archive the MVP before the device checklist). Original: Manual checklist from the home-screen install, each item ticked with its outcome: "Add to home screen", "Gym without reception", "Long rest", "Re-acquire after returning", "Rest over" (sound with silent switch off/on, with YouTube Music playing), "Opened in a browser tab", "Backup when finishing a workout" via share sheet to Files, "Installed but persistence denied" (no banner), "Machine taken" drag gesture, "Update available mid-workout"; record the audio outcome in design D7
- [x] 9.2 Run `npm test`, `npm run typecheck` and `openspec validate add-workout-mvp --strict`; verify all green

## 10. Revisions after first device feedback (data-safety)

- [x] 10.1 Implement the banner decision as a pure function with tests "Opened in a browser tab" and "Installed but persistence denied", show the calm status line on the Data screen, and re-request persistence on the workout-start tap; verify tests pass and no banner shows in a simulated standalone/denied state
- [x] 10.2 Open the backup share/download directly from the finish tap and keep the summary button, with checks for "Backup when finishing a workout" and "Backup offer dismissed" in the browser (download fallback captured); verify last backup date updates only after saving
- [x] 10.3 Deploy and verify on the Pages URL that the new version is served (service worker update); verify `npm test`, `npm run typecheck` and `openspec validate add-workout-mvp --strict` are green

## 11. Rep ranges (spec: training-plan, workout-session, data-safety)

- [x] 11.1 Write failing tests for "Older data formats are upgraded" (stored schema 1 document, schema 1 backup), then add `migrateState` (schema 1 to 2) to loading and backup parsing and move the data model to schema 2; verify the tests pass
- [x] 11.2 Write failing tests for "Rep range", "Single rep target", "Upper bound below lower bound rejected", "Lower bound raised above upper bound" and "Target reps cleared", then implement them in the plan logic; verify the tests pass
- [x] 11.3 Write failing tests for "No history with a rep range" and "Target shown with values from last session", then pre-fill the lower bound and copy the target into the session; verify the tests pass
- [x] 11.4 Show "from" and "to" fields in the plan editor and the target with the rest time on the exercise card; verify in the browser at 390 px width (done: schema 1 sample upgraded in the browser, 6–10 saved, "to" 4 rejected, card shows "6–10 reps · Rest 3:00")
- [x] 11.5 Update the user's private plan file with the rep ranges from the source plan; deploy and verify the new version is served; verify `npm test`, `npm run typecheck` and `openspec validate add-workout-mvp --strict` are green (done 2026-11-28: private plan has all 30 ranges and parses as a backup; live bundle index-o-IU2jxD.js contains the change and is precached)

## 12. Deliberate reordering (gym feedback; spec: workout-session, training-plan)

- [x] 12.1 Move the drag handles to the right edge of exercise cards, plan days and plan exercises, and require a 300 ms hold on touch before dragging; verify in the browser at 390 px with touch emulation that a quick swipe on the handle does not reorder and a hold-and-drag does ("Scrolling does not reorder", "Scrolling the plan does not reorder", "Machine taken") (done: synthetic touch swipe on the handle does not pick up, 300 ms hold does; stepped mouse drag reorders; handles at the right edge)
- [x] 12.2 Deploy and verify the new version is served; verify `npm test`, `npm run typecheck` and `openspec validate add-workout-mvp --strict` are green (deployed with group 13)

## 13. First gym session feedback (spec: workout-session, rest-timer, app-shell, data-safety)

- [x] 13.1 Write failing tests for "Next set highlighted", "Highlight moves on", "All sets completed" and for the schema 2 to 3 upgrade, then add `currentSet` and the `target_sets` snapshot (schema 3); verify tests pass
- [x] 13.2 Set row order reps × weight, grey check mark on open sets, outline on the current set, select-on-focus for value fields ("Replace a value by typing"), target "3 × 6–10 reps"; verify in the browser at 390 px (done: labels "3 × 6–10 reps", one outlined current set, select-on-focus selects the whole value)
- [x] 13.3 Sticky session header below the status bar with start time ("Header stays visible"), scroll to the current exercise on open and on return ("Jump to the current exercise on opening"), summary date with time range ("Date and time range"), "Go" label, brand bar ("Name on the start screen"); verify in the browser at 390 px (done: after reload the current exercise sits 8 px below the sticky header, "since 13:41", summary "Thu, 15 Jan 2026 · 19:00–19:52", brand bar only outside a session; banners now scroll away instead of covering the header)
- [x] 13.4 Rest-over sound with the silent switch on and with music playing: apply the researched audio session setting and record the facts in D7; device check is part of 9.1 (done: \"playback\" only around the beep, context recovery; facts in D7)
- [x] 13.5 Deploy together with group 12 and verify the new version is served; verify `npm test`, `npm run typecheck` and `openspec validate add-workout-mvp --strict` are green (done 2026-11-28: live bundle index-D5sHM-yx.js contains schema 3 and is precached)

## Workflow follow-up

- Real gym session by the user; feedback goes into this change via `/openspec-update-change` before archiving.
- Record the stack choice as decision 0003 in `docs/decisions/`.
- Archive with `/openspec-archive-change`; update ROADMAP.md (milestones reorganized per explore session) and OPEN_QUESTIONS.md.
