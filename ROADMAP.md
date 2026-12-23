# Roadmap: liftbook

Last updated: 2026-12-23 (round-off-app proposed, v2 native app planned)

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
| 5j | `round-off-app` | data-safety, workout-session, workout-history, rest-timer, app-shell | Unreadable data never overwritten; plan set count, carried weight, rest stops on uncheck; swipe to delete with undo; text size, contrast, screen reader names; calmer summary | proposed |
| 6 | `add-user-profiles` | profiles | Profiles with separate data and accent color; switch on the start screen; add/rename/delete on the Data screen (feedback 17) | doing |
| 7 | `add-notes-export` | workout-export | "Share summary" on the summary and in History opens the share sheet with Notes-ready text; copy fallback works | doing |
| 8 | `add-exercise-swap` | exercise-swap | Swap an exercise in two taps during a workout (today only or also in plan); completed sets stay; targets and last weights carried over | doing |
| 9 | `add-google-health-handoff` | health-handoff | Optional per-profile reminder to start (workout) and stop (summary) strength training in Google Health; no deep link (none documented) | doing |

Status values: `todo`, `proposed`, `doing`, `done`, `dropped`.

## v2: native iPhone app (from January 2027)
Decision: `docs/decisions/0005-native-app-with-capacitor-and-icloud.md`. Checked with Apple's pages on 2026-12-23.

### Preparation (user)
| # | Step | Needed for |
|---|---|---|
| P1 | Finish `round-off-app` and the open iPhone checks | clean starting point |
| P2 | Choose the app name; check App Store, DPMA and EUIPO ("Liftbook" is taken) | app ID and store entry, hard to change later |
| P3 | Apple Account: legal first and last name, street address (no P.O. box), phone, two-factor authentication on | enrollment; a nickname delays approval |
| P4 | Enroll as **individual** in the Apple Developer app, on one device from start to end; card ready (gift card balance is not accepted) | 99 USD per year, renews automatically |
| P5 | Open Xcode 27.3 once: finish its setup, install the iOS platform, sign in under Settings > Accounts (the simulator tools are missing on 2026-12-23) | building the app |

- The membership year starts with the purchase, not on 1 January. N1, N2 and most of N4 work with a free account on the own iPhone (each build runs 7 days); the paid account is needed from N3.
- As an individual, the legal name is shown as the seller in the App Store.
- Apple may ask for a photo ID.

### Milestones
| # | Milestone (change) | Done when | Paid account | Status |
|---|---|---|---|---|
| N1 | `add-native-shell` | The app runs from Xcode on the user's iPhone (Capacitor 9, Swift Package Manager); web-only parts (install banner, service worker) are off; constitution amended | no | todo |
| N2 | `add-native-storage` | Data is a file in the app instead of web storage; asynchronous storage interface shared with the web app; existing data moved over by backup and restore, checked before the web app is retired | no | todo |
| N3 | `add-icloud-copy` | All profiles are copied to iCloud after each change; after deleting and reinstalling the app, it offers to restore; works offline; clear rule when both copies differ | **yes** | todo |
| N4 | `add-lock-screen-rest` | Rest over is signaled on the locked phone (local notification); countdown on the lock screen (Live Activity); haptics | not for local notifications; Time Sensitive needs it, Live Activity unconfirmed | todo |
| N5 | `prepare-testflight` | The app comes through TestFlight instead of Xcode (a build lasts 90 days) | **yes** | todo |
| N6 | `prepare-app-store` | Name, icon, screenshots, store texts, privacy policy (link in the store and in the app), privacy details, EU trader status, price; submitted | **yes** | todo |
| N7 | `add-android-app` | Same app for Android with Auto Backup (Play: 25 USD once; new personal accounts need 12 testers for 14 days) | no | todo |

N1 to N3 come first: they solve the data loss. Until N3 has passed a real delete-and-reinstall test, backups stay mandatory.

### Decide before N6
- **Price:** suggestion is a one-time purchase, no subscription. A paid app speaks for being an EU trader; traders' address or P.O. box, phone and email are shown publicly. Clarify trader status and tax with a professional.
- **Guideline 5.1.3:** whether a workout log in iCloud counts as "personal health information" (see decision 0005).

## Later
- Spike: write strength sessions via Google Health API (`googlehealth.activity_and_fitness.writeonly`); unknown whether personal use works without Google's restricted-scope review.
- CSV export of sets for the personal dashboard (`data/manifest.json`).
- Add a past workout that was done without the app (backfill).
- German UI locale.
- Apple Health (write workouts), after N5.

## Out of scope
- Backend, accounts, sync between devices (v1).
- Apple Health / Apple Watch integration in the web app (impossible there).
- Social features, coaching, AI-generated plans.
