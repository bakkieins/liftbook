# Proposal

## Why

Gym feedback 16: weights should be loggable in pounds as well as kilograms. Many gyms and most US users load plates in lb; a public release needs both. Today every weight is shown and entered in kg.

## What Changes

- A weight unit setting (kg or lb) on the Data screen, default kg.
- Every weight and volume (set rows, plan start weight, start screen preview, summaries, history, charts) is shown in the chosen unit with its label; weights are entered in that unit.
- Weights stay stored in kilograms at full precision, so switching the unit never changes or loses data and a value entered in lb shows the same number again.
- The setting is part of the stored document and of backups (schema 4; older documents and backups get kg).

## Capabilities

### New Capabilities
- `weight-units`: unit setting, display and input in the chosen unit, lossless storage.

### Modified Capabilities
- None (training-plan and workout-session keep their behavior; only the shown unit changes).

## Impact

- Domain: `src/domain/units.ts` (conversion, formatting, parsing; pure, tested), `setWeightUnit`, schema 4 migration and backup validation.
- UI: all weight and volume displays and weight inputs read the unit; Data screen gets a "Settings" card.
- No new dependencies.

## Out of scope

- Mixed units (per exercise or per set).
- Plate calculators, rounding to available plates.
- Per-user settings (follows with `add-user-profiles`; the setting is placed so it can move into a profile).

## Open points

- [NEEDS CLARIFICATION] None. Assumptions: lb values are shown with up to two decimals (micro plates of 1.25 lb), kg values with up to three as before; volume is shown rounded to whole units.
