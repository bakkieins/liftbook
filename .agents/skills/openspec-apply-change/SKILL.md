---
name: openspec-apply-change
description: Implement tasks from an OpenSpec change. Use when the user wants to start implementing, continue implementation, or work through tasks. Also use when the user says "openspec apply", "opsx apply", or "openspec implement".
allowed-tools: Bash(openspec:*)
license: MIT
compatibility: Requires openspec CLI.
model: sonnet
metadata:
  author: openspec
  version: "1.0"
  local_edit: "Trimmed for cost (model, store/setup boilerplate, per-task status reruns). `openspec update` overwrites this file; reapply after updating."
---

Implement tasks from an OpenSpec change.

**Setup:** This project has an `openspec/` root and no registered stores. If `openspec list --json` reports `"root": null`, stop and ask the user; never run `openspec init` or create `openspec/` files yourself.

**Input**: Optionally a change name. Otherwise infer it from the conversation, auto-select the only active change, or ask (via `openspec list --json`) if ambiguous. Announce "Using change: <name>".

**Steps**

1. **Get apply instructions**
   ```bash
   openspec instructions apply --change "<name>" --json
   ```
   It returns `contextFiles`, progress, the task list (status, `sourcePath`, `line`), a dynamic `instruction`, optional `context` and `operationGuidance`, and `missingArtifacts` when present.
   - `state: "blocked"` → show the message and the CLI's recovery step (missing artifacts or tracking file); do not implement.
   - `state: "all_done"` → report that all tasks are complete and suggest verification before archiving.
   - Otherwise proceed. Apply `context` as required project constraints and follow applicable `operationGuidance`; neither is evidence of task completion, and neither overrides the CLI state, the built-in instruction or an explicit user choice (report conflicts). Do not copy them into files.

2. **Read every file in `contextFiles`** (spec-driven: proposal, specs, design, tasks).

3. **Show progress** in one line: "N/M tasks complete", then the remaining tasks.

4. **Implement tasks (loop until done or blocked)**. For each pending task:
   - Say which task you are on; make minimal, focused changes.
   - Before ticking, check the checkbox at `sourcePath`/`line` still matches the task; then change `- [ ]` to `- [x]`.
   - Tick a task only when its specified behavior is fully implemented and verified as the task states.

   **Pause and ask if:** the task is unclear; implementation reveals a design issue (suggest updating artifacts); the task needs work beyond the spec, or you are tempted to drop, narrow, defer or accept exceptions to specified behavior; an error or blocker occurs; the user interrupts.

5. **On completion or pause**: rerun `openspec instructions apply --change "<name>" --json` once to confirm progress, then report tasks completed this session, "N/M tasks complete", and either "review/verify before archiving" or why you paused.

The skill can be invoked at any time, including mid-implementation; artifacts may be updated when implementation reveals issues.
