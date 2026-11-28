## ADDED Requirements

### Requirement: Vibration at the end of rest
When a countdown reaches zero while the app is in the foreground and the device supports vibration from web apps, the system SHALL vibrate in addition to the sound. On devices without vibration support it SHALL give the other signals unchanged and SHALL NOT show an error.

#### Scenario: Rest over on Android
- **GIVEN** a running countdown on a phone that supports vibration
- **WHEN** the countdown reaches zero with the app in the foreground
- **THEN** the phone vibrates and the sound plays

#### Scenario: Rest over on iPhone
- **GIVEN** a running countdown on an iPhone, which offers no vibration to web apps
- **WHEN** the countdown reaches zero with the app in the foreground
- **THEN** the sound plays and the screen shows that rest is over, without an error
