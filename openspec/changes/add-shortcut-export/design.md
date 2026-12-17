# Design

## Context

- The finish tap in `WorkoutScreen.onFinish` ends the session, then calls `saveBackup(store)`, which opens the share sheet. The share sheet needs the tap's user activation.
- The summary text comes from `workoutSummaryText` (`src/domain/export.ts`). The backup text comes from `serializeBackup(createBackup(state, now))`. A plan-only backup is about 13 KB. Every session adds a few KB, so after a year the backup may reach several hundred KB.
- Settings live per profile in `AppState.settings` (schema 7: `weight_unit`, `health_reminder`, `language`). A new field needs a schema bump, a migration in `migrate.ts` and validation in `backup.ts` (`isSettings`).
- `detectPlatform` (`src/platform/platform.ts`) already tells iOS apart.

## Goals / Non-Goals

**Goals:**
- One tap on finish leads to a note in Apple Notes and a backup file in Downloads, through a shortcut the user builds once.
- An honest last backup date: it updates only when the hand-off really left the app.
- The current share sheet flow stays unchanged while the setting is off.

**Non-Goals:**
- Verifying what the shortcut did after it started.
- Any network access, x-callback return URLs or a hosted shortcut file.

## Decisions

### S1: The backup goes through the clipboard; the summary goes in the link
The link is `shortcuts://run-shortcut?name=<name>&input=text&text=<summary>`. The summary is about 1 KB and fits the link. The backup can be hundreds of KB, and the maximum length of a link that iOS passes to Shortcuts is unknown, so the backup goes on the clipboard. The shortcut reads it with "Get Clipboard".
- *Alternative:* backup in the link. Rejected because it may break silently as history grows.
- *Alternative:* everything on the clipboard as one JSON dictionary. Rejected because the shortcut would need extra dictionary actions, which makes setup harder.

### S2: Order inside the tap
Inside the tap:
1. `finishSession` is stored.
2. The clipboard write is started synchronously.
3. Once the clipboard write resolves, the app sets `location.href` to the shortcut link.

If the clipboard write rejects, the shortcut is not opened. The session is already stored, so no data is at risk.

### S3: Success = the app went to the background within 3 s
After opening the link, a platform adapter waits up to 3 s for `visibilitychange` to `hidden`:
- **Hidden in time:** `markBackedUp`.
- **Not hidden in time:** the summary shows "Shortcut export failed" and keeps "Save backup".

This catches the case where iOS refuses the link without telling us. The 3 s timeout is a plain constant. Tests inject time and visibility.

### S4: Setting shape (schema 8)
`settings.export_shortcut: string | null`. `null` means off. Turning the setting on stores the name from the field, which defaults to "Liftbook Export". The domain function `setExportShortcut(state, name | null)` trims the name and rejects an empty one with `name_required`. Migration v7 → v8 sets `null`. `isSettings` accepts `null` or a non-empty string.

The setting is per profile like the other settings. A profile whose language is German gets German setup steps.

### S5: Payload builder is pure
`shortcutHandoff(state, name, text, now)` in `src/domain/shortcut.ts` returns `{ url, clipboard_text }`. The link encodes name and text with `encodeURIComponent`. Unit tests cover the special-characters scenario and check that the clipboard text parses with `parseBackup`. The test button uses the same builder with a fixed test text instead of a session summary.

### S6: Setup steps in the app
The data screen card lists the steps, using the strings EN and DE:
1. Create a shortcut named exactly like the field.
2. Create Note with Shortcut Input.
3. Get Clipboard.
4. Set Name: `liftbook-backup-<Current Date yyyy-MM-dd>.json`.
5. Save File to Downloads, with "Ask Where to Save" off and "Overwrite If File Exists" on.
6. Copy to Clipboard with an empty text, to clear the clipboard.

The file name has no profile label because the shortcut cannot know it. That is acceptable with one main profile.

### Platform limits
| Limit | Effect on this change |
|---|---|
| No API for Apple Notes | Worked around via the user's shortcut. The share sheet stays as the fallback. |
| Backgrounded Safari is unreliable | The hand-off happens before the app goes to the background. Nothing runs afterwards except the visibility check. |
| HealthKit, Health Connect | Not affected. |

No new dependencies. No decision record is needed because the change is opt-in and removable without touching data (the field can stay `null`).

## Risks / Trade-offs

- [iOS refuses `shortcuts://` from a home-screen app, or asks every time] → S3 detects the refusal. The test button finds out before the first real workout. If it asks every time, that is one extra tap, still fewer than today.
- [The clipboard holds the full backup and other apps could read it] → Step 6 of the shortcut clears it. iOS shows a paste notice when another app reads the clipboard. The setup text mentions this.
- [The clipboard write loses user activation after the session update re-renders] → The write starts synchronously in the handler before any await. This is verified on the iPhone.
- [The user is not returned to Liftbook] → Acceptable. The workout is already saved. Record the observed behavior.
- [The shortcut fails after starting (wrong name, missing action)] → It cannot be detected (non-goal). The Shortcuts app shows its own error. The test button exposes this during setup.

## Migration Plan

- Schema 7 → 8 adds `settings.export_shortcut = null` for stored data and restored backups. Older app versions reject schema 8 backups, which is the existing behavior for newer versions.
- Rollback: turn the setting off. The code can be reverted. Leftover `export_shortcut` values in schema 8 data would need a reverse migration, so a revert must keep the v8 parser.
