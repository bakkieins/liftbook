## ADDED Requirements

### Requirement: Dark launch
From the moment the app is opened until its screen is drawn, the system SHALL show the app's dark background and SHALL NOT show a white screen.

#### Scenario: Opening from the home screen
- **WHEN** the user opens the app from the home screen
- **THEN** the screen is dark from the first frame until the start screen appears

#### Scenario: Slow start
- **GIVEN** the device is slow to load the app's code
- **WHEN** the user opens the app
- **THEN** a dark, empty screen is shown while loading, never a white one

### Requirement: No reload of the open app for an update
When a new app version becomes available while the app is open and in the foreground, the system SHALL NOT reload the open app. It SHALL apply the new version when the app goes to the background with no session running, or on the next start.

#### Scenario: Update found right after opening
- **GIVEN** no session is running
- **WHEN** a new version becomes available a few seconds after the user opened the app
- **THEN** the app is not reloaded while the user looks at it

#### Scenario: Update applied in the background
- **GIVEN** a new version is available and no session is running
- **WHEN** the user switches to another app and comes back
- **THEN** the app shows the new version

#### Scenario: Update pending during a workout
- **GIVEN** a new version is available and a session is running
- **WHEN** the user switches to another app and back
- **THEN** the app is not reloaded and the session continues on the current version
