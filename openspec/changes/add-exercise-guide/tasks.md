# Tasks

Prerequisite: `add-shortcut-export` is committed (data format 8).

## 1. Catalog

- [x] 1.1 Verify the free-exercise-db data license (Unlicense) at the source and record it, with `source_url` and `retrieved_at`, in `data/manifest.json`.
- [x] 1.2 Write `scripts/make-catalog.mjs`: trim to gym exercises with the fields of design G1, then merge `scripts/catalog-curated.json` (`name_de`, `aliases`, extra entries). Write `src/domain/catalog/catalog.json` and record the entry count and size.
- [x] 1.3 Curate German names and aliases for all entries used by the current plan's 32 exercises (and their alternatives). Add the missing Bayesian cable curl. The user reviews the list of plan name → catalog entry.
- [x] 1.4 Decision record `0004-exercise-media-device-only.md`.

## 2. Domain

- [x] 2.1 Tests first, then `matchCatalog`, covering the "Automatic link" and "Unknown name" scenarios, brackets, umlauts and case.
- [x] 2.2 Tests first, then `alternatives`, covering the "Face pull alternatives" and "Muscle with few entries" scenarios and the exclusion of workout exercises.
- [x] 2.3 Format 9: tests first for migration 8 → 9 (linking by name, null otherwise) and the validation of `catalog_id`. Then implement it, keeping existing tests green.
- [x] 2.4 Tests first, then `renameToCatalog` and `relinkCatalog`, covering "Today only", "Also in plan" with progress kept, and "Change the link".

## 3. Media store

- [x] 3.1 Media store interface plus an in-memory fake. Test accepted and rejected types, replacing an existing entry, and "Storage full" keeping earlier entries.
- [x] 3.2 IndexedDB adapter (`liftbook_media_v1`). Browser check: put, get and list survive a reload.

## 4. UI

- [x] 4.1 `ExerciseInfoSheet` (design G8): media (`img` or `video`), muscles, alternatives with scope, rename, swap, remove, "Choose exercise type" with catalog search, and "Add animation" / "Replace animation" (single file, confirm before a replace). The exercise name tap opens it, and inline rename runs from the sheet.
- [x] 4.2 Data screen "Exercise animations" card: multi-file import, suggestion rows with change, save, count, "Remove all", and confirmation before a replace.
- [x] 4.3 Strings EN/DE, with the muscle and equipment names translated. The strings test stays green.

## 5. Verification

- [x] 5.1 Run `npm test`, `npm run typecheck` and `npm run build`; check that no media is in `dist/`. Browser check with a fictional self-made sample GIF from `data/sample/`: import from the sheet and the data screen, sheet, pick an alternative in both scopes, relink, and backup/restore without media.
- [ ] 5.2 iPhone (user): save a GIF from a web search and import it from the sheet, once picked from Photos and once from Files; check that it animates in both cases. Measure the storage needed for 35 GIFs and confirm they survive closing the app. Then import a GIF for every plan exercise and check each sheet once.

## Workflow follow-up

- Archive after 5.2 and update ROADMAP.md.
