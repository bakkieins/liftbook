# Design

## Context

- See proposal.md. The exercise sheet and media import were built on 2026-12-17 and rolled back on 2026-12-22 (user: the extra menu made renaming clunky). This design keeps only the catalog and the link.
- Data format 9 was already on the user's and Mark's devices when the UI was rolled back, so the format stays.

## Goals / Non-Goals

**Goals:**
- A bundled catalog and a pure, tested name matcher.
- Every exercise carries an optional catalog link, set automatically by name.

**Non-Goals:**
- Any UI for the catalog: no sheet, no alternatives, no relinking, no media.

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

### G2: The catalog link lives on the exercise
- `PlannedExercise.catalog_id: string | null` and `SessionExercise.catalog_id: string | null`. The session exercise is a snapshot, like `weight_unit`.
- Renaming a planned or workout exercise relinks it when the new name matches; otherwise the old link stays.
- Migration 8 → 9 sets `catalog_id` with `matchCatalog(name)` for the plan and all sessions. Data stays unchanged when nothing matches.

### G3: Matching
`matchCatalog(name)` normalizes the name:
- lower-case;
- fold ß/umlauts;
- turn hyphens and punctuation into spaces and collapse spaces.

It then compares against `name_en`, `name_de` and `aliases`, first with the text in brackets kept as words, then without it. So "Bankdrücken (Kurzhantel)" finds the dumbbell entry and "Schrägbankdrücken Kurzhantel (30°)" still finds its alias. A test checks that no normalized name belongs to two entries. There is no fuzzy matching: a wrong automatic link is worse than no link.

## Risks / Trade-offs

- [The link has no visible use yet] → Accepted. Format 9 is already on two devices and the template relies on it; a later feature (demonstrations, alternatives) can build on it without another migration.
- [Curated German names or aliases are wrong or missing] → Only a missing link; nothing visible changes.

## Migration Plan

- Format 8 → 9 adds `catalog_id` and links by name. Backups from older versions are upgraded on restore.
- Devices that imported media during the sheet's short life keep an orphaned IndexedDB database `liftbook_media_v1`. It is unused and harmless.
