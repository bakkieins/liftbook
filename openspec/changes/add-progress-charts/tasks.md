# Tasks

## 1. Preconditions

- [x] 1.1 Confirm `add-workout-history` is archived (after its iPhone checklist) or explicitly allowed to stay open; verify `openspec validate add-progress-charts --strict` (user allowed `add-workout-history` to stay open until its iPhone checklist; this change has no delta on it; validate green)

## 2. Domain (spec: progress)

- [x] 2.1 Write failing tests for "Warm-ups do not lower the value", "Open sets are ignored", "Bodyweight exercise", "Warm-ups count", "Renamed for one workout", "Same name on two days" and "Set list", then implement `exerciseProgress`; verify tests pass
- [x] 2.2 Write failing tests for "Volume per workout" (including the 30-workout limit) and "No finished workout", then implement `workoutVolumes` and `exercisesByDay`; verify tests pass
- [x] 2.3 Write failing tests for the chart scale helpers (one point, flat series, clean ticks); implement them; verify tests pass

## 3. UI

- [x] 3.1 `LineChart` and `ColumnChart` SVG components with the P3 specs and the P4 read-out; verify at 390 px with sample data (one point, many points, flat) (done: 18 fictional workouts, 1 and many points, title and read-out stacked to avoid wrapping)
- [x] 3.2 Exercise progress screen (two charts, set list) and navigation from the History list and from a past workout ("From a past workout", "Touch a point"); verify in the browser (done: tap from a past workout opens progress, back returns to the workout; touch near the first point shows "70 kg 14 Nov"; bodyweight exercise shows the no-weights note)
- [x] 3.3 History header with the workout volume chart, legend and the exercise list by day; verify in the browser and screenshot-check for label collisions (done: 18 columns, legend in plan order, no label collisions at 390 px)

## 4. Verification

- [x] 4.1 Run `npm test`, `npm run typecheck` and `openspec validate add-progress-charts --strict`; verify all green
- [ ] 4.2 After the user's go: deploy, verify the new version is served; the user checks on the iPhone that charts read well, touch read-out works while scrolling still works
