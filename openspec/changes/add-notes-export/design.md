# Design

## Context

The summary screen (`Summary` in `WorkoutScreen.tsx`) shows duration, sets and volume; finishing already opens the share sheet with the backup file (`saveTextFile`). History detail (`WorkoutDetail`) shows a finished workout read-only. Weight formatting lives in `src/domain/units.ts`.

## Goals / Non-Goals

**Goals:** one tap from a finished workout to a clean note. **Non-Goals:** rich text, bulk export.

## Decisions

### E1 Pure text builder
`workoutSummaryText(session, unit, fmt)` in `src/domain/export.ts`; `fmt` supplies date, time and duration formatting (the same functions the UI uses), so the domain stays free of locale code and tests can use the real formatters. Lines are joined with `\n`; no Markdown, because Notes shows it literally.

### E2 Share with fallback
`shareText(text)` in `src/platform/files.ts`: `navigator.share({ text })` when available; an `AbortError` means cancelled; any other failure or no share API falls back to `navigator.clipboard.writeText`. Returns `'shared' | 'copied' | 'cancelled' | 'failed'`. Only the text is passed (no title), because iOS would otherwise put the title into a separate field for some targets; the first line becomes the note title in Notes.

### E3 Placement
Summary screen: "Share summary" next to the backup button row. History detail: "Share summary" in read mode, above "Delete".

### E4 Platform limits
There is no API to create Apple Notes: the share sheet (Web Share API) or the clipboard are the only routes, as the constitution states. Web Share needs a user tap, so sharing is never automatic.

## Risks / Trade-offs

- [Clipboard permission] → `writeText` from a tap is allowed in Safari and Chrome; on failure the app says so instead of pretending success.
