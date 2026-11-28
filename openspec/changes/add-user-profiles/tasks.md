# Tasks

## 1. Domain and storage (spec: profiles)

- [x] 1.1 Write tests for "Add a profile", "Duplicate name", "New profile color", rename rules, "Switch during a workout" (domain refusal), "Active profile" (not deletable) and delete; implement `src/domain/profiles.ts`; verify tests pass
- [x] 1.2 Write tests for "Existing data becomes the first profile", "Damaged profile list", "Different plans" (separate keys) and "Delete a profile" (document removed); implement `src/storage/profile-store.ts` and keyed `loadState`/`saveState`; verify tests pass

## 2. UI

- [x] 2.1 `Root` with profile list, remount on switch, theme variables; profile row on the start screen (two or more profiles)
- [x] 2.2 Profiles card on the Data screen (add, rename, color, delete with confirmation); backup file name with profile name; verify in the browser: add "Alex", switch, separate plan and unit, color, delete, refusal during a workout, restart keeps the active profile (done: existing data became "Profile 1" on the same key; "alex" refused as taken; switch refused during a running workout; Alex blue with empty plan and kg while Profile 1 keeps lb/orange; Alex stays active after reload; Sam's document created under its own key and removed on delete; profile row hidden with one profile)

## 3. Verification

- [ ] 3.1 Run `npm test`, `npm run typecheck`, `npm run build` and `openspec validate add-user-profiles --strict`; deploy and verify the new version is served and existing data shows as "Profile 1"; manual check on iPhone Safari
