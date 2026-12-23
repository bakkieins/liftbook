---
id: 0005
title: Native iPhone app with Capacitor and an iCloud copy, from January 2027
status: accepted
date: 2026-12-23
superseded_by:
---

# 0005: Native iPhone app with Capacitor and an iCloud copy, from January 2027

**Decision:** From January 2027, wrap the existing app with Capacitor as a native iPhone app, keep the data in a local file and copy it to the user's iCloud. The user buys the Apple Developer Program membership for this. The web app stays for Android.

## Context
- Data must survive deleting and reinstalling the app. iOS deletes a web app's storage together with its icon.
- Apple advises against relying on the Keychain for this and names Apple Account services such as CloudKit.
- iCloud needs the paid program; a free account runs apps on the own device for 7 days per build.
- Replaces the roadmap note of 2026-12-01 ("stay a web app for now").

## Options considered
| Option | Pros | Cons |
|---|---|---|
| **Capacitor** | keeps code, tests and the Android path; native parts only where needed | small Swift plugin for iCloud needed; must feel native (guideline 4.2) |
| SwiftUI rewrite | best native feel | second code base, nothing for Android |
| Stay a web app | no cost | data is lost with the icon, no lock-screen timer |

## Consequences
- One JSON document per profile stays; no SQLite (a workout is about 3 KB).
- `openspec/config.yaml` must be amended in the first native change: iCloud copy, native platform limits.
- Open risk: guideline 5.1.3 forbids storing "personal health information" in iCloud. Whether a plain workout log counts is unknown; a comparable app syncs workouts through iCloud. Apple Health data never goes to iCloud.
- 99 USD per membership year, counted from the purchase.

## Sources
- https://developer.apple.com/forums/thread/730924 (what survives deletion)
- https://developer.apple.com/help/account/reference/supported-capabilities-ios (iCloud: paid only)
- https://developer.apple.com/support/compare-memberships/ (7-day limit)
- https://developer.apple.com/app-store/review/guidelines/ (4.2, 5.1.3)
- https://capacitorjs.com/docs/guides/storage (web storage can be evicted)
- https://apps.apple.com/app/id6762740109 (comparable app with iCloud sync)
