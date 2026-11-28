## MODIFIED Requirements

### Requirement: Installable
The system SHALL be installable to the home screen of an iPhone (Safari) and of an Android phone (Chrome) and SHALL then open full-screen without browser controls, with its own name and icon. On Android the icon SHALL keep the whole logo visible when the launcher crops it to its shape.

#### Scenario: Add to home screen
- **WHEN** the user adds the app to the home screen from Safari and opens it from there
- **THEN** the app opens full-screen under the name "Liftbook"

#### Scenario: Install on Android
- **WHEN** the user installs the app from Chrome on Android and opens it from the home screen
- **THEN** the app opens full-screen under the name "Liftbook" and the launcher icon shows the whole logo

## ADDED Requirements

### Requirement: Install guidance per platform
When the app runs in a browser tab, the install warning SHALL explain the installation steps of the user's platform: on iPhone the Share button and "Add to Home Screen"; on Android an Install button when the browser offers installation, otherwise the browser menu path; elsewhere a generic hint to install from the browser menu.

#### Scenario: iPhone in Safari
- **GIVEN** the app runs in a Safari tab on an iPhone
- **WHEN** the app starts
- **THEN** the warning names the Share button and "Add to Home Screen"

#### Scenario: Android with install offer
- **GIVEN** the app runs in a Chrome tab on Android and the browser offers installation
- **WHEN** the user taps Install in the warning and confirms the browser dialog
- **THEN** the app is installed and the warning disappears

#### Scenario: Android without install offer
- **GIVEN** the app runs in a browser tab on Android and the browser does not offer installation
- **WHEN** the app starts
- **THEN** the warning names the browser menu and "Install app" or "Add to Home screen", without an Install button

#### Scenario: Other platform
- **GIVEN** the app runs in a browser tab on a desktop computer
- **WHEN** the app starts
- **THEN** the warning gives a generic hint to install the app from the browser menu

#### Scenario: Install dialog dismissed
- **GIVEN** the Install button is shown
- **WHEN** the user dismisses the browser's install dialog
- **THEN** the warning stays visible

### Requirement: Device-neutral wording
UI text outside the iPhone install guidance SHALL NOT name the iPhone or Safari.

#### Scenario: Data screen on Android
- **GIVEN** the app is installed on Android and persistent storage was not granted
- **WHEN** the user opens the data screen
- **THEN** the text says data is saved on this device, without naming the iPhone
