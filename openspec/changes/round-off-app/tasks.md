# Tasks

## 1. Data safety

- [ ] 1.1 Tests first for the three scenarios, then block saving when no copy exists (design R1), for profile data and the profile list.
- [ ] 1.2 Error banner with "Save damaged data", strings EN/DE.

## 2. Workout behavior

- [ ] 2.1 Tests, then the plan's set count after a plan change (design R2).
- [ ] 2.2 Tests, then weight carried to later empty sets (design R3).
- [ ] 2.3 Tests, then unchecking stops the set's own rest (design R4).

## 3. Structure

- [ ] 3.1 Split `WorkoutScreen.tsx` (design R8); typecheck and tests stay green, screens look the same.

## 4. Set rows

- [ ] 4.1 Tests, then `restoreSet` for running and past workouts.
- [ ] 4.2 Swipe, delete and undo in `SetRows` (design R5); remove ✕ and the question from `polish-ui`.
- [ ] 4.3 Tap areas of 44 px and a visible open check.

## 5. Reading and labels

- [ ] 5.1 Names and states for screen readers: check, reps, weight, training day, exercise name as a button.
- [ ] 5.2 Text size (design R6), every screen checked at 375 px at 100 % and 135 %.
- [ ] 5.3 Summary with "Done" as the main action and a backup status line.
- [ ] 5.4 Tab "Settings" / "Optionen" (design R7).

## 6. Verification

- [ ] 6.1 Update build tools (design R8); `npm test`, `npm run typecheck`, `npm run build`, `openspec validate round-off-app --strict`.
- [ ] 6.2 Repeat the measured audit from 2026-12-23 (Safari engine, axe, tap target sizes, contrast) in English and German; no critical or serious finding left.
- [ ] 6.3 iPhone Safari (user): swipe and undo during a workout, largest text size, VoiceOver on one set row, finish and summary.

## Workflow follow-up

- Archive after `polish-ui`, `add-workout-history` and `add-shortcut-export`. Update ROADMAP.md.
