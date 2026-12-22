# Proposal

## Why

A UI review on 2026-12-22 found four small problems that can lose data or slow the user down. The worst: the ✕ of a set row deletes a completed set at once, right next to the check the user taps for every set.

## What Changes

- **Remove a set:** removing a completed set in a running workout asks first. Open sets still disappear at once.
- **Swap sheet:** exercises for the same main muscle come first, the others follow by training day as today. Cancel is always visible, and two-line names fit their buttons.
- **Rest bar:** the control that skips the rest is labelled "Skip" / "Weiter" instead of "Go" / "Los".
- **Android install hint:** names Chrome's current menu entry and another browser as the way out when no entry exists.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `workout-session`: confirmation before a completed set is removed.
- `exercise-swap`: order of the swap targets, cancel always reachable.
- `rest-timer`: label of the skip control.
- `app-shell`: Android install guidance without an install offer.

## Impact

- **Domain:** ordering of swap targets, using the main muscle from the exercise catalog. No data format change.
- **UI:** set rows, exercise sheet, strings EN/DE, styles. No new dependency.
- **Archive order:** `add-exercise-swap` and `add-android-support` first, because this change modifies their requirements.

## Out of scope

- Findings dropped after checking: the drag handle icon (three lines are the usual reorder symbol on iPhone) and the chart colors (they identify training days).
- Findings left for later: plan editor layout and rest format, plan overview, read-only history rows, chart date label, default profile name, toggle style, rename hint.
- Sorting in "+ Exercise": there is no exercise to compare with.
