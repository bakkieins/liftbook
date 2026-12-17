# Design

## Context

- See proposal.md for the motivation and the licensing research.
- Today, tapping an exercise name in a running workout starts inline "rename for today" (`ExerciseCard` in `WorkoutScreen.tsx`). The ⇄ button opens `SwapSheet`, which is built on the generic `ExerciseSheet`.
- Profile data is one JSON document per profile in localStorage. Storage is a few MB in total, so it cannot hold media.
- `add-shortcut-export` (uncommitted on 2026-12-17) moves the data format to 8. This change follows it with format 9.

## Goals / Non-Goals

**Goals:**
- One sheet per exercise: demonstration, muscles, alternatives, plus the existing rename, swap and remove.
- Media stays on the device and never touches git, the build or the public site.
- Catalog and matching are pure and tested. Media storage is a thin adapter.

**Non-Goals:**
- Hosting or bundling any demonstration media. Any line-art fallback would break the uniform look the user asked for, so there is none.
- Syncing media between devices.

## Decisions

### G1: Catalog source is free-exercise-db metadata, trimmed and curated
The source is `yuhonas/free-exercise-db`. Its JSON data is released under the Unlicense; the license is re-checked in task 1.1. Its images are not used because their provenance is disputed.

The catalog is a curated allow-list, not the whole source. The source's muscle groups are too coarse: "shoulders" mixes front, side and rear delts, so a lateral raise would get a shoulder press as an alternative.

- `scripts/catalog-curated.json` lists about 100 gym exercises. Each entry has an own kebab-case `id`, a `source_id` (or null for own entries such as the Bayesian cable curl), `name_en`, `name_de`, `aliases` (German and English names, such as "Bankdrücken", "Latzug neutraler Griff"), `primary_muscle` and `secondary_muscles` in the app's own groups, and optional `equipment`/`mechanic` overrides.
- Muscle groups: chest, front_delts, side_delts, rear_delts, lats, upper_back, traps, lower_back, biceps, triceps, forearms, quadriceps, hamstrings, glutes, calves, abs, adductors, abductors.
- Equipment: barbell, dumbbell, cable, machine, bodyweight, ez_bar, kettlebell, band, other.
- A build-time script (`scripts/make-catalog.mjs`, run by hand like `make-icons.mjs`) reads the source at a pinned commit, checks every `source_id`, muscle and equipment value, takes equipment and mechanic from the source unless overridden, and writes `src/domain/catalog/catalog.json` (101 entries, about 32 KB), which is imported statically.

- *Alternative:* the Workout Guide manifest (302 entries, CC BY-SA). Rejected because its art is not used and its share-alike data would bind the catalog.
- *Alternative:* wger. Rejected because its German names are user-contributed and incomplete, and a runtime API conflicts with local-first.

### G2: The catalog link lives on the exercise; media is keyed by catalog id
- `PlannedExercise.catalog_id: string | null` and `SessionExercise.catalog_id: string | null`. The session exercise is a snapshot, like `weight_unit`.
- Media is stored under the catalog id. Every exercise linked to "face-pull" in any profile shows the same file.
- Migration 8 → 9 sets `catalog_id` with `matchCatalog(name)` for the plan and all sessions. Data stays unchanged when nothing matches.

### G3: Matching
`matchCatalog(name)` normalizes the name:
- lower-case;
- fold ß/umlauts;
- turn hyphens and punctuation into spaces and collapse spaces.

It then compares against `name_en`, `name_de` and `aliases`, first with the text in brackets kept as words, then without it. So "Bankdrücken (Kurzhantel)" finds the dumbbell entry and "Schrägbankdrücken Kurzhantel (30°)" still finds its alias. A test checks that no normalized name belongs to two entries. There is no fuzzy matching: a wrong automatic link would show a wrong demonstration, which is worse than no link.

### G4: Alternatives
`alternatives(entry, excludeIds, max = 5)` picks entries with the same `primary_muscle` and ranks them:
1. same `mechanic` (an isolation exercise is replaced by an isolation exercise where possible);
2. different `equipment`;
3. catalog order.

It excludes the entry itself and the catalog ids already in the workout.

### G5: Picking an alternative = rename + relink
`renameToCatalog(state, exerciseId, entry, scope, language)`:
- **Today only:** reuses the "rename for today" path (same identity, sets unchanged) and sets the session exercise's `catalog_id`.
- **Also in plan:** additionally renames and relinks the planned exercise.

"Choose exercise type" relinks without renaming. Swap and remove keep their current behavior.

### G6: Media store in IndexedDB
- `src/platform/media-store.ts` wraps one IndexedDB database, `liftbook_media_v1`, with store `media` keyed by `catalog_id` and values `{ catalog_id, type, blob, file_name, imported_at }`.
- It is used through a small interface (`get`, `put`, `delete`, `list`), so the domain and tests never touch IndexedDB.
- Accepted types: `image/gif` (the main format: GIFs the user saved from the web), `image/webp`, `image/png` (APNG), `video/mp4`, `video/quicktime`.
- Display: GIF/WebP/APNG as `<img>`; MP4/MOV as `<video autoplay muted loop playsinline>`. Both use an object URL that is revoked when the sheet closes.
- `QuotaExceededError` on `put` is reported as "storage full", and earlier entries are kept.
- The app does not convert MOV files (no ffmpeg, no dependency). The import hint says to prefer GIF or MP4.

### G7: Import flow
Two entry points, both writing through the media store:
- **Sheet (main path):** "Add animation" (or "Replace animation") in the sheet of a linked exercise opens a single-file picker and stores the file under that exercise's `catalog_id`. Replacing asks for confirmation. Unlinked exercises show "Choose exercise type" first.
- **Data screen:** an "Exercise animations" card with a multi-file picker, one row per file with the suggested entry from `matchCatalog(fileNameWords)` and a "Change" search, then "Save". The suggestion is a bonus: web files usually have random names. The card also shows the count of imported media and "Remove all".

### G8: Sheet layout
`ExerciseInfoSheet` reuses the sheet styles of `ExerciseSheet`. From top to bottom:
1. media;
2. muscles line;
3. alternatives list with the scope switch (default "Today only");
4. buttons: "Rename for today", "Swap…" (opens the existing swap sheet), "Remove from this workout", "Choose exercise type", "Add animation" / "Replace animation".

The ⇄ button stays as a shortcut to swap. In a finished workout the sheet shows media and muscles only, plus "Add animation".

### Platform limits
| Limit | Effect on this change |
|---|---|
| Storage may be evicted | Media is re-importable. It is not covered by backups by design, and the data screen says so. Persistent storage is already requested. |
| iOS autoplay rules | `muted` + `playsinline` videos may autoplay. GIFs always animate. |
| HealthKit, Notes, timers | Not affected. |

**Dependencies:** none new. IndexedDB is used directly (about 60 lines), and the catalog script is plain Node.

**Decision record:** `docs/decisions/0004-exercise-media-device-only.md`. The rule that third-party media never enters git or the public site is hard to reverse once files have been published. It also records that nothing is bought for now and that own or licensed media is decided only for a public release.

## Risks / Trade-offs

- [The curated German names or aliases are wrong or missing] → The user can relink in the sheet. Aliases are only a convenience. Task 1.3 reviews the 32 names of the current plan.
- [The iOS storage quota is too small for 35 GIFs] → Measure in task 5.2. "Remove all" frees space.
- [The iOS picker turns a GIF from Photos into a still JPEG] → The file is rejected or does not animate; the import hint says to save GIFs to Files. Tested in task 5.2.
- [Media is lost when iOS evicts storage or the app is removed] → The user keeps the saved GIFs in iCloud Drive and re-imports them. Memory rule: never suggest a reinstall without a backup.
- [Moving rename into the sheet costs one extra tap] → Accepted. The user asked for the sheet on tap.

## Migration Plan

- Format 8 → 9 adds `catalog_id` and links by name. Backups from older versions are upgraded on restore.
- The media database is new. Rollback leaves it orphaned, which is harmless. A revert must keep the v9 parser.
