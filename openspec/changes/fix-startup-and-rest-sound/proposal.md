# Proposal

## Why

User feedback (2026-11-30):
1. The app no longer seems to start quickly, and a white screen shows first.
2. Music from another app should keep playing after the rest timer ends.

Measurement in a throttled desktop browser (6× CPU) puts first paint at about 56 ms. The app code is therefore not the bottleneck. Two causes are likely:
- **No background before the stylesheet loads.** The page has no background colour until its stylesheet loads, so the launch phase is white.
- **Update reload at startup.** An update found in the first 10 seconds reloads the open app, so it is drawn twice. This happens after every deploy, and there have been many recently.

The rest beep currently switches the audio to a mode that is audible on a silenced phone. That mode interrupts other apps' audio. The WebKit source shows that iOS is never told to let that audio resume, so music stays paused. The user chose music over sound on a silenced phone.

## What Changes

- **Dark launch.** The page carries the dark background inline, so launch and reload never show white.
- **Startup images.** Dark iOS startup images with the logo cover the system launch phase before the page exists. A short white frame was still visible on the device after the inline background (2026-11-30).
- **No startup reload.** An update found while the app is open no longer reloads it. It is applied when the app goes to the background with no session running, or on the next start.
- **Beep mixes with other audio.** The rest-over beep plays over other apps' audio and never pauses or stops it. On a silenced phone the beep is muted and only the visual signal remains. This reverses the earlier "sound has priority" decision (D7 of `add-workout-mvp`).

## Capabilities

### New Capabilities
- None

### Modified Capabilities
- `app-shell`: dark launch without a white screen; updates no longer reload the open app at startup.
- `rest-timer`: "Signal at the end of rest" mixes with other audio instead of being audible on a silenced phone.

## Impact

- **Code:**
  - `index.html`: inline background and startup-image links.
  - `scripts/make-icons.mjs` and `public/splash/`: generated startup images.
  - `src/platform/updates.ts`: update timing.
  - `src/platform/audio.ts`: audio mode.
- **Data, dependencies and storage:** no schema change, no new dependency, no data migration.

## Out of scope

- Startup images for iPad and landscape. The app is portrait and iPhone-first.
- A per-profile setting for "audible on silent". The user picked one fixed behaviour.
- Vibration on iPhone. It is not available in iOS Safari.
- Making the beep repeat until it is dismissed.
