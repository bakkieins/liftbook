# Design

## Context

### Startup
- `index.html` has no inline styles. The background `#111214` comes only from the bundled stylesheet.
- `src/platform/updates.ts` calls `updateSW(true)` (activate and reload) in two cases:
  - when `onNeedRefresh` fires within 10 s of loading;
  - when the page becomes hidden with an update pending and no session running.
- With `registerType: "prompt"`, a waiting service worker also takes over by itself once the app is fully closed and reopened.

### Rest beep
- `src/platform/audio.ts` sets `navigator.audioSession.type = "playback"` around each beep, then switches back to `"transient"`.
- WebKit source (main branch, read 2026-11-30):
  - `DOMAudioSession.cpp`: "transient" and "ambient" map to the Ambient category, "playback" to Playback, and "auto" to no override.
  - `AudioSessionIOS.mm`: Playback has no mix or duck option, so it interrupts other audio.
  - `RemoteAudioSessionProxyManager.cpp`: only Ambient can mix with other audio.
  - `AudioSessionCocoa.mm`: deactivation calls `setActive:NO withOptions:0`. Without `NotifyOthersOnDeactivation`, an interrupted music app is never told it may resume.
  - `MediaSessionManagerInterface.cpp`: no deactivation happens at all while a category override is set.
- Result: on iPhone, once the beep has interrupted music, the music does not come back.

## Goals / Non-Goals

**Goals:**
- No white frame at launch.
- No visible second load after a deploy.
- Music never interrupted by the beep.

**Non-Goals:**
- Making the beep audible on a silenced phone. The platform cannot do both, and the user chose music.
- Faster JavaScript start. It was measured at about 56 ms to first paint at 6× CPU throttling.

## Decisions

### F1 Dark launch
- Add an inline `<style>` in `index.html`: `html,body{background:#111214;color-scheme:dark}`.
- Add `<meta name="color-scheme" content="dark">`.
- The colour must equal `--bg` in `styles.css`. A unit test reads both files and compares them, so they cannot drift apart.
- Alternative considered: `apple-touch-startup-image`. It needs one image per device resolution, which is heavy for little gain.

### F2 Update timing
- Remove the startup branch from `onNeedRefresh`.
- Keep only "apply when hidden and no session runs". An app that is closed fully picks up the waiting worker on its next start.
- The decision becomes a pure function, `shouldApplyUpdate({ pending, hidden, running })`, with unit tests for the three scenarios.
- Trade-off: a fresh version may appear one launch later than before. That is acceptable for a personal app.

### F3 Beep mixes with other audio
- Set `navigator.audioSession.type = "transient"` once, on the first unlock. Never set `"playback"`.
- Remove the release timer and the suspend-after-beep logic. They existed only to hand audio back after `"playback"`.
- Keep the context recreation and the suspend/resume revival on return to the foreground (D7 robustness).
- `"ambient"` and `"transient"` behave the same in WebKit today. `"transient"` matches the intent ("short sound").
- Alternative considered: playing the beep through an `<audio>` element so WebKit deactivates the session afterwards. Rejected because deactivation is without `NotifyOthersOnDeactivation`, so music would still not resume.

### Dependencies and records
- No new dependency.
- No decision record: all three steps are easy to reverse.
- This change supersedes the D7 "sound has priority" decision of `add-workout-mvp`.

### Platform limits
- "Timers and alerts are unreliable while backgrounded or locked" still applies. There is no sound while the phone is locked.
- The other platform limits in the context are not affected.

## Risks / Trade-offs

- **Beep muted on a silenced phone.** The user may miss the end of rest.
  - Mitigation: the "Rest over" bar stays visible.
  - The user accepted this trade-off on 2026-11-30.
- **The shipped iOS WebKit may differ from WebKit main.** Mitigation: device check in task 3.1.
- **The startup white screen may have had a further, device-only cause.** Mitigation: device check in task 3.1. If white persists, profile on the device with Safari Web Inspector.
