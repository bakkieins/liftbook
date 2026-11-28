# Design

## Context

Weights are stored as `weight_kg` / `start_weight_kg` and volumes as `volume_kg` (data convention: unit in the key). Domain inputs already accept `string | number` and validate with `parseWeightKg`. Display uses `formatWeightKg` and `formatVolume` in about a dozen places.

## Goals / Non-Goals

**Goals:** kg/lb display and input everywhere, lossless storage. **Non-Goals:** mixed units, plate rounding, profiles.

## Decisions

### U1 Storage stays in kilograms
Keys keep their `_kg` suffix; values entered in lb are converted with the exact factor `0.45359237` and stored unrounded. Rounding happens only for display, so 135 lb → 61.2349… kg → 135 lb. Alternative: store the entered unit per set (rejected: mixed data, every query would need conversion).

### U2 Settings object (schema 4)
`AppState.settings = { weight_unit: 'kg' | 'lb' }`. Migration v3→v4 adds `{ weight_unit: 'kg' }`; backups of schema 1–4 are accepted. `setWeightUnit(state, unit)` is a pure domain function. When profiles arrive, each profile's document carries its own `settings`.

### U3 `src/domain/units.ts`
- `toKg(value, unit)`, `fromKg(kg, unit)`.
- `formatWeight(kg | null, unit)`: kg up to 3 decimals (as today), lb up to 2 decimals; no trailing zeros.
- `formatVolume(kg, unit)`: whole units with thousands separators plus label.
- `weightInput(text, unit)`: for kg returns the text unchanged; for lb parses it and returns kilograms as a number, or the original text when invalid so the domain rejects it with `invalid_weight`. Callers keep passing input through the existing domain functions.

### U4 UI
A `unit` value from `store.state.settings` is passed down to components that show or take weights. Chart values are converted before they are handed to the charts, so axes and read-outs are in the chosen unit. Data screen gets a "Settings" card with a two-option segmented control (existing style).

### U5 Platform limits
None affected.

## Risks / Trade-offs

- [Missed display site] → grep for `formatWeightKg`, `formatVolume`, `W.kg` and the "(kg)" label; all replaced, and the browser check covers each screen in lb.
- [Float noise in JSON] → harmless; values are rounded for display only.
