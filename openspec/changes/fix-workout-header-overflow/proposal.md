# Proposal

## Why

User feedback (2026-12-02), after restoring a plan with long day names such as "Pull B – Rudern und Rückenmitte":
- The workout clock at the top right is cut off.
- The page can now be dragged sideways; before, it stayed fixed.

Reproduced in a 390 px wide mobile browser. The day picker in the workout header is as wide as its longest day name and cannot shrink. The header grows past the screen, so the page becomes 422 px wide (32 px too wide) and the clock ends 32 px off screen. This happens on every training day, because the picker always sizes to the longest name.

## What Changes

- **Header shrinks to fit.** The day picker and the day title of a finished workout shrink to the space left next to the clock. Long names end in "…", and the clock always stays fully visible.
- **No sideways panning.** The app never becomes wider than the screen. As a safety net, any content that is still too wide is clipped instead of widening the page.

## Capabilities

### New Capabilities
- None

### Modified Capabilities
- `app-shell`: new requirement "Fits the screen width".

## Impact

- **Code:** `src/ui/styles.css` only.
- **Data, dependencies and storage:** no schema change, no new dependency, no data migration.

## Out of scope

- The white frame on every open or app switch (feedback 2026-12-02, point 2). It needs a diagnosis on the device first and gets its own change.
- Shortening or renaming the user's day and exercise names.
