# rest-timer Specification

## Purpose

Tells the user when to start the next set, using the individual rest time of the current exercise, so rest periods are kept without watching the clock.

## Requirements

### Requirement: Rest starts after a completed set
Completing a set SHALL start a rest countdown with the rest time of that set's exercise, unless it is the last row of that exercise. Adding a set after a completed last row SHALL start the countdown measured from that completion if rest time remains. Completing another set while a countdown runs SHALL replace it.

#### Scenario: Different rest per exercise
- **GIVEN** "Bench press" has 180 seconds rest and "Incline dumbbell press" 90 seconds
- **WHEN** the user completes the first set of "Incline dumbbell press"
- **THEN** a 90-second countdown starts

#### Scenario: No rest after the last set
- **GIVEN** an exercise with three rows
- **WHEN** the user completes the third row
- **THEN** no countdown starts

#### Scenario: Set added after the last row
- **GIVEN** the last row of an exercise with 90 seconds rest was completed 20 seconds ago and no countdown runs
- **WHEN** the user adds a set to that exercise
- **THEN** a countdown runs with 70 seconds left, measured from that completion

#### Scenario: New set replaces running countdown
- **GIVEN** a countdown with 60 seconds left
- **WHEN** the user completes another set of an exercise with 90 seconds rest
- **THEN** the countdown restarts at 90 seconds

### Requirement: Adjust and skip
While a countdown runs, the user SHALL be able to add 15 seconds, subtract 15 seconds (not below zero) and skip it with a control labelled "Go". Adjustments apply to the running countdown only, not to the exercise's rest time.

#### Scenario: Extend
- **GIVEN** a countdown with 20 seconds left
- **WHEN** the user adds 15 seconds
- **THEN** 35 seconds are left

#### Scenario: Skip
- **WHEN** the user skips a running countdown
- **THEN** the countdown disappears and no signal is given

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
