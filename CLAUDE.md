# pumpen

<!-- Keep this file short: it is loaded into every session. Global rules come from ~/.claude/CLAUDE.md; do not repeat them here. -->

## Purpose
Lean, local-first strength-training web app for one iPhone user: per-exercise rest timers, quick exercise swap, Apple Notes-ready workout summary. Public release possible later.

## Workflow: spec-driven with OpenSpec (CLI 2.2.0, installed globally)
- Product principles, platform limits and per-artifact rules: `openspec/config.yaml` (the constitution). Read it before any change.
- Every behavior change goes through a change: explore (`/openspec-explore`) → propose (`/openspec-propose`) → user approves → apply (`/openspec-apply-change`) → archive (`/openspec-archive-change`).
- `openspec/specs/` is the living truth of what the app does. Code must match it; if code and spec disagree, fix one in a change.
- No code outside an approved change. Tooling/docs-only work may skip specs (`skip_specs: true`).
- Check state: `openspec list`, `openspec list --specs`, `openspec validate --strict`.

## Stack
Not decided yet. Chosen in the design of the first change (`workout-session`) and recorded in `docs/decisions/`.

## Commands
- Run / Test / Lint: defined with the stack.

## Layout
- `openspec/`: specs (living), changes (in flight), changes/archive (done)
- `src/`: application code (domain logic pure, I/O and UI around it)
- `data/`: `manifest.json`, `sample/` fictional plans; `private/` gitignored
- `docs/decisions/`: decision records

## Project rules
- Domain terms: plan → exercise → set; `rest_s` = rest after a set; session = one performed workout.
- UI text in English, kept separate from logic so a German locale can be added.
