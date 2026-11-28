# Tasks

## 1. Domain (spec: health-handoff)

- [x] 1.1 Schema 5 with `settings.health_reminder`, migration, backup validation, `setHealthReminder`; tests for "Default off" and "Older data"; update the sample fixture and manifest; verify tests pass
- [x] 1.2 Tests for "Reminder at start" and "First set completed", then implement `startReminderVisible`; verify tests pass

## 2. UI

- [x] 2.1 Toggle on the Data screen, reminder card in the running workout (dismissable), stop note on the summary; verify in the browser with the setting on and off (done: off → no reminder; on with a completed set → none; summary shows the stop note; new workout shows the start reminder, Dismiss hides it, a reload before the first set shows it again)

## 3. Verification

- [ ] 3.1 Run `npm test`, `npm run typecheck`, `npm run build` and `openspec validate add-google-health-handoff --strict`; deploy and verify the new version is served; manual check on iPhone Safari at the next workout
