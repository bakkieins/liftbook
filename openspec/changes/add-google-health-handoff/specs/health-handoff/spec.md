## ADDED Requirements

### Requirement: Reminder setting
The system SHALL offer a "Google Health reminder" setting per profile, off by default, saved with the profile's data and included in backups.

#### Scenario: Default off
- **WHEN** the user starts a workout without having turned the reminder on
- **THEN** no Google Health reminder is shown

#### Scenario: Older data
- **GIVEN** data or a backup from before the setting existed
- **WHEN** it is loaded or restored
- **THEN** the reminder is off

### Requirement: Start reminder
When the reminder is on, a running workout SHALL show a reminder to start "Strength training" in the Google Health app. The reminder SHALL disappear when the user dismisses it or completes the first set, and SHALL NOT come back for that workout once a set is completed.

#### Scenario: Reminder at start
- **GIVEN** the reminder is on
- **WHEN** the user starts a workout
- **THEN** the workout screen shows the reminder to start strength training in Google Health

#### Scenario: First set completed
- **GIVEN** the reminder is shown
- **WHEN** the user completes the first set
- **THEN** the reminder disappears

### Requirement: Stop reminder
When the reminder is on, the summary after finishing a workout SHALL remind the user to stop the strength training in Google Health.

#### Scenario: Reminder at the end
- **GIVEN** the reminder is on
- **WHEN** the user finishes a workout
- **THEN** the summary reminds to stop strength training in Google Health
