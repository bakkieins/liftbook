# Proposal

## Why

Core job 3 of the constitution: a workout summary formatted for Apple Notes, via the share sheet or the clipboard. The user keeps a training log in Notes; today that means retyping every set.

## What Changes

- A "Share summary" button on the summary screen after finishing and on every finished workout in the history.
- The summary is plain text that reads well in Apple Notes: the first line (day and date) becomes the note title, then time, duration, sets and volume, then one line per exercise with its completed sets ("10 × 40 kg, 8 × 60 kg"), in the chosen weight unit. Exercises without a completed set are listed once as skipped.
- The share sheet opens with the text; where sharing is not available or fails, the text is copied to the clipboard and the app says so.

## Capabilities

### New Capabilities
- `workout-export`: Notes-ready summary text, share with copy fallback.

### Modified Capabilities
- None.

## Impact

- Domain: `src/domain/export.ts` (pure, tested). Platform: `shareText` in `src/platform/files.ts`. UI: buttons in the summary and the history detail.
- No data model change, no new dependencies.

## Out of scope

- Rich text, checklists or tables in Notes (no API; plain text is the reliable common format).
- Automatic sharing on finish (finishing already opens the share sheet for the backup; one share sheet per tap).
- Exporting several workouts at once; CSV export (later roadmap item).

## Open points

- [NEEDS CLARIFICATION] None. Assumption: sets are written as "reps × weight unit" like in the app; bodyweight sets show reps only.
