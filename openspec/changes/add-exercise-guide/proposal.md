# Proposal

## Why

The user wanted to tap an exercise and see an animation, its muscles and alternatives (2026-12-17). This was built as an exercise sheet that also took over inline renaming. On 2026-12-22 the user asked to roll it back: the extra menu made renaming and the GIF view clunky.

The data part stays. Data format 9 with the catalog link was already on the user's and Mark's devices, and the push/pull/legs template (`add-template-plan`) links its exercises through it. Going back to format 8 would make that data unreadable.

## What Changes

- **Exercise catalog:** a bundled list of 101 gym exercises with English and German names, muscles and equipment (from free-exercise-db, Unlicense, plus own entries).
- **Catalog link:** planned and workout exercises get an optional `catalog_id`, set automatically by name and updated on rename. Nothing in the UI shows it.
- **Data format 9:** older data and backups are upgraded automatically.
- **Rolled back (not part of this change any more):** the exercise sheet, alternatives, "Choose exercise type", GIF import and the on-device media store. Tapping the name in a running workout renames it inline again, as before.

## Capabilities

### New Capabilities
- `exercise-catalog`: the bundled catalog and the automatic link per exercise.

### Modified Capabilities
- None.

## Impact

- **Domain:** catalog data and matching, relink on rename, migration 8 → 9, backup validation of `catalog_id`.
- **UI:** none.
- **Size:** catalog JSON, about 32 KB.

## Out of scope

- Any demonstration media, alternatives or exercise sheet. If they come back, it is a new change with a different interaction (the user found the menu clunky). Decision record 0004 (media stays on the device) then applies again.
