# Proposal

## Why

Core job 4 of the constitution: keep the Google Health strength-training record. v1 does this without an integration: the user starts "Strength training" in the Google Health app, and Liftbook only reminds. Without a reminder the Google Health session is often forgotten at the start or left running after the workout.

## What Changes

- A per-profile setting "Google Health reminder" on the Data screen, off by default (not every user has Google Health).
- When on, a running workout shows a reminder to start "Strength training" in Google Health until it is dismissed or the first set is completed.
- When on, the summary after finishing reminds to stop the strength training in Google Health.
- No link into the Google Health app: no documented URL scheme or Shortcuts action was found (Spike 0 stays open); the reminder is text only.

## Capabilities

### New Capabilities
- `health-handoff`: reminder setting, start and stop reminders.

### Modified Capabilities
- None.

## Impact

- Domain: settings gain `health_reminder` (schema 5, migration v4→v5), `startReminderVisible` (pure, tested).
- UI: Data screen toggle, reminder card in the session, note in the summary.
- No new dependencies.

## Out of scope

- Opening Google Health from the app (pending Spike 0: URL scheme or Shortcuts action).
- Writing workouts via the Google Health API (restricted scope; separate spike).
- Detecting whether a Google Health session is running.

## Open points

- [NEEDS CLARIFICATION] Whether the Google Health iOS app can be opened by a link or Shortcut (open question, Spike 0); the reminder works without it.
