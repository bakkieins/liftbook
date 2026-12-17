## MODIFIED Requirements

### Requirement: Backup export
The system SHALL let the user save a backup file containing the complete plan and all sessions, through the device's share sheet when available and as a file download otherwise. Finishing a workout SHALL immediately offer this backup, unless shortcut export is on, in which case finishing SHALL hand the export to the shortcut instead. The summary SHALL keep offering the backup. The system SHALL show the date of the last backup.

#### Scenario: Backup when finishing a workout
- **GIVEN** a running session with completed sets and shortcut export is off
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

## ADDED Requirements

### Requirement: Shortcut export setting
On iOS, the data screen SHALL offer a per-profile "Export via Shortcut" setting, off by default, holding the shortcut name (prefilled "Liftbook Export", never empty). It SHALL show how to build the shortcut (create a note from its input, save the clipboard as a backup file to Downloads, clear the clipboard) and offer a test that runs the same hand-off as finishing. Other platforms SHALL NOT show it.

#### Scenario: Default
- **GIVEN** a new profile on an iPhone
- **WHEN** the user opens the data screen
- **THEN** "Export via Shortcut" is off and the shortcut name reads "Liftbook Export"

#### Scenario: Empty name
- **GIVEN** shortcut export is on
- **WHEN** the user clears the shortcut name
- **THEN** the previous name is kept and the field shows that a name is required

#### Scenario: Test the shortcut
- **GIVEN** shortcut export is on with the name "Liftbook Export"
- **WHEN** the user taps "Test shortcut"
- **THEN** the backup of the current data is put on the clipboard and the shortcut "Liftbook Export" is started with a short test text

#### Scenario: Not on iOS
- **GIVEN** the app runs on Android
- **WHEN** the user opens the data screen
- **THEN** no shortcut export setting is shown

### Requirement: Export via shortcut on finish
When shortcut export is on and the user finishes a workout with completed sets, the system SHALL, in the same tap, end the session, put the complete backup on the clipboard and start the named shortcut with the Notes-ready summary as input, without opening the backup share sheet. When the app leaves the screen for the shortcut within 3 seconds, the hand-off is successful and SHALL update the last backup date.

#### Scenario: Finish with shortcut export
- **GIVEN** shortcut export is on with the name "Liftbook Export" and a running "Push A" session with completed sets
- **WHEN** the user taps finish workout
- **THEN** the session ends, the clipboard holds a valid backup with this session, and the shortcut "Liftbook Export" is started with the summary text that starts with "Push A"
- **AND** the last backup date shows today and no share sheet opens

#### Scenario: Name with special characters
- **GIVEN** the shortcut name is "Liftbook & Notes"
- **WHEN** the hand-off starts the shortcut
- **THEN** the shortcut named exactly "Liftbook & Notes" is started

### Requirement: Failed shortcut hand-off
When the backup cannot be put on the clipboard, the system SHALL NOT start the shortcut. When the clipboard fails or the app does not leave the screen within 3 seconds, the summary SHALL say that the shortcut export failed and offer save backup, and the last backup date SHALL stay unchanged. The finished workout SHALL stay saved.

#### Scenario: Clipboard not writable
- **GIVEN** shortcut export is on and the clipboard cannot be written
- **WHEN** the user taps finish workout
- **THEN** the session ends and is saved, the shortcut is not started, and the summary says the shortcut export failed and offers save backup
- **AND** the last backup date is unchanged

#### Scenario: Shortcut does not open
- **GIVEN** shortcut export is on and the device does not switch to the shortcut
- **WHEN** the user taps finish workout and the app is still on screen 3 seconds later
- **THEN** the summary says the shortcut export failed and offers save backup
- **AND** the last backup date is unchanged
