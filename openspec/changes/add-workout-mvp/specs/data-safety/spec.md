# Spec Delta

## Purpose

Makes sure no logged workout or plan is lost: data is stored on the device immediately, risks are made visible, and the user can keep a backup copy outside the app and restore from it.

## ADDED Requirements

### Requirement: Immediate persistence
Every change to the plan or a session SHALL be stored on the device before the next user interaction is accepted. Closing, reloading or crashing the app SHALL NOT lose a stored change.

#### Scenario: Reload during workout
- **GIVEN** a running session with two completed sets
- **WHEN** the app is closed and opened again
- **THEN** the session is running with both completed sets and the same start time

#### Scenario: Storage write fails
- **WHEN** storing a change fails
- **THEN** the system shows a persistent error that data is not being saved and suggests creating a backup

### Requirement: Persistence warnings
The system SHALL request persistent storage from the browser. It SHALL show a visible warning when it is not running as an installed home-screen app or when persistent storage was not granted.

#### Scenario: Opened in a browser tab
- **WHEN** the app is opened in a regular browser tab instead of from the home screen
- **THEN** a warning explains that data may be deleted and how to add the app to the home screen

### Requirement: Backup export
The system SHALL let the user save a backup file containing the complete plan and all sessions, through the device's share sheet when available and as a file download otherwise. After a session ends, the summary SHALL offer this action. The system SHALL show the date of the last backup.

#### Scenario: Backup after a workout
- **GIVEN** a session just ended
- **WHEN** the user taps save backup on the summary
- **THEN** a backup file named with the current date is offered for saving
- **AND** the last backup date shows today

#### Scenario: Backup content
- **GIVEN** a plan with six days and ten ended sessions
- **WHEN** the user saves a backup and restores it on an empty installation
- **THEN** the plan and all ten sessions are identical to the original

### Requirement: Restore from backup
The system SHALL let the user restore a backup file, replacing all current data after explicit confirmation. Files that are not valid backups SHALL be rejected without changing any data.

#### Scenario: Restore confirmed
- **WHEN** the user selects a valid backup file and confirms
- **THEN** all current data is replaced by the backup's plan and sessions

#### Scenario: Invalid file
- **WHEN** the user selects a file that is not a valid backup
- **THEN** the system reports the file as invalid and all data stays unchanged

#### Scenario: Restore cancelled
- **WHEN** the user selects a valid backup file and does not confirm
- **THEN** all data stays unchanged
