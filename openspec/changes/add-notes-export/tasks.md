# Tasks

## 1. Domain (spec: workout-export)

- [x] 1.1 Write tests for "Summary text", "Pounds" and "Bodyweight and skipped", then implement `workoutSummaryText`; verify tests pass

## 2. Platform and UI

- [x] 2.1 `shareText` with clipboard fallback; tests for "No share sheet" and "Share cancelled" with stubbed navigator
- [x] 2.2 "Share summary" on the summary screen and in the history detail with the copy message; verify in the browser (desktop Chrome without file share: copy path) (done: history detail copies the lb text and shows "Summary copied"; cancelled share clears the message)

## 3. Verification

- [ ] 3.1 Run `npm test`, `npm run typecheck`, `npm run build` and `openspec validate add-notes-export --strict`; deploy and verify the new version is served; manual check on iPhone Safari: share a workout to Notes and check the note
