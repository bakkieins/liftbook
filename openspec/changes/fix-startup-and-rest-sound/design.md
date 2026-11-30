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
- **Startup images (added after the first device check, 2026-11-30).** A short white frame remained on the iPhone, and that frame comes from iOS before the page exists.
  - Research (sources retrieved 2026-11-30):
    - firt.dev/notes/pwa-ios: `apple-touch-startup-image` is the only splash mechanism on iOS, and manifest `background_color` is not supported.
    - WebKit bug 280262: since iOS 17.6.1, data and blob URLs no longer work, so each image must be a static file.
    - Screen sizes come from ios-resolution.com, a third-party source.
  - `scripts/make-icons.mjs` also writes one dark PNG with the centred logo per portrait iPhone size into `public/splash/`. The size list is in the design notes at the end.
  - Each image is linked with `media="(device-width: W px) and (device-height: H px) and (-webkit-device-pixel-ratio: R) and (orientation: portrait)"`.
  - Devices that share CSS size and ratio share one image: 12/13 mini use the 375×812@3 image.
  - A unit test checks that every link names an existing file whose pixel size equals the CSS size × ratio.
- **Known limit.** WebKit bug 311569 (open) reports a white frame on cold start in dark mode that inline styles do not remove; whether startup images cover it is untested. If a frame remains, it is a platform limit.
- Alternative considered: one generic image. Rejected because iOS selects images by exact media match.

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

## Notes: startup image sizes (portrait, CSS points @ ratio → pixels)
414×896@2 → 828×1792 · 375×667@2 → 750×1334 · 375×812@3 → 1125×2436 · 414×896@3 → 1242×2688 · 390×844@3 → 1170×2532 · 428×926@3 → 1284×2778 · 393×852@3 → 1179×2556 · 430×932@3 → 1290×2796 · 402×874@3 → 1206×2622 · 420×912@3 → 1260×2736 · 440×956@3 → 1320×2868
