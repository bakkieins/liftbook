# app-shell Specification

## Purpose

Makes the app usable in the gym like a native app: installed on the home screen, working without network, with the screen kept awake and no disruptive updates mid-workout.

## Requirements

### Requirement: Installable
The system SHALL be installable to the iPhone home screen and SHALL then open full-screen without browser controls, with its own name and icon.

#### Scenario: Add to home screen
- **WHEN** the user adds the app to the home screen from Safari and opens it from there
- **THEN** the app opens full-screen under the name "Liftbook"

### Requirement: App name visible
The start screen of the Workout tab, the Plan tab and the Data tab SHALL show the app name with its logo at the top. During a session the session header takes this place.

#### Scenario: Name on the start screen
- **WHEN** the user opens the app without a running session
- **THEN** the app name and logo are shown at the top of the screen

### Requirement: Offline use
After the first successful load, the system SHALL start and work fully without a network connection.

#### Scenario: Gym without reception
- **GIVEN** the app was opened once with network
- **WHEN** the user opens it in airplane mode
- **THEN** the app starts and a workout can be logged

### Requirement: Screen stays awake during a workout
While a session is running and the app is visible, the system SHALL keep the screen from turning off automatically. When no session is running it SHALL release this.

#### Scenario: Long rest
- **GIVEN** a running session and the app in the foreground
- **WHEN** the user does not touch the phone for longer than the device's auto-lock time
- **THEN** the screen stays on

#### Scenario: Re-acquire after returning
- **GIVEN** a running session
- **WHEN** the user switches to another app and back
- **THEN** the screen is kept awake again

### Requirement: No reload during a workout
The system SHALL NOT reload or switch to a new app version while a session is running. A new version SHALL be applied only when no session is running.

#### Scenario: Update available mid-workout
- **GIVEN** a running session
- **WHEN** a new app version becomes available
- **THEN** the running session continues on the current version without reload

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
