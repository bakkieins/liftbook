# Proposal

## Why

The app will be shared with a second, English-speaking user while the main user prefers German. UI text was kept separate from logic for exactly this (constitution: "UI text is separable from logic"). Each profile should show the app in its own language.

## What Changes

- A language setting per profile: English or German, in Data → Settings. Switching is immediate.
- All UI text exists in both languages; dates, times and numbers follow the language (German: decimal comma, "1.234" thousands separator, German weekday and month names).
- The Notes summary uses the profile's language.
- Existing data keeps English (schema 7 adds `settings.language: "en"`); the language travels with the profile's backup.

## Capabilities

### New Capabilities
- `localization`: display language per profile.

### Modified Capabilities
- None.

## Impact

- Domain: `Language` type, `settings.language`, schema 7 migration and validation, `setLanguage`; `formatWeight`/`formatVolume` take a decimal style; export formatters gain weight, volume and "skipped" labels.
- UI: `strings.ts` (English, base) plus `strings.de.ts`; a live string table switched per profile; locale-aware date/number formatting; segmented control in Settings; `<html lang>`.
- No new dependencies.

## Out of scope

- Translating user data (plan, day and exercise names) or the sample plan.
- More languages; automatic language detection from the device.
- Translating the web app manifest name (stays "Liftbook").

## Open points

- [NEEDS CLARIFICATION] None. Decided by the user: the language is bound to the profile.
