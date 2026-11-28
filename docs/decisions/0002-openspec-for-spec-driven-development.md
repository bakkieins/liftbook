---
id: 0002
title: OpenSpec for spec-driven development
status: accepted
date: 2026-11-28
superseded_by:
---

# 0002: OpenSpec for spec-driven development

**Decision:** Use OpenSpec 2.2.0 (`spec-driven` schema, core profile, Claude Code skills in the project) with the project constitution in `openspec/config.yaml`.

## Context
- User wants SDD from the start; solo developer, small app, incremental features.
- Specs should describe the current app (living), not go stale per ticket.
- Principles (lean, local-first, testable) must apply to every change.

## Options considered
| Option | Pros | Cons |
|---|---|---|
| **OpenSpec** | living specs via archive/merge; 4-step flow; WHEN/THEN scenarios validated | no built-in constitution (covered by `config.yaml` context + rules) |
| GitHub Spec Kit | constitution, clarify/analyze gates | per-feature specs go stale; up to 9 commands; needs `uv` |
| Kiro-style by hand | no tool | nothing enforces the process |

## Consequences
- CLI installed globally (`npm i -g @fission-ai/openspec@2.2.0`); skills committed under `.agents/skills/` (symlinked from `.claude/skills/`).
- Telemetry disabled globally (`openspec config set telemetry.enabled false`).
- Upgrades: bump the version, run `openspec update`, commit the regenerated skills.

## Sources
- https://github.com/Fission-AI/OpenSpec
- https://github.com/github/spec-kit
- https://kiro.dev/docs/specs/feature-specs/
