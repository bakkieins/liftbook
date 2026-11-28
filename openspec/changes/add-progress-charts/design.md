# Design

## Context

- Finished sessions hold per-exercise snapshots with `exercise_id`; identity follows the plan exercise (renames keep the id). Days are separate plan entries, so "separate per day" falls out of grouping by `exercise_id`.
- The app is dark-only (card surface `#1b1d21`), mobile-first at ~390 px, Preact, no chart library.
- The History tab exists (`add-workout-history`, not archived yet; it must be archived before this change).

## Goals / Non-Goals

**Goals:** two single-series line charts per exercise, one column chart for workout volume, touch read-out, set list as table view.

**Non-Goals:** 1RM, PRs, filters, zoom, charts during a workout.

## Decisions

### P1 Pure queries (`src/domain/progress.ts`)
- `exerciseProgress(state, exerciseId)` → points `{ session_id, date, heaviest_kg | null, volume_kg, sets }` over finished sessions, ordered by start time; sessions without a completed set of the exercise are skipped.
- `workoutVolumes(state, limit = 30)` → `{ session_id, date, day_id, day_name, volume_kg }`, oldest to newest, last `limit`.
- `exercisesByDay(state)` → plan days with their exercises (for the list).
Tested scenario by scenario like the rest of the domain.

### P2 Hand-built SVG charts, no dependency
Two small Preact components in `src/ui/charts/`: `LineChart` (single series, date x-scale) and `ColumnChart` (one column per workout, band scale). Reason: three simple charts do not justify a chart library (bundle size, theming against the dark surface, touch handling); about 200 lines of SVG. Alternatives: uPlot (fast, small, but canvas styling and touch tooltips need custom work anyway), Chart.js (heavy). Reversible later.

### P3 Chart specs (from the dataviz method)
- Line: 2 px, round joins; markers 8 px with a 2 px surface ring; area wash none (two charts must stay comparable); last value labeled at the end; y-axis 3-4 clean ticks, hairline gridlines `#303030`, axis text in the muted text color; x-axis first and last date.
- Columns: ≤ 24 px wide, 4 px rounded top, square at the baseline, 2 px gap; colored by training day in plan order with the validated categorical slots (dark): `#338ced, #e76624, #00a888, #d28e05, #e24d8b, #0aac23` (validator: all checks pass on `#1b1d21`; worst adjacent CVD ΔE 10.1). More than 6 days: further days fall back to a neutral gray instead of generating hues. Legend above the chart (swatch + day name, text in text color).
- One axis per chart; heaviest set and volume are two charts, never a dual axis.
- Single-series line charts use slot 1 blue; the title names the series, no legend box.

### P4 Touch and hover read-out
Pointer events on the SVG (`pointerdown`/`pointermove`, `touch-action: pan-y` so vertical scrolling still works): the nearest workout by x is highlighted (crosshair hairline for lines, lifted column for columns) and a read-out row above the chart shows date and value (value strong, label muted). Leaving or tapping outside clears it. Keyboard: not targeted on iPhone; the set list is the table view.

### P5 Navigation
`HistoryScreen` gets a view state: list (volume chart, exercise list by day, workouts), workout detail, exercise progress (with `from` = list or workout id). Back returns to `from`. Exercise names in the read-only workout detail become buttons; in edit mode they stay plain text.

### P6 Platform limits
None affected: all local, offline, no background work.

## Risks / Trade-offs

- [Many workouts make columns thin] → last 30 only (≈ 5 weeks at 6 per week); columns capped at 24 px.
- [Hand-built charts need care at the edges (1 point, equal values)] → explicit tests for scale helpers with one point and flat series.
- [Day colors depend on plan order] → color follows the day's position in the plan; reordering days repaints, which matches "color follows the entity" only loosely; acceptable for 6 fixed days, noted.
