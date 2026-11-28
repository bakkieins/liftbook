# Liftbook

Lean strength-training web app for the iPhone: individual rest time per exercise, swap an exercise in one or two taps, and a workout summary ready for Apple Notes.

Status: setup only, no app code yet. Development is spec-driven with [OpenSpec](https://github.com/Fission-AI/OpenSpec).

## Quick start (development)
```bash
npm i -g @fission-ai/openspec@2.2.0   # once per machine
openspec list --specs                  # what the app does (living specs)
openspec list                          # changes in flight
```
In Claude Code: `/openspec-explore` to think, `/openspec-propose <idea>` to plan a change, `/openspec-apply-change` to build it, `/openspec-archive-change` to finish.

## How Google Health fits in (v1)
A web app cannot write to Apple Health or Health Connect. In v1 you start "Strength training" in the Google Health app (Fitbit Air records heart rate), and Liftbook handles the plan, rests and log. A direct Google Health API integration is a later change, after a feasibility spike.

## Data
All workout data stays on the device. Datasets are listed in `data/manifest.json`. Personal data stays in `data/private/` (not versioned). Fictional sample plans live in `data/sample/`.

## Decisions
See `docs/decisions/`.
