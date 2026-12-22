# Tasks

## 1. Sets

- [x] 1.1 Ask before removing a completed set in a running workout (design P1), strings EN/DE. Browser check of the three scenarios.

## 2. Swap sheet

- [x] 2.1 Tests first for "Same muscle first", "Unknown exercise" and no duplicates, then `swapCandidates` (design P2).
- [x] 2.2 Show the "Same muscle" group; keep title, scope and cancel fixed; fix the padding of two-line names (design P3). "+ Exercise" uses the same layout without the group.

## 3. Texts

- [x] 3.1 Rest bar label "Skip" / "Weiter".
- [x] 3.2 Android install hint EN/DE (design P5).

## 4. Verification

- [x] 4.1 `npm test`, `npm run typecheck`, `npm run build`; browser check at 402 px width in both languages, including "+ Exercise" in a running and a past workout.
- [ ] 4.2 iPhone Safari (user): remove a completed and an open set; swap an exercise; cancel stays visible, also with the keyboard open; the rest bar fits on one line.

## Workflow follow-up

- Archive after 4.2, and after `add-exercise-swap` and `add-android-support`. Update ROADMAP.md.
