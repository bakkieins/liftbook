---
id: 0003
title: Vite + TypeScript + Preact PWA with one JSON document in localStorage
status: accepted
date: 2026-11-28
superseded_by:
---

# 0003: Vite + TypeScript + Preact PWA with one JSON document in localStorage

**Decision:** Build Liftbook with Vite, TypeScript and Preact as an installable PWA (vite-plugin-pwa), drag and drop via SortableJS, all state in one versioned JSON document in localStorage, hosted on GitHub Pages. Versions are pinned in `package.json`.

## Context
- Lean, local-first, offline, no backend (constitution in `openspec/config.yaml`).
- iPhone home-screen app; must be usable in the gym the same day.
- Details and alternatives: `openspec/changes/archive/*-add-workout-mvp/design.md` (D1-D12).

## Options considered
| Option | Pros | Cons |
|---|---|---|
| **Vite + Preact + localStorage** | tiny bundle, fast iteration, synchronous saves | 5 MB storage limit (warning at 3 MB) |
| React / Svelte | larger ecosystem / smaller output | heavier (React) or less familiar tooling (Svelte); no gain at this size |
| IndexedDB | more headroom | asynchronous saves, extra dependency, not needed yet |
| Native iOS | lock-screen timers, HealthKit | see 0001 |

## Consequences
- Schema changes need a migration (`src/domain/migrate.ts`); schema 3 as of 2026-11-28.
- Moving to IndexedDB is a later change when storage nears 3 MB.
- Each iPhone home-screen install has its own storage; renaming the app path means backup/restore.
