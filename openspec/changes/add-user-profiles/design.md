# Design

## Context

One state document lives under `liftbook_state_v1` (`src/storage/local-store.ts`); `useStore` loads it once and saves after every change. Settings (weight unit) are inside that document since schema 4. The accent color is the CSS variable `--accent` (with `--accent-text`).

## Goals / Non-Goals

**Goals:** several profiles with separate data and an accent color, quick switching, zero-risk upgrade. **Non-Goals:** privacy between profiles, combined backups, sync.

## Decisions

### P1 Profile list document
`liftbook_profiles_v1` holds `{ schema_version: 1, profiles: [{ id, name, theme, storage_key }], active_profile_id }`. Each profile stores its state document under its own `storage_key`. The first profile uses the existing `liftbook_state_v1`, so upgrading moves no data; new profiles use `liftbook_state_v1__<id>`. The state document schema is unchanged (each profile has its own schema-4 document with its own settings).

### P2 Pure domain functions
`src/domain/profiles.ts`: `defaultProfiles(newId)`, `addProfile`, `renameProfile`, `setProfileTheme`, `switchProfile`, `deleteProfile` (refuses the active one; returns the removed `storage_key` so storage can drop it), `nextTheme`, `isProfileList`. Errors: `name_required`, `name_taken`, `profile_active`, `not_found`. Name uniqueness compares trimmed, lower-cased names.

### P3 Storage and boot
`src/storage/profile-store.ts`: `loadProfiles(storage, newId)` returns the stored list, or the default list when missing or unreadable (never deletes anything; an unreadable list is kept aside like a corrupt state document). `saveProfiles`. `KeyValueStorage` gains `removeItem` for deleting a profile's document. `loadState`/`saveState` take the key as a parameter (default `STATE_KEY`).

### P4 UI wiring
`Root` owns the profile list and renders `<App key={activeId} storageKey=… />`; switching remounts the app with the other profile's store, so no state can leak between profiles. Switching is checked in `Root` with the running-session state reported by `App`. Theme: `Root` sets `--accent` and `--accent-text` on `document.documentElement`.

### P5 Themes
Fixed set on the dark surface, all with dark text for AA contrast on buttons: orange `#ff7a3d` (current), blue `#5aa2ff`, pink `#ff6fae`, violet `#a98bff`, cyan `#26c6da`. Green and yellow are excluded because they mean "finish" and "warning" in the UI.

### P6 Backup file name
With two or more profiles, the backup file name contains the profile name (`liftbook-backup-alex-2026-11-28.json`) so files of different people are distinguishable.

### P7 Platform limits
All profiles share the browser's storage quota (about 5 MB on iPhone); the existing near-limit warning measures the active document only. Acceptable for a few people; noted as a risk.

## Risks / Trade-offs

- [Quota shared by profiles] → each profile's document is small (≈100 KB per year of training); warning stays per document.
- [Deleting a profile is permanent] → confirmation names the profile and recommends a backup first.
