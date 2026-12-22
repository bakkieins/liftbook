## MODIFIED Requirements

### Requirement: Install guidance per platform
When the app runs in a browser tab, the install warning SHALL explain the installation steps of the user's platform: on iPhone the Share button and "Add to Home Screen"; on Android an Install button when the browser offers installation, otherwise the browser menu path and, if the menu has no such entry, another browser as a way out; elsewhere a generic hint to install from the browser menu.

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
- **THEN** the warning names the browser menu with "Install and create shortcut" or "Add to Home screen", and Firefox if neither entry exists, without an Install button

#### Scenario: Other platform
- **GIVEN** the app runs in a browser tab on a desktop computer
- **WHEN** the app starts
- **THEN** the warning gives a generic hint to install the app from the browser menu

#### Scenario: Install dialog dismissed
- **GIVEN** the Install button is shown
- **WHEN** the user dismisses the browser's install dialog
- **THEN** the warning stays visible
