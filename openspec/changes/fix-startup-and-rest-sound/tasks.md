# Tasks

## 1. Startup

- [x] 1.1 Test first: `index.html` inline background equals `--bg` in `styles.css`; then add the inline `<style>` and the `color-scheme` meta (spec: Dark launch)
- [x] 1.2 Test first: pure `shouldApplyUpdate` for the three update scenarios; then use it in `updates.ts` and remove the startup-window reload (spec: No reload of the open app for an update)
- [x] 1.3 Test first: every startup-image link points to an existing PNG with CSS size × ratio pixels; then generate dark startup images with the logo and link them in `index.html` (spec: Dark launch)

## 2. Rest beep

- [x] 2.1 `audio.ts`: set the session type to "transient" once on unlock, never "playback"; remove the release timer; keep context recreation and the foreground revival; update the D7 comment (spec: Signal at the end of rest)

## 3. Verification

- [ ] 3.1 Run `npm test`, `npm run typecheck` and `npm run build`; then a manual check on iPhone (home-screen app):
  - launch shows the dark startup image with the logo and no white frame (or only the brief frame of WebKit bug 311569);
  - after a deploy, the app is not reloaded while it is open, and it shows the new version after you switch away and back;
  - with Spotify or Apple Music playing and the silent switch off, the beep plays over the music and the music keeps playing;
  - with the silent switch on, only the "Rest over" bar appears and the music keeps playing.
