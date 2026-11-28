# Tasks

## 1. Platform (spec: app-shell)

- [x] 1.1 Write tests for `detectPlatform` (iPhone, iPad as Mac with touch, Android, desktop) and `installNotice` (all four variants), then implement them; verify tests pass
- [x] 1.2 Capture the install offer (`beforeinstallprompt`, `appinstalled`) with `promptInstall()`; verify in desktop Chrome that the event is captured (done: desktop Chrome fired a real offer on the preview build; accepted offer hides the banner)
- [x] 1.3 Banner per platform with Install button for "Android with install offer"; device-neutral wording on the Data screen; verify in the browser with an Android user agent (done: Install button, accepted → banner gone, dismissed → menu text, desktop → generic hint)

## 2. Icon (spec: app-shell, "Install on Android")

- [x] 2.1 Generate `icon-maskable-512.png` with the logo inside the safe zone and reference it in the manifest; verify the built manifest

## 3. Vibration (spec: rest-timer)

- [x] 3.1 Vibrate at the end of rest where supported (feature-detected, no error on iPhone); verify with a stubbed `navigator.vibrate`

## 4. Verification

- [ ] 4.1 Run `npm test`, `npm run typecheck`, `npm run build` and `openspec validate add-android-support --strict`; deploy and verify the new version is served; manual check on iPhone Safari (banner text unchanged) and, when available, on an Android phone (install, icon, vibration)
