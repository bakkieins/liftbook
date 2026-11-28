# Tasks

## 1. Domain (spec: localization)

- [x] 1.1 Schema 7 (`settings.language`), migration, backup validation, fixture and manifest; tests for "Old data" and "Invalid language in a backup"; `setLanguage`; verify tests pass
- [x] 1.2 Decimal style for `formatWeight`, locale for `formatVolume`; export formatters for weight, volume and "skipped"; tests for "German weights" and "German summary with a skipped exercise"; verify tests pass

## 2. UI

- [x] 2.1 German string table typed as `Strings`, live table with `applyLanguage`, test that every key switches; locale-aware dates and numbers in the UI
- [x] 2.2 Language control in Settings, `<html lang>`; verify in the browser "Switch to German" and "Language follows the profile" (done: Data → Sprache → Deutsch switches tabs to Training/Plan/Verlauf/Daten and <html lang="de">; new profile "Test B" opens in English; switching back to Profile 1 shows German)

## 3. Verification

- [ ] 3.1 Run `npm test`, `npm run typecheck`, `npm run build` and `openspec validate add-profile-language --strict`; deploy and verify the new version is served; manual check on iPhone Safari: switch the language of a profile
