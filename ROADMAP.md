# Roadmap: liftbook

Last updated: 2026-11-28

Each milestone is one OpenSpec change (`openspec/changes/<name>`). It is done when the change is archived and its specs are in `openspec/specs/`.

## v1
| # | Milestone (change) | Capabilities | Done when | Status |
|---|---|---|---|---|
| 0 | `setup-openspec` | none (tooling) | OpenSpec initialized, constitution in `openspec/config.yaml`, decisions 0001 and 0002 recorded | done |
| 1 | `add-workout-session` | workout-session | A sample plan can be run on iPhone Safari: sets ticked off, rest timer per exercise counts down with signal, screen stays awake; stack chosen and recorded | todo |
| 2 | `add-workout-plans` | workout-plan | Plans with exercises, sets, reps, weight and rest time can be created and edited on the phone, persisted offline | todo |
| 3 | `add-exercise-swap` | exercise-swap | An exercise is replaced in two taps or fewer during a session, with same-muscle suggestions; choice: this session only or plan too | todo |
| 4 | `add-notes-export` | workout-export | Finished session opens the share sheet with a summary that renders cleanly in Apple Notes; copy fallback works | todo |
| 5 | `add-google-health-handoff` | health-handoff | Starting a session reminds to start strength training in Google Health (link/deep link if available) | todo |

Status values: `todo`, `doing`, `done`, `dropped`.

## Later
- Spike: write strength sessions via Google Health API (`googlehealth.activity_and_fitness.writeonly`); unknown whether personal use works without Google's restricted-scope review.
- CSV export of sets for the personal dashboard (`data/manifest.json`).
- Progress view (volume, personal records).
- German UI locale.
- Native iOS app (HealthKit, lock-screen timer) if the web app's limits hurt.

## Out of scope
- Backend, accounts, sync between devices (v1).
- Apple Health / Apple Watch integration (impossible from a web app).
- Social features, coaching, AI-generated plans.
