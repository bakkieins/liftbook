## MODIFIED Requirements

### Requirement: Signal at the end of rest
When a countdown reaches zero while the app is in the foreground, the system SHALL give a visual signal and an audible signal. The audible signal SHALL play over audio from other apps without pausing or stopping it. When the device is set to silent, the audible signal is muted and the visual signal remains. The countdown SHALL be computed from timestamps, so it is correct after the app returns from the background.

#### Scenario: Rest over
- **GIVEN** a 90-second countdown and the app in the foreground
- **WHEN** 90 seconds have passed
- **THEN** the screen shows that rest is over and a sound plays

#### Scenario: Rest over with music playing
- **GIVEN** a running countdown, the phone not set to silent and music playing in another app
- **WHEN** the countdown reaches zero with the app in the foreground
- **THEN** the sound plays over the music and the music keeps playing

#### Scenario: Rest over on a silenced phone with music
- **GIVEN** a running countdown, the phone set to silent and music playing in another app
- **WHEN** the countdown reaches zero with the app in the foreground
- **THEN** the screen shows that rest is over, no sound plays, and music from another app keeps playing

#### Scenario: Returning after background
- **GIVEN** a 90-second countdown started 2 minutes ago while the app was in the background
- **WHEN** the user returns to the app
- **THEN** the screen shows that rest is over, with the overrun time, and no countdown is running
