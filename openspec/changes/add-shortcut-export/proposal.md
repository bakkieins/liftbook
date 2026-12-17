# Proposal

## Why

After every workout the user wants the backup file in Downloads and the summary in Apple Notes without extra steps. Today, finishing opens the share sheet for the backup (save to Files, pick Downloads), and the Notes summary needs another share. A web app cannot write Apple Notes or save files silently. An iOS Shortcut that the user builds once can do both. Liftbook only needs to start it with the data (user feedback 2026-12-04).

## What Changes

- New opt-in setting on the data screen: "Export via Shortcut" (off by default) with the shortcut's name (default "Liftbook Export") and step-by-step setup instructions.
- With the setting on, the finish tap hands the export to the shortcut instead of opening the backup share sheet:
  - the backup is put on the clipboard;
  - the shortcut starts with the Notes-ready summary as its input.
  The shortcut creates the note, saves the backup to Downloads and clears the clipboard.
- A "Test shortcut" button on the data screen runs the same hand-off with the current data, so the setup can be checked before the next workout.
- A successful hand-off counts as a backup: the last backup date updates, the same as after the share sheet.
- If the hand-off fails (clipboard not writable), the shortcut is not started. The summary reports the failure and keeps "Save backup".
- With the setting off, nothing changes.
- The stored data format gets one new per-profile setting. Older data and backups are upgraded automatically.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `data-safety`: 
  - "Backup export": finishing a workout hands off to the shortcut when shortcut export is on.
  - New requirements for the shortcut export setting and the hand-off.

## Impact

- Domain: a new setting with a pure function to set and validate it; data format version 7 → 8 with a migration; a hand-off payload builder (summary text, backup text, shortcut link).
- Platform: a new clipboard-and-open-link adapter.
- UI: a data screen card (toggle, name, instructions, test); the finish handler; a summary message on failure; strings (EN/DE).
- No new dependencies and no network. Data moves only between apps on the device: clipboard and the Shortcuts app.

## Out of scope

- Shipping a ready-made shortcut file (it would need signing and hosting). The user builds the shortcut from in-app instructions.
- Detecting whether the shortcut actually saved the file or the note.
- Running the shortcut for past workouts from the history (the summary there keeps "Share summary").
- Android or desktop: the setting is shown only on iOS.

## Open questions

- [NEEDS CLARIFICATION] Does iOS let a home-screen web app open a `shortcuts://` link? This is Spike 0 in OPEN_QUESTIONS. It decides whether the change works at all. The "Test shortcut" button answers it on the iPhone before any workout depends on it.
- [NEEDS CLARIFICATION] After the shortcut ends, does iOS return to Liftbook (back link or automatic), or does the user switch back by hand? Either is acceptable; record the result.
- [NEEDS CLARIFICATION] The exact German action names in the Shortcuts app on iOS 26. The setup steps are written from the English names and must be checked on the device.
