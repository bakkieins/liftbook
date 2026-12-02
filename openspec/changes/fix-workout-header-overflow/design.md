# Design

## Context

The header of the workout screen (`.session-header`) is a flex row: day picker (`select.day-select`, `flex: 1`) and the clock block. A flex item's default minimum width is its content width, and a select's content width is its longest option. Long day names therefore keep the picker from shrinking, the row grows past the screen, and mobile Safari widens the layout viewport, so the page can be panned sideways.

## Decisions

- **O1 Shrinkable header items.** `min-width: 0` plus `text-overflow: ellipsis` on the day picker and the summary day title (`.day-title`, which also gets `overflow: hidden; white-space: nowrap`). The clock block gets `flex-shrink: 0`.
  - Alternative: shorter option labels via JavaScript. Rejected: more code, and the native picker list should still show full names.
- **O2 Clip as a safety net.** `overflow-x: clip` on the app frame (`.app`). Unlike `overflow: hidden`, `clip` does not create a scroll container, so the sticky header keeps working. It is supported by Safari 16 and later.
- **O3 Regression check in the browser.** A scripted check at 390 px width with long day names asserts that the page width equals the screen width and the clock is inside the screen. Vitest has no layout engine, so this cannot be a unit test.

## Platform limits

None of the known limits (HealthKit, Health Connect, Apple Notes, background timers) is affected.

## Risks

- **iOS select rendering.** Whether iOS draws the "…" inside a select is unverified. If it does not, the text is cut off at the picker's edge, which is still acceptable because the clock stays visible. Checked on the iPhone in the verification task.
