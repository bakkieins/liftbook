# Tasks

Prerequisite: `add-shortcut-export` is committed (data format 8).

## 1. Catalog

- [x] 1.1 Verify the free-exercise-db data license (Unlicense) at the source and record it, with `source_url` and `retrieved_at`, in `data/manifest.json`.
- [x] 1.2 Write `scripts/make-catalog.mjs`: trim to gym exercises with the fields of design G1, then merge `scripts/catalog-curated.json`. Write `src/domain/catalog/catalog.json`.
- [x] 1.3 Curate German names and aliases for all 32 exercises of the user's plan. The user reviews the list of plan name → catalog entry.

## 2. Domain

- [x] 2.1 Tests first, then `matchCatalog`, covering "Automatic link" and "Unknown name", brackets, umlauts and case.
- [x] 2.2 Format 9: tests first for migration 8 → 9 and the validation of `catalog_id`; relink on rename ("Rename relinks").

## 3. Rollback of the sheet and media (2026-12-22)

- [x] 3.1 Remove the exercise sheet, media import, media store, catalog rename/relink and their strings and styles. Restore inline "rename for today" on the exercise name.
- [x] 3.2 Remove the then unused catalog functions (file-name suggestion, alternatives, search) and the sample GIF.

## 4. Verification

- [x] 4.1 `npm test`, `npm run typecheck`, `npm run build` pass. Browser check: tapping the name in a running workout renames inline; the data screen has no animation card.
- [ ] 4.2 iPhone (user): after the update, the existing data loads, and tapping an exercise name in a running workout renames it inline.

## Workflow follow-up

- Archive after 4.2 and update ROADMAP.md.
