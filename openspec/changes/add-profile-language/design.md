# Design

## Context

All UI text lives in `src/ui/strings.ts`; components read it via module constants such as `const D = strings.data`. Dates use a fixed `en-GB` locale in `src/ui/format.ts`; weights and volumes are formatted in the domain (`units.ts`), also used by the Notes export. Each profile has its own state document with `settings`.

## Goals / Non-Goals

**Goals:** English/German per profile, immediate switch, localized numbers and dates. **Non-Goals:** more languages, device-language detection, translating user data.

## Decisions

### L1 Data (schema 7)
`settings.language: 'en' | 'de'`, default `'en'`. Migration v6→v7 adds `'en'`; backups 1–7 accepted, an unknown language is invalid. `setLanguage(state, lang)` is a pure settings update. Per-profile because settings are per profile; it travels with that profile's backup.

### L2 Live string table
`strings.ts` keeps the English table as the base and exports the live `strings` object plus `type Strings`. `strings.de.ts` exports `de: Strings`, so TypeScript enforces a complete German table. `applyLanguage(lang)` deep-copies the chosen table into the live object in place, so module constants like `const D = strings.data` stay valid. Leaf values must not be captured at module level (one spot in `ShareSummary` becomes lazy). `App` applies the language during render from `state.settings.language` and sets `<html lang>`; Preact re-renders the tree on the state change.

Alternative considered: passing a `t` object through props/context. Rejected as a large mechanical change for two languages.

### L3 Numbers and dates
`formatWeight(kg, unit, decimal = '.')` and `formatVolume(kg, unit, locale = 'en-US')` stay pure; the UI wraps them (`weightText`, `volumeText` in `format.ts`) with the current language. Dates and times use `en-GB` or `de-DE`. Weight input already accepts comma and dot.

### L4 Export
`TextFormatters` gains `weight`, `volume` and `skipped`, so the domain export stays language-free.

### L5 Platform limits
None affected.

## Risks / Trade-offs

- [A new string added only to English] → the type check fails until German is added.
- [A component caches a leaf string at module level] → it would stay in the old language; reviewed with a grep, documented in `strings.ts`.
