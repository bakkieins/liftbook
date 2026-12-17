# Tasks

## 1. Template data

- [x] 1.1 Write `src/domain/template/push-pull-legs.json` from `data/private/liftbook-plan-ppl-2026-12-01.json` (design T1): German names as in the source, English translations, rest, sets and rep targets; no ids or weights. Test: 6 days, 34 exercises, every `name_de` links to the catalog.

## 2. Domain

- [x] 2.1 Tests first, then `applyTemplate` (design T2) covering "Empty app gets the template", "English profile", "Plan with days" (error `plan_not_empty`, state unchanged) and "Each use gets its own ids".
- [x] 2.2 Test "Applied template is an ordinary plan": rename an exercise, start "Pull A – Latbreite", check the workout's exercises and the "Face pull" link.

## 3. UI

- [x] 3.1 Workout screen empty state: "Use template" as the primary button, "Create a training day" as the secondary one (design T3).
- [x] 3.2 Plan screen: template card while the plan has no days.
- [x] 3.3 Strings EN/DE, including the `plan_not_empty` error text; the strings test stays green.

## 4. Initial language

- [x] 4.1 Tests first, then `deviceLanguage` covering "Fresh app on a German iPhone" (`de-DE`, `de`), "Other device language" (`fr-FR`, empty list) and its use for empty documents only ("Saved profile keeps its language").

## 5. Verification

- [x] 5.1 Run `npm test`, `npm run typecheck` and `npm run build`. Browser check in German and English: a new profile gets the template in one tap from the workout screen and from the plan screen, the offer disappears afterwards, and the first workout starts.
- [ ] 5.2 iPhone (user, with Mark): after the update, Mark's empty app shows the template; one tap gives the plan; start one workout.

## Workflow follow-up

- Archive after 4.2 and update ROADMAP.md (new row).
