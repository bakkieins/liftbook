# Tasks

## 1. Domain (spec: exercise-swap)

- [x] 1.1 Write tests for "Targets exclude the workout's exercises", "Swap to a plan exercise", "Swap to a new exercise", "Empty new name", "Machine taken mid-exercise", "Also in plan" and "Exercise not in the day's plan", then implement `src/domain/swap.ts`; verify tests pass

## 2. UI

- [x] 2.1 Swap button and sheet (scope switch, candidates by day, new name); verify in the browser: two-tap swap today only, also in plan, mid-exercise swap (done: bench → barbell row in two taps with 4 open sets at its start weight; incline press with 1 completed set → "Cable fly" also in plan keeps the done set, plan updated; also-in-plan on a swapped-in exercise refused with the message)

## 3. Verification

- [ ] 3.1 Run `npm test`, `npm run typecheck`, `npm run build` and `openspec validate add-exercise-swap --strict`; deploy and verify the new version is served; manual check on iPhone Safari during a workout
