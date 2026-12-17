# Open questions

Questions Claude asked that are still unanswered. Resurfaced automatically at session start. Format: `- [ ] YYYY-MM-DD · question · context`.

## Open
- [ ] 2026-11-23 · Does the Fitbit Air auto-detect strength workouts (risk of duplicate entries with a manually started session)? · test once in the gym; affects `add-google-health-handoff`
- [ ] 2026-11-23 · Does Google Health allow writing exercise sessions for personal use without the restricted-scope review? · decides whether a Google Health API integration is feasible later
- [ ] 2026-11-28 · Spike 0: does `shortcuts://run-shortcut?name=...` started from the home-screen web app run a native Clock timer, and does it return to the app? · decides the locked-phone rest alarm
- [ ] 2026-11-28 · Spike 0: does the Google Health iOS app offer Shortcuts actions to start/stop an exercise? · decides Google Health start/stop; 2026-11-28 web search found no documented URL scheme or Shortcuts action, so `add-google-health-handoff` ships a text-only reminder
- [ ] 2026-11-28 · Rename the app ("Simple Lift" / "Simplift")? · researched 2026-11-28: "Liftbook" collides with an identical iPhone app (LiftBook - Workout Log, liftbook.app); "Simple Lift" collides with simpleLift: Workout Tracker (App Store) and SimpleLifts (web) plus a pending US mark; "Simplift" had no app/mark found (simplift.com parked; reads like "simplify"); EU/DE registers unchecked. Options: display name only vs. full rename (URL change, backup/restore)
- [ ] 2026-12-04 · White flash on app switch: does Safari (not the home-screen app) flash white too on a dark page, and does Liftbook still flash with the iPhone in light mode? · Safari flashes too → iOS bug (WebKit 311569), wait/report; only Liftbook and not in light mode → experiment removing `color-scheme: dark` (meta + inline, added 2026-11-30)

## Answered
- [x] 2026-12-04 · Commit and push `add-shortcut-export` so it can be tested on the iPhone? → yes (2026-12-17); the iPhone test (task 4.2) still answers Spike 0 and the German Shortcuts action names
- [x] 2026-12-17 · Exercise animations: buy from Gym visual or make our own? → Neither for now: the user imports GIFs from a web search on the device (private use, never in git). Own or bought animations only if the app is marketed.
- [x] 2026-11-23 · Rest time: one or two values per exercise? → one value per exercise, rest between sets; no timer between exercises
- [x] 2026-11-23 · Approval depth? → user approves every proposal before code
- [x] 2026-11-28 · Set logging? → one row per set, warm-up sets logged and counted
- [x] 2026-11-28 · Backup strategy? → option A: one-tap backup after each workout to Files/iCloud, plus restore
- [x] 2026-11-28 · Repo/app name and public identity? → `liftbook`, app "Liftbook", commits as pseudonym bakkieins
- [x] 2026-11-23 · Devices in the gym? → iPhone only, activity tracked by Fitbit Air
- [x] 2026-11-23 · Why Google Health? → Fitbit Air data lives there
- [x] 2026-11-23 · Which notes app? → Apple Notes
- [x] 2026-11-23 · Who uses it? → the user now, possibly public later
- [x] 2026-11-23 · Use Hevy or build? → build a lean, tailored web app for now
- [x] 2026-11-28 · SDD tooling? → OpenSpec
