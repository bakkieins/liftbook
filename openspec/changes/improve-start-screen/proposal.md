# Proposal

## Why

User feedback: after opening the app the Workout tab shows only a day picker and a start button on an otherwise black screen. The space is wasted, and the information a lifter wants before starting (what is planned today, how it went last time, how the week is going) lives elsewhere or nowhere. The user suggested merging Workout and History; this change merges the useful part instead and keeps the start button at the top.

## What Changes

- The start screen shows, for the selected day, its exercises in plan order with their target ("3 × 6–10") and last time's top set ("8 × 80").
- A "This week" line: finished workouts since Monday and their total volume.
- A "Last workout" card (day, date, duration, sets, volume); tapping it opens that workout in the History tab.
- First use (no finished workout) shows only the day preview.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `workout-session`: adds the start screen overview (day preview, this week, last workout).

## Impact

- Domain: `dayPreview`, `weekSummary` (pure, tested). UI: `StartView`, cross-tab open of a workout in History. No data model change, no dependencies.

## Out of scope

- Merging the Workout and History tabs completely (start button would move down; charts and editing stay in History).
- Streaks, goals, calendar views.

## Open points

- [NEEDS CLARIFICATION] None. Assumption: the week starts on Monday, local time.
