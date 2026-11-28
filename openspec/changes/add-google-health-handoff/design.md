# Design

## Context

Settings live in each profile's state document (`settings.weight_unit`, schema 4). The session screen has a sticky header and exercise cards; the summary card follows a finished workout.

## Goals / Non-Goals

**Goals:** a reminder that costs no taps when not wanted and disappears by itself. **Non-Goals:** opening or controlling Google Health.

## Decisions

### G1 Setting (schema 5)
`settings.health_reminder: boolean`, default `false`; migration v4→v5 adds `false`; backups 1–5 accepted. `setHealthReminder(state, on)` pure.

### G2 Visibility rule
`startReminderVisible(state, session)` = setting on, session running, no completed set. Dismissing hides it for the rest of the screen's life (UI state); after a reload it shows again only while no set is completed, so a dismissed reminder can return at most until the first set. No session data change.

### G3 No deep link
Research found no documented URL scheme or Shortcuts action for the Google Health iOS app (renamed from Fitbit in May 2026). Guessing a scheme could open nothing or the wrong app, so the reminder is text only. If Spike 0 finds a supported link, a button can be added in a later change.

### G4 Platform limits
- Health Connect and the Google Health API are not used (restricted scopes, Android-only APIs); this change is the v1 workaround named in the constitution.
- A web app cannot know whether Google Health is recording.

## Risks / Trade-offs

- [Reminder ignored] → it sits at the top of the workout screen until the first set; cheap to dismiss.
