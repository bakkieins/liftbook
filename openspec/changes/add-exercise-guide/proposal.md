# Proposal

## Why

In the gym the user wants to tap an exercise and see a short animation of how it is done, in one uniform 3D anatomy style. The look should match the SmartWorkout library: a grey figure, the working muscle in red, real machines. They also want sensible alternatives offered there. When an alternative is picked, the exercise name changes (user notes, 2026-12-17).

Research on 2026-12-17 found no free set with this look that may be redistributed. Nothing is bought (user decision, 2026-12-17). For now the user saves GIFs found through a web search and imports them for private use on their own device. These files belong to others, so they must never be in the repo, the build or the public site. Own or licensed animations come only if the app is marketed.

## What Changes

- **Exercise sheet:** tapping an exercise name in a workout opens a sheet. It shows:
  - the animation, if one is available;
  - the primary and secondary muscles;
  - 3–5 alternatives;
  - the actions that exist today: rename for today, swap, remove.
  Inline renaming moves into this sheet.
- **Alternatives:** exercises with the same primary muscle, preferring a different piece of equipment. Picking one renames the exercise with the usual "Today only" / "Also in plan" choice. The exercise keeps its identity and history, as with "Rename an exercise for today", and the animation switches to the new exercise.
- **Exercise catalog:** a bundled list of gym exercises with English and German names, primary and secondary muscles, and equipment. Plan and workout exercises get an optional link to a catalog entry.
  - Existing exercises are linked automatically by a table of common German and English names.
  - The user can change the link in the sheet ("Choose exercise type").
- **Media import:** the user imports GIF files (MP4 also works) they saved themselves.
  - **From the sheet:** "Add animation" picks one file for the exercise's catalog entry. This is the main path, because files saved from the web have random names.
  - **From the data screen:** several files at once. The app suggests a catalog entry from each file name and the user confirms or changes it. The card also shows the count and offers "Remove all".
  - The files are stored only on the device, shared by all profiles, and are not part of the backup.
- **Data format 9:** exercises get an optional catalog link. Older data and backups are upgraded automatically.
- No media ships with the app. Without imported media the sheet shows muscles and alternatives only.

## Capabilities

### New Capabilities
- `exercise-guide`: the exercise sheet with demonstration and muscles, catalog-based alternatives with renaming, the catalog link per exercise, and the import of demonstration media.

### Modified Capabilities
- None. Renaming keeps the behavior of the existing "Rename an exercise for today" requirement (change `add-workout-history`). Only the place where it is started moves into the sheet.

## Impact

- **Domain:** catalog data and lookup, alternatives ranking, name-to-catalog matching, a rename that also sets the catalog link, migration 8 → 9.
- **Storage:** a new on-device media store, separate from the profile documents.
- **UI:** exercise sheet, media import and assignment on the data screen, strings (EN/DE).
- **Dependency:** builds on `add-shortcut-export` (data format 8). That change must land first.
- **Size:** catalog JSON only, roughly tens of KB, no media in the bundle.

## Out of scope

- Shipping or hosting any demonstration media. Third-party GIFs are for the user's private use only.
- Producing or buying animations. This is decided only if the app is marketed; a public release then needs own or licensed media.
- The exercise sheet on the plan screen. The plan keeps its editor; the catalog link can be changed from the workout sheet.
- Including media in backups. After a reinstall the user imports the files again.

## Open questions

- [NEEDS CLARIFICATION] Does a GIF picked from the iOS Photos library stay animated, or does the file picker hand over a still JPEG? Fallback: save the GIF to Files and pick it from there. Tested on the iPhone.
- [NEEDS CLARIFICATION] How much on-device storage iOS allows a home-screen app for the media: unknown. It is measured with the real files.
