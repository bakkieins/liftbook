# Design

## Context

Greenfield: no app code exists. See proposal.md for motivation and specs/ for the required behavior. Target is iOS Safari as a home-screen web app (iOS 18.4+), one user, no backend, deployable today. Decisions 0001 (lean web app) and 0002 (OpenSpec) apply.

## Goals / Non-Goals

**Goals:**
- Domain logic (plan, session, rest, auto-end, suggestion, volume, backup validation) as pure functions with injected time, fully unit-tested.
- Few, well-known dependencies; no runtime network requests.
- A data format that later iterations (Notes export, charts, dashboard CSV) can read without migration.

**Non-Goals:**
- Component or end-to-end test framework (device-only behavior is checked manually, see Testing).
- Design system or CSS framework.
- Multi-device sync.

## Decisions

### D1 Stack: Vite + TypeScript + Preact
| Package | Version (pinned) | Reason |
|---|---|---|
| vite | 8.4.0 | build and dev server |
| typescript | 7.0.2 | types for the data model |
| preact + @preact/preset-vite | 11.2.0 / 2.10.6 | React-style components at about 4 kB |
| vite-plugin-pwa | 2.0.0 | manifest and precaching service worker with controlled updates |
| sortablejs + @types/sortablejs | 1.15.7 / 1.15.9 | reliable touch drag and drop on iOS |
| vitest | 5.1.2 | unit tests for the domain |

Alternatives: vanilla TypeScript (more DOM code for lists and forms), React (larger, no benefit here), Svelte (fine, but adds a compiler concept). If a pinned major turns out incompatible during setup, fall back to the previous major of that package and note it here.

### D2 Structure: pure domain, thin adapters
```
src/domain/    types, plan ops, session ops, rest, auto-end, suggest, summary, backup (pure, no I/O)
src/storage/   load/save of the app state document
src/platform/  wake lock, audio signal, share/download, install and persistence checks, SW updates
src/ui/        Preact components, strings.ts (all UI text, English)
```
State changes are pure functions `(state, input, now) => state`. The UI dispatches, the store saves, then re-renders. Time is always passed in, so every scenario with clock times is a plain unit test.

### D3 Storage: one JSON document in localStorage
The whole app state is one versioned JSON document, written synchronously after every change. A synchronous write satisfies "stored before the next interaction" without a write queue. Expected size is about 3 kB per session, roughly 1 MB per year at six sessions a week, well under the 5 MB browser limit. The app warns above 3 MB; moving to IndexedDB is a later change. Alternative IndexedDB (via idb-keyval) has more headroom but is asynchronous and adds a dependency without benefit at this size.

### D4 Data model (schema_version 3)
```
AppState
  schema_version: 3
  plan.days[]: { id, name, exercises[]: { id, name, rest_s, start_sets, target_reps_min|null, target_reps_max|null, start_weight_kg|null } }
  sessions[]:  { id, day_id, day_name, started_at, ended_at|null, end_reason: "user"|"auto"|null,
                 exercises[]: { exercise_id, name, rest_s, target_sets|null, target_reps_min|null, target_reps_max|null, sets[]: { id, weight_kg|null, reps|null, completed_at|null } } }
  active_session_id: string|null
  rest: { started_at, duration_s } | null
  last_backup_at: string|null
```
- Ids via `crypto.randomUUID()`; timestamps ISO 8601 with UTC offset.
- Target reps: both null, or both set with min <= max; a single target is stored as min = max.
- A session copies exercise name, rest time, target sets (the plan's starting sets) and target reps at start. This is what keeps it immune to plan edits and keeps past names.
- Discarded sessions are removed, not flagged.
- An auto-ended session keeps `end_reason: "auto"`. Completing a set in it clears `ended_at` again, which is the resume.

### D5 Time-based logic
- Countdown, total timer and auto-end are derived from stored timestamps and `now`, never from counting ticks.
- One UI interval (1 s) re-renders. Auto-end is evaluated on app start, on `visibilitychange` and every 30 s.
- Average interval = mean of the differences between consecutive completion times, sorted.

### D6 Drag and drop
SortableJS with a drag handle per exercise row, placed at the right edge of the card header (scrolling thumbs mostly rest on the left; first gym test showed accidental drags with a left handle). On touch, dragging starts after a 300 ms hold (`delay: 300`, `delayOnTouchOnly: true`, `touchStartThreshold: 5`), so a scroll swipe that starts on the handle cancels the drag. On drop, the DOM move is reverted and a reorder action is dispatched, so Preact stays the only owner of the DOM. The same component reorders days and exercises in the plan editor. Alternatives: native HTML5 drag and drop (unreliable with touch on iOS), custom pointer handling (more code, more edge cases), up/down buttons (not what the user asked for; kept as fallback if dragging fails on the device).

### D7 Rest signal
- Visual: the rest bar turns into a full-width "Rest over" state with the overrun time.
- Audio: a short beep generated with the Web Audio API (no audio file). The audio context is unlocked on the user's taps (start, completing a set).
- Facts (researched 2026-11-28; WebKit `DOMAudioSession.cpp`, `AudioSessionIOS.mm`, bugs 237322, 264473, 291892): `navigator.audioSession.type` "transient" and "ambient" map to AVAudioSession Ambient, which is muted by the silent switch and mixes with music; "playback" is audible with the silent switch on but interrupts other audio (no mix option). No type does both. Home-screen apps have a known bug where the context stays silent after returning from the background.
- Decision (user, after first gym session: no sound with silent switch on and with music): sound has priority. The session stays "transient" while idle and switches to "playback" only around the beep, then suspends the context and switches back, so music is interrupted as briefly as possible. Whether music resumes by itself afterwards is unverified (device check in 9.1).
- Robustness: the context is recreated when "closed"/"interrupted", resumed on every tap, and cycled (suspend/resume) on return to the foreground.
- Vibration is not available in iOS Safari (caniuse) and not used. No sound while the phone is locked (no background execution for web apps).

### D8 App shell
- vite-plugin-pwa with `registerType: "prompt"`: an update is downloaded in the background but applied only when no session is running. This happens on the next app start, or immediately if the app is idle.
- Manifest: name "Liftbook", `display: standalone`, dark theme color, icons 180/192/512 px generated once from an SVG and committed. The generator is run ad hoc and is not a dependency.
- Wake lock: `navigator.wakeLock.request("screen")` while a session runs and the page is visible, re-requested on `visibilitychange`. Supported in home-screen apps since iOS 18.4 (WebKit bug 254545).

### D9 Data safety
- `navigator.storage.persist()` is requested on start and again on the workout-start tap. WebKit grants persistence by undisclosed heuristics without a prompt; on the user's iPhone it was denied even as a home-screen app ([WebKit storage policy](https://webkit.org/blog/14403/updates-to-storage-policy/)). Home-screen apps are exempt from the 7-day deletion cap ([WebKit tracking prevention](https://webkit.org/tracking-prevention/)), so a denial there only leaves eviction under device storage pressure.
- Standalone mode is detected via `display-mode: standalone` or `navigator.standalone`. Only a non-standalone launch shows the warning banner; standalone with persistence denied shows a calm status line on the Data screen. The decision is a pure function, unit-tested.
- Finish opens the share sheet with the backup in the same tap handler, so the browser's user-activation requirement for `navigator.share` is met; an auto-ended session has no tap and relies on the summary button.
- Backup: JSON `{ format: "liftbook-backup", schema_version, exported_at, data }`, file name `liftbook-backup-YYYY-MM-DD.json`, shared with `navigator.share({ files })` when `canShare` allows it, otherwise downloaded.
- Restore: file input, then a hand-written structural validator (no schema library), then an in-app confirmation, then replace. A failed write shows a persistent error banner.

### D10 UI
Three tabs: Workout (default), Plan, Data. Mobile-first CSS, dark theme, tap targets at least 44 pt. Inputs use `inputmode="decimal"` for weight and `inputmode="numeric"` for reps. Weight is displayed with a decimal point (80.5) and stored as a number. Input accepts a point or a comma, because the iOS decimal keypad shows a comma in German regions; a comma is normalized to a point. Target reps are two numeric fields, "from" and "to", because the iOS number keypad has no hyphen; an empty "to" means a single target. During a workout the exercise card shows the target ("6–10 reps") with the rest time under the exercise name. Set rows read "reps × weight kg" (reps first, per gym feedback). An open set shows a grey check mark in its toggle so the target is visible; completed turns it green. The current set (first open set in today's order) gets a grey outline; a pure `currentSet(session)` function decides it, and the same target is scrolled into view on mount and on `visibilitychange` to visible. Value fields select their content on focus (`select()` after focus, deferred one tick for iOS). The session header sticks at `top: 0` and extends upward over the safe-area inset with the page background, because with `black-translucent` the status bar overlays the page and covered the header in the first gym test. The rest bar's skip control is labelled "Go". Start, Plan and Data screens show a small brand bar (icon + "Liftbook"). All text lives in `src/ui/strings.ts`.

### D11 Testing
- Every scenario of the domain-level requirements gets a Vitest test named after the scenario.
- Device-only scenarios cannot be unit-tested meaningfully: sound, screen wake, install, offline, share sheet, drag gesture and the persistence warning. They are listed as a manual checklist on iPhone Safari in tasks.md. This is a deliberate, stated exception to "every scenario maps to an automated test".

### D12 Hosting
- Public GitHub repository `liftbook`, deployed to GitHub Pages by a GitHub Actions workflow on push to `main` (build, upload artifact, deploy). Vite `base` is `/liftbook/`.
- Alternative: pushing a built `gh-pages` branch from the laptop. Not chosen, because builds would no longer be reproducible from the repo.
- Creating the repo and pushing need the user's explicit go and a prior privacy review.

## Platform limits in this change
- HealthKit and Health Connect: not touched.
- Apple Notes: not in this change.
- Backgrounded or locked Safari: no rest signal while locked. This is mitigated by wake lock and timestamp-based timers. A lock-screen alarm is a later change after the Shortcuts spike.
- Google Health API: not used; no third-party requests.

## Risks / Trade-offs

- [SortableJS and Preact both touching the DOM] → revert-then-dispatch pattern; fallback to up/down buttons if dragging misbehaves on the device.
- [Beep muted by the silent switch or stopping music] → device test; worst case the signal is visual only, documented in D7.
- [Storage evicted by iOS] → home-screen install, persistence request, warning banner, backup after each workout.
- [localStorage 5 MB limit] → size warning at 3 MB; IndexedDB migration later.
- [Very new major versions (Vite 8, TypeScript 7, Preact 11)] → pinned; fall back one major per package if setup breaks.
- [Public repo shows the GitHub username in the URL] → accepted by the user's hosting choice; no personal data in the repo.
- [Device clock or time zone changes mid-workout] → timestamps stored with offset; durations computed from absolute instants.

## Migration Plan

Schema 1 (single `target_reps`) is in use on the user's iPhone and in backups. A pure function `migrateState` upgrades schema 1 to 2 when the stored document is loaded and when a backup is parsed: `target_reps: n` becomes min = max = n (null stays null); session exercises get null targets, because schema 1 did not record them. The storage key stays `liftbook_state_v1`; the version lives in the document. Backups are written with `schema_version: 3`; backups with 1, 2 or 3 are accepted. Schema 2 to 3 adds `target_sets: null` to session exercises (schema 2 did not record it); migrations run in sequence (1 → 2 → 3). Deploy: build and deploy via Actions. Rollback: revert the commit, and Actions redeploys the previous version. User data on the phone is unaffected by deploys. After the schema 2 upgrade, a rollback to a schema 1 build would not read the stored document; it keeps it aside as unreadable rather than deleting it, and a forward fix is preferred over a rollback.

## Open Questions

- Audio behavior with the silent switch and with music playing: answered by the device test and recorded in D7. It does not change specs or tasks.
