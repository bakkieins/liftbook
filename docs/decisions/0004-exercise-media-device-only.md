---
id: 0004
title: Exercise demonstration media is imported by the user and stays on the device
status: on hold
date: 2026-12-17
superseded_by:
---

# 0004: Exercise demonstration media is imported by the user and stays on the device

**Update 2026-12-22:** The media import was rolled back with the exercise sheet (user: the menu was clunky). No media feature exists now. If demonstrations come back, this rule applies again.

**Decision:** Liftbook ships no demonstration media. The user imports GIF (or MP4) files into an on-device IndexedDB store (`liftbook_media_v1`), keyed by catalog id. These files never enter git, the build, GitHub Pages or backups. For now the user saves GIFs found through a web search, for private use only. Nothing is bought. Own or licensed animations are decided only if the app is marketed.

## Context
- The user wants a short animation per exercise in one uniform 3D-anatomy look (change `add-exercise-guide`).
- No free set in this look may be redistributed (research 2026-12-17). Copying SmartWorkout media is forbidden by its terms.
- Buying from Gym visual was considered and rejected by the user on 2026-12-17. Its license would also have forbidden making the files downloadable on a website.
- Web GIFs belong to their creators. Publishing them in a public repo or on the public site would redistribute them.

## Options considered
| Option | Pros | Cons |
|---|---|---|
| **User-imported, device-only** | no cost, no redistribution, works now | lost on reinstall (re-import), no media for other users |
| Bundle bought media (Gym visual) | uniform look for every user | costs money; license forbids public download |
| Own animations (code-drawn, Blender, filmed) | could ship publicly | large effort now; deferred until a public release |
| Free images of free-exercise-db | free, already linked to the catalog | provenance disputed (its issue 13), different look |

## Consequences
- `.gitignore` and the build never see media; task 5.1 of `add-exercise-guide` checks `dist/` for it.
- Media is not part of backups. After a reinstall the user re-imports the files, kept e.g. in iCloud Drive.
- A public release needs own or licensed media; the import path stays useful for users who bring their own.
- The exercise catalog itself (names, muscles) is bundled. It is built from free-exercise-db data (Unlicense) without its images.
