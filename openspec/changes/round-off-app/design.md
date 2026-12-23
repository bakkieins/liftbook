# Design

## Context

- `loadState` copies unreadable data to `liftbook_state_corrupt_<time>`. If that write fails it returns `preserved_key: null`, and the next `saveState` overwrites the original (reproduced on 2026-12-23). `loadProfiles` has the same gap.
- `buildExercises` copies the last session's rows and ignores `start_sets` once there is history.
- `uncompleteSet` leaves `state.rest` untouched. `completeSet` and `addSet` start the rest with exactly the set's `completed_at`, and `adjustRest` keeps `started_at`.
- Set rows: ✕ is 34 px wide, 6 px beside the check; the unit button is 34 px wide. The outline of an open check has a contrast of about 1.4:1.
- All font sizes are in px, so the iPhone text size has no effect.

## Goals / Non-Goals

**Goals:** no silent data loss; fewer taps and fewer surprises in a workout; readable and hittable at arm's length.

**Non-Goals:** data format change, new screens, storage behind an asynchronous interface (belongs to `add-native-storage`).

## Decisions

### R1: Block saving when no copy exists
`loadState` reports `preserved_key: null`; the store then never writes that key in this run and shows the error banner with a "Save damaged data" action using the raw text. The profile list is handled the same way.
- *Alternative:* delete old copies to make room. Rejected: it deletes data to save data.

### R2: Detect a plan change through `target_sets`
The last session stores the plan's set count as `target_sets`. If it differs from today's `start_sets`, the plan's count wins; if it is equal or null (sessions before format 3), the logged rows win. No format change. Applies to starting a workout and switching the day; swap and "+ Exercise" stay as they are.

### R3: Carry weight in the domain
`updateSet` fills later open sets whose `weight_kg` is null. Not for past workouts, and not for reps, which come from the target.

### R4: Stop the rest by comparing timestamps
`uncompleteSet` clears `rest` when `rest.started_at` equals the set's `completed_at`.

### R5: Swipe, delete, undo in place
Pointer events on the row with `touch-action: pan-y`; the row opens past a threshold and closes on a tap elsewhere. After deletion, a line "Set 2 removed · Undo" replaces the row for 5 seconds, so it cannot collide with the rest bar. `restoreSet(state, exerciseId, index, set)` puts it back. A visually hidden delete button serves screen readers. No dependency.
- This replaces P1 of `polish-ui`, which rejected undo as a new pattern for a rare action. New reason: the measured ✕ is too small and sits beside the most used control.
- *Alternative:* keep ✕ and enlarge it. Rejected: no room beside a full-size check at 375 px.

### R6: Text size
Root font `-apple-system-body` where supported, sizes in rem, capped at 135 % (largest standard size: 23 pt against 17 pt). The current look at the default size must stay the same.

### R7: Labels
"Settings" / "Optionen": "Einstellungen" does not fit a quarter of a 375 px bar at the current size.

### R8: Tidy-up without behavior change
Split `WorkoutScreen.tsx` (507 lines) into start view, session view, exercise card, rest bar and summary. Update build tools where a fixed version exists; no forced downgrade of `vite-plugin-pwa`. The 11 audit findings are in build tools only, none in what ships.

## Platform limits

- iPhone Safari: swipe must not trigger the system back gesture (only leftward swipes count) or text selection; text size and VoiceOver can only be confirmed on the device.
- Timers, offline and lock screen: not affected.

## Risks / Trade-offs

- [Swipe is less discoverable than ✕] → It is the usual iOS list gesture; check it with the user at the first workout.
- [Larger text breaks a layout] → Capped at 135 %, checked at 375 px on every screen.
- [Plan count overrides an extra set logged last time] → Only when the plan was changed since.
