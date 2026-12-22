# Roadmap: liftbook

Last updated: 2026-12-22 (5g sheet rolled back)

Each milestone is one OpenSpec change (`openspec/changes/<name>`). It is done when the change is archived and its specs are in `openspec/specs/`.

## v1
| # | Milestone (change) | Capabilities | Done when | Status |
|---|---|---|---|---|
| 0 | `setup-openspec` | none (tooling) | OpenSpec initialized, constitution in `openspec/config.yaml`, decisions 0001 and 0002 recorded | done |
| 1 | `add-workout-mvp` | training-plan, workout-session, rest-timer, data-safety, app-shell | Plan, session, rest timer, backup work on the iPhone; gym feedback (groups 12, 13) shipped; archived 2026-11-28 (iPhone checklist moved to `add-workout-history` 4.3) | done |
| 2 | `add-workout-history` | workout-history, workout-session | History tab; sets and start/end times of past workouts editable, sets completed afterwards get estimated times; delete; undo finish on the summary; rename an exercise for today (gym feedback 15, 19, 20, 21, 22) | doing |
| 3 | `add-progress-charts` | progress | Weight per exercise and volume per day over time; tapping an exercise opens its chart (feedback 18) | doing |
| 3a | `improve-start-screen` | workout-session | Start screen shows the day preview (targets, last top set), this week and the last workout, which opens in History | doing |
| 4 | `add-android-support` | app-shell | App installs and works on Android Chrome; platform-specific texts, maskable icon, vibration at rest end | doing |
| 5 | `add-weight-units` | weight-units | kg/lb setting; all weights and volumes shown and entered in the unit, stored in kg (schema 4) (feedback 16) | doing |
| 5a | `add-exercise-weight-unit` | weight-units | Tap kg/lb in a set row to switch that exercise's unit; remembered in the plan (schema 6) | doing |
| 5b | `add-profile-language` | localization | English/German per profile, localized dates and numbers, German Notes summary (schema 7) | doing |
| 5c | `fix-startup-and-rest-sound` | app-shell, rest-timer | Dark launch (no white screen), updates never reload the open app, rest beep plays over music instead of interrupting it | done (music device check pending) |
| 5d | `add-exercise-to-workout` | workout-session, workout-history | "+ Exercise" in a running workout (today only or also in plan) and in History edit mode; typed names matching a plan exercise reuse it so charts stay correct; remove an exercise from a running workout | doing (iPhone check pending) |
| 5e | `fix-workout-header-overflow` | app-shell | Long day names no longer push the workout clock off screen or let the page pan sideways | doing (iPhone check pending) |
| 5f | `add-shortcut-export` | data-safety | Opt-in: finishing hands summary and backup to an iOS Shortcut (note in Notes, file in Downloads) | doing (iPhone check pending) |
| 5g | `add-exercise-guide` | exercise-catalog | Exercise catalog and automatic link (data format 9). Sheet, GIFs and alternatives rolled back 2026-12-22 | doing (iPhone check pending) |
| 5h | `add-template-plan` | training-plan | Empty plan: one tap gives the push/pull/legs template (DE/EN names, no weights); fresh app starts in the device language | doing (iPhone check with Mark pending) |
| 5i | `polish-ui` | workout-session, exercise-swap, rest-timer, app-shell | Ask before removing a completed set; swap sheet lists the same muscle first; clearer skip label and Android install hint | doing (iPhone check pending) |
| 6 | `add-user-profiles` | profiles | Profiles with separate data and accent color; switch on the start screen; add/rename/delete on the Data screen (feedback 17) | doing |
| 7 | `add-notes-export` | workout-export | "Share summary" on the summary and in History opens the share sheet with Notes-ready text; copy fallback works | doing |
| 8 | `add-exercise-swap` | exercise-swap | Swap an exercise in two taps during a workout (today only or also in plan); completed sets stay; targets and last weights carried over | doing |
| 9 | `add-google-health-handoff` | health-handoff | Optional per-profile reminder to start (workout) and stop (summary) strength training in Google Health; no deep link (none documented) | doing |

Status values: `todo`, `proposed`, `doing`, `done`, `dropped`.

## Later
- Spike: write strength sessions via Google Health API (`googlehealth.activity_and_fitness.writeonly`); unknown whether personal use works without Google's restricted-scope review.
- CSV export of sets for the personal dashboard (`data/manifest.json`).
- Add a past workout that was done without the app (backfill).
- Automatic off-device backup (Google Drive appDataFolder or CloudKit), after research.
- Lock-screen rest alarm / live notification: not possible for iPhone web apps (no Live Activities, notifications need a push server); depends on Spike 0 (Shortcuts timer) (feedback 9).
- German UI locale.
- Native iOS app via Capacitor (decided 2026-12-01: stay a web app for now). Would bring rest notification on a locked phone, automatic backup after each workout, HealthKit, and no data loss when the home-screen icon is removed. Start with a free Apple ID (re-sign every 7 days; add an in-app expiry warning plus a calendar reminder); the paid account (99 USD/year) only once TestFlight for Mark or the App Store becomes real. App Store blockers: guideline 4.2 (no repackaged websites), the name "Liftbook" is taken, privacy policy, seller name is public. No sync with the web app (separate storage, no backend).

## Out of scope
- Backend, accounts, sync between devices (v1).
- Apple Health / Apple Watch integration (impossible from a web app).
- Social features, coaching, AI-generated plans.
