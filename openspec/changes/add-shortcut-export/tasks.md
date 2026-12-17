# Tasks

## 1. Domain

- [x] 1.1 Schema 8: tests first for migration v7 → v8 (`export_shortcut: null`) and for `isSettings` (accepts `null` and non-empty strings, rejects `''`). Then bump `SCHEMA_VERSION`, add `DEFAULT_SETTINGS.export_shortcut = null`, `v7ToV8` and the validation. Existing backup tests stay green.
- [x] 1.2 `setExportShortcut(state, name | null)`: tests first for default off, trimmed name, empty name → `name_required` with the state unchanged, and turning off → `null`. Then implement in `src/domain/shortcut.ts`.
- [x] 1.3 `shortcutHandoff(state, name, text, now)` (the caller passes the summary or the test text): tests first.
  - The link starts the exact name "Liftbook & Notes" (special characters).
  - The input text is the summary starting with "Push A", or a fixed test text when the session is null.
  - The clipboard text passes `parseBackup` and contains the session.
  Then implement.

## 2. Platform

- [x] 2.1 `src/platform/shortcut.ts`: `runShortcut(handoff, deps)` writes the clipboard first. If the write fails, it returns `clipboard_failed` without opening the link. Otherwise it opens the link and resolves `opened` when the page becomes hidden within 3 s, and `not_opened` otherwise. Unit tests use injected clipboard, open, visibility and timer.

## 3. UI

- [x] 3.1 Finish handler: when `export_shortcut` is set, run the hand-off instead of `saveBackup`. Call `markBackedUp` only on `opened`. On `clipboard_failed` or `not_opened`, show "Shortcut export failed" on the summary next to "Save backup". With the setting off, the flow is unchanged.
- [x] 3.2 Data screen card (iOS only):
  - toggle;
  - name field prefilled with "Liftbook Export" and an error for an empty name;
  - the setup steps (design S6), including the clipboard note;
  - a "Test shortcut" button with the outcome message.
- [x] 3.3 Strings in `strings.ts` and `strings.de.ts`; the strings test stays green.

## 4. Verification

- [x] 4.1 Run `npm test`, `npm run typecheck` and `npm run build`. Then a browser check: the card is hidden on a non-iOS user agent; with an iOS user agent, the toggle and the name validation work; finish with a simulated hidden page marks the backup; without it, the failure message shows; with the setting off, the share sheet path is unchanged.
- [ ] 4.2 iPhone (user):
  - build the shortcut from the in-app steps and record the real German action names;
  - "Test shortcut": does iOS open Shortcuts from the home-screen app (Spike 0), and does it ask each time?
  - the note appears in Notes, the backup is in Downloads and restores, and the clipboard is cleared;
  - does iOS return to Liftbook;
  - finish a real workout once.
  Update OPEN_QUESTIONS (Spike 0) and the setup strings with the results.

## Workflow follow-up

- Archive after 4.2. Update ROADMAP.md.
