# Design

## Context

- See proposal.md for the motivation.
- An empty plan today shows "Your plan has no training days yet." with "Create a training day" (`WorkoutScreen`). The plan screen shows only the "add day" form (`PlanScreen`).
- The source plan is `data/private/liftbook-plan-ppl-2026-12-01.json`: a format 7 backup with 6 days, 34 exercises, no weights and no workouts.
- Exercises are linked to the catalog by `matchCatalog(name)`. All 34 German names link (checked on 2026-12-17 for `add-exercise-guide`).

## Goals / Non-Goals

**Goals:**
- A pure, tested function that builds the plan from bundled template data.
- Names in German and English with identical structure and targets.

**Non-Goals:**
- A general template format for user-defined or downloaded templates.

## Decisions

### T1: Template data as a bundled JSON file
The template lives in `src/domain/template/push-pull-legs.json` and is imported statically, like the catalog. Its shape is:
- `days[]`: `name_de`, `name_en` and `exercises[]`;
- `exercises[]`: `name_de`, `name_en`, `rest_s`, `start_sets`, `target_reps_min`, `target_reps_max`.

There are no ids, no weights and no units in the file. It is written once from the private source plan by hand, with an English translation by Claude. After that it is maintained directly; the source file stays private, and no script is kept.

- *Alternative:* copying the backup file into `data/sample/`. Rejected because it has fixed ids, no English names and backup envelope noise. `data/sample/` is also meant for fictional test data.

### T2: `applyTemplate(state, language, newId)`
- Fails with a new error code `plan_not_empty` when the plan has a day.
- Otherwise it returns the state with the template's days. Each day and exercise gets `newId()`. `start_weight_kg` and `weight_unit` are null.
- `catalog_id` comes from `matchCatalog(name_de)` in both languages. The German names are the checked aliases, so English profiles get the same links even where an English translation is not an alias.
- Settings, sessions and the rest of the state stay unchanged.

### T3: UI
- **Workout screen:** the empty state gets "Use template: Push/Pull/Legs (6 days)" as the primary button. "Create a training day" stays as the secondary one.
- **Plan screen:** with zero days, a card above the add-day form shows the same button and one line on what it contains.
- No confirmation is needed, because nothing is replaced. After applying, the workout screen shows the normal start view with the suggested first day.

### T4: Initial language from the device
- `deviceLanguage(languages)` in `src/domain/language.ts` is pure: it returns `de` when the first entry of `navigator.languages` (or `navigator.language`) starts with `de`, and `en` otherwise.
- `useStore` applies it only when loading finds no saved document (`status: 'empty'`). This covers a new installation and a new profile. Saved and corrupt documents keep their language.
- Nothing is saved until the first change, so an untouched empty profile follows a later change of the device language.
- *Alternative:* a language choice on the empty screen. Rejected as an extra step for the same result.

### Platform limits
| Limit | Effect on this change |
|---|---|
| HealthKit, Health Connect, Notes, background timers | Not affected. |

**Privacy:** the plan becomes public in the repository and on the website. The user agreed on 2026-12-17. It contains training structure only: no weights, workouts, dates or names of people. No decision record is needed: removing the template later is a normal change.

## Risks / Trade-offs

- [An English translation reads oddly] → The user renames it in the plan. Only the day and exercise names are affected.
- [The template drifts from the user's real plan] → This is intended. It is a starting point, not a sync.
- [Bundle grows] → about 4 KB of JSON.

## Migration Plan

- No data format change. Rollback removes the button and the template file; plans already created from it stay as they are.
