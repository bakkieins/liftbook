# Tasks

## 1. Domain (spec: weight-units)

- [x] 1.1 Write tests for conversion, formatting and `weightInput` ("Set row in pounds", "Volume in pounds", "Entering pounds", "Invalid entry in pounds", "Round trip"), then implement `src/domain/units.ts`; verify tests pass
- [x] 1.2 Schema 4 with `settings.weight_unit`, migration v3→v4, backup validation and `setWeightUnit`; tests for "Default unit", "Switch to pounds" (persisted in the document) and "Backup from before the setting existed"; update sample backup fixture; verify tests pass

## 2. UI

- [x] 2.1 Settings card on the Data screen with kg/lb control
- [x] 2.2 Show and enter weights in the chosen unit everywhere (set rows, plan, start screen, summaries, history, charts); verify in the browser in lb on every screen, including "Switch during a workout" (done: start preview "last 8 × 132.28 lb", week/last workout/history/chart "4,723 lb", plan "Start weight (lb) 132.28"; running workout: 135 entered → 61.235 kg after switching → 135 lb again; "abc" rejected)

## 3. Verification

- [ ] 3.1 Run `npm test`, `npm run typecheck`, `npm run build` and `openspec validate add-weight-units --strict`; deploy and verify the new version is served; manual check on iPhone Safari: switch to lb, log a set, switch back
