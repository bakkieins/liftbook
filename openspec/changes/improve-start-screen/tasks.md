# Tasks

## 1. Domain (spec: workout-session)

- [x] 1.1 Write failing tests for "Preview with last values", "Never logged" and "Selecting another day", then implement `dayPreview`; verify tests pass
- [x] 1.2 Write failing tests for "This week" and "First use", then implement `weekSummary`; verify tests pass

## 2. UI

- [x] 2.1 Start screen with day preview, week line and last workout card; verify in the browser at 390 px with and without finished workouts (done: preview with targets and last top set, "5 workouts · 9,289 kg" for Mon-Fri, last workout card; first use shows only the preview)
- [x] 2.2 Open the last workout in the History tab ("Open the last workout"); verify in the browser (done: opens Legs A in History, back to the list, re-opens on a second tap)

## 3. Verification

- [ ] 3.1 Run `npm test`, `npm run typecheck` and `openspec validate improve-start-screen --strict`; deploy (user approved pushing) and verify the new version is served; the user checks the start screen on the iPhone
