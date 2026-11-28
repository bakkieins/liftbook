# data-safety Specification

## Purpose

Makes sure no logged workout or plan is lost: data is stored on the device immediately, risks are made visible, and the user can keep a backup copy outside the app and restore from it.

## Requirements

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
The system SHALL request persistent storage on start and again when a workout starts. It SHALL show a visible warning banner only when it is not running as an installed home-screen app. When installed but persistent storage was not granted, it SHALL show no banner and instead state on the data screen that data is saved on the device and backups protect against device storage running out.

#### Scenario: Opened in a browser tab
- **WHEN** the app is opened in a regular browser tab instead of from the home screen
- **THEN** a warning explains that data may be deleted and how to add the app to the home screen

#### Scenario: Installed but persistence denied
- **GIVEN** the app runs from the home screen and the browser did not grant persistent storage
- **WHEN** the app starts
- **THEN** no warning banner is shown
- **AND** the data screen states that data is saved on this device and recommends backups

### Requirement: Backup export
The system SHALL let the user save a backup file containing the complete plan and all sessions, through the device's share sheet when available and as a file download otherwise. Finishing a workout SHALL immediately offer this backup; the summary SHALL keep offering it. The system SHALL show the date of the last backup.

#### Scenario: Backup when finishing a workout
- **GIVEN** a running session with completed sets
- **WHEN** the user taps finish workout
- **THEN** the session ends and a backup file named with the current date is offered for saving right away
- **AND** after saving, the last backup date shows today

#### Scenario: Backup offer dismissed
- **GIVEN** the user finished a workout and dismissed the backup offer
- **WHEN** the summary is shown
- **THEN** it still offers save backup and the last backup date is unchanged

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

### Requirement: Older data formats are upgraded
Data stored on the device and backup files written by an earlier version of the app SHALL be upgraded to the current format when the app starts or the backup is restored, without losing plan or session data.

#### Scenario: Stored data from an earlier version
- **GIVEN** the device holds a plan and sessions stored by an earlier version, where "Bench press" has a single target of 8 reps
- **WHEN** the new version of the app starts
- **THEN** the plan and all sessions are shown unchanged and "Bench press" has the single target of 8 reps

#### Scenario: Backup from an earlier version
- **WHEN** the user restores a backup file written by an earlier version and confirms
- **THEN** all data is replaced by the backup's plan and sessions in the current format
