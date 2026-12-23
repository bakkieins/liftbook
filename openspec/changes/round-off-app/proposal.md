# Proposal

## Why

A code and UI review on 2026-12-23 (iPhone-size Safari engine, accessibility checker, targeted probes) found a rare way to lose data, three places where a workout does not behave as expected, and controls that are hard to see or easy to hit by mistake. They should be fixed before Liftbook becomes a native app (decision 0005).

## What Changes

- **Data safety:** unreadable stored data is never overwritten. Today it is lost when the device storage is also full.
- **Plan change takes effect:** changing the number of sets in the plan changes the rows of the next workout. Today only the target text changes.
- **Weight carried down:** a weight typed into a set fills the following open sets that have no weight.
- **Undo stops the rest:** unchecking a set stops the rest that this set started.
- **Remove a set:** swipe the row and tap "Delete", with undo. The ✕ next to the check goes away, and so does the question added in `polish-ui`.
- **Easier to see and read:** visible outline of the open check, full-size tap targets in set rows, names for screen readers, text follows the iPhone text size.
- **Calmer summary:** "Done" is the main action; the backup becomes a status line with a small action.
- **Tab name:** "Data" becomes "Settings" / "Optionen".

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `data-safety`: unreadable data is protected.
- `workout-session`: number of pre-filled sets, weight carried down, removing sets, main action of the summary.
- `workout-history`: removing sets while editing.
- `rest-timer`: unchecking a set.
- `app-shell`: text size, set row controls, tab name.

## Impact

- **Code:** domain functions for sets and rest, local storage adapter, set rows, summary, styles, strings EN/DE. `WorkoutScreen.tsx` is split into smaller files without a behavior change.
- **Data format:** unchanged (9). No new runtime dependency.
- **Archive order:** after `polish-ui`, `add-workout-history` and `add-shortcut-export`.

## Out of scope

- One progress view for the same exercise on two days, and one backup for all profiles: both were decided the other way on purpose (`add-progress-charts`, `add-user-profiles`). The iCloud copy will cover all profiles.
- Native app, iCloud, lock-screen timer: see ROADMAP.md, v2.
- Text size on Android, light mode, new screens, a menu on the exercise name.
