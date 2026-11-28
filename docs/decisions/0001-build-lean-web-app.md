---
id: 0001
title: Build a lean web app instead of using Hevy or building native iOS
status: accepted
date: 2026-11-23
superseded_by:
---

# 0001: Build a lean web app instead of using Hevy or building native iOS

**Decision:** Build a small, tailored, local-first web app (iPhone Safari, home screen). Google Health is handled by a manual handoff in v1, not an integration.

## Context
- Must-haves: per-exercise rest, quick swap, Google Health strength record, Apple Notes export.
- User has an iPhone only (no Apple Watch); Fitbit Air data lives in Google Health (Fitbit app renamed 2026-05-19).
- Prior-art verdict was "extend": Hevy covers rest and swap but writes to Google only on Android and has no Notes export.
- User wants it tailored and lean, and possibly public later.

## Options considered
| Option | Pros | Cons |
|---|---|---|
| Use Hevy | free tier, mature, per-exercise rest, swap | not tailored; no Google write on iOS; no Notes export |
| Native iOS (SwiftUI + HealthKit) | HealthKit, lock-screen timers, possible Apple Health → Google Health sync | 99 USD/year developer program, slower to iterate |
| **Lean web app** | fast to build, free hosting, no install, shareable later | no HealthKit; timers unreliable when locked; no direct Notes API |

## Consequences
- No Apple Health record; the user starts strength training in the Google Health app manually.
- Rest-timer signal while the phone is locked is a known risk, tested in the first change.
- Native iOS stays on the "Later" list if web limits hurt.

## Sources
- Hevy features: https://www.hevyapp.com/features/workout-rest-timer/ , https://help.hevyapp.com/hc/en-us/articles/36957110114455
- Google Health app + Apple Health sync: https://blog.google/products-and-platforms/products/google-health/google-health-app/ , https://support.google.com/googlehealth/answer/17037331
- Google Health API (restricted scopes): https://developers.google.com/health/about
- Apple Developer Program: https://developer.apple.com/programs/
