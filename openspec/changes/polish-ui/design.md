# Design

## Context

- `SetRows` is shared by running workouts and the history editor. `removeSet` deletes without asking.
- `ExerciseSheet` is shared by swap and "+ Exercise". A tap on an exercise applies at once; "Use" belongs to the new-name field only. The whole sheet scrolls, so cancel sits below up to 27 exercises.
- Every exercise may have a `catalog_id`; the catalog entry has `primary_muscle`.

## Goals / Non-Goals

**Goals:** no accidental loss of a completed set; a fitting swap target without scrolling in the usual case.

**Non-Goals:** new screens, a new menu, or a data format change.

## Decisions

### P1: Ask only for completed sets, only on the workout screen
The workout screen checks `completed_at` and uses the existing confirm dialog, like removing an exercise. This includes the summary right after finishing, where the same rows save at once. The history editor does not ask: its edits are a draft that can be discarded.
- *Alternative:* undo toast. Rejected: a new UI pattern for a rare action.

### P2: "Same muscle" group in the domain
`swapCandidates(state, exerciseId)` splits the result of `exerciseCandidates` into the exercises with the same `primary_muscle` and the rest. It returns the group separately, and the UI adds the translated heading. Empty days are dropped. Without a catalog link on the exercise to swap there is no group; targets without a link stay in their day.
- *Alternative:* suggest catalog exercises that are not in the plan. Rejected: that was part of the sheet the user rolled back.

### P3: Sheet layout
Title, scope switch and cancel stay fixed; the list, new-name field and remove action scroll between them. Options get vertical padding for two lines.

### P4: Labels
"Skip" / "Weiter". "Überspringen" is too long for three buttons beside the countdown.

### P5: Android hint
"Install and create shortcut" is the Chrome entry found in web sources on 2026-12-18. Firefox is named because it worked on the Pixel 10 Pro where Chrome offered no entry for any site.

## Platform limits

- iPhone Safari: the fixed cancel must respect the safe area and stay usable with the keyboard open; checked on the device.
- Offline, storage, lock screen: not affected.

## Risks / Trade-offs

- [One extra tap to remove a completed set] → Accepted; it is rare.
- [Browser menu labels change again] → Text only; the Install button does not depend on it.
