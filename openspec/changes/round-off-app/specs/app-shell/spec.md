## MODIFIED Requirements

### Requirement: App name visible
The start screen of the Workout tab, the Plan tab and the Settings tab SHALL show the app name with its logo at the top. During a session the session header takes this place.

#### Scenario: Name on the start screen
- **WHEN** the user opens the app without a running session
- **THEN** the app name and logo are shown at the top of the screen

## ADDED Requirements

### Requirement: Text follows the iPhone text size
On iPhone, text SHALL grow and shrink with the text size chosen in the system settings, up to the largest standard size. At that size no text or control SHALL be cut off or overlap on a 375-point-wide screen.

#### Scenario: Largest standard size
- **GIVEN** the iPhone text size is set to the largest standard size
- **WHEN** the user opens a running workout with a rest countdown
- **THEN** the text is larger and reps, weight, check and all rest controls are fully visible

#### Scenario: Larger accessibility sizes
- **GIVEN** the iPhone uses an accessibility text size above the largest standard size
- **WHEN** the user opens the app
- **THEN** the text is shown at the largest standard size

### Requirement: Set rows are easy to hit and to see
Every control in a set row SHALL have a tap area of at least 44 by 44 points, and the outline of an open check SHALL have a contrast of at least 3:1 against its background.

#### Scenario: Set row on a small iPhone
- **WHEN** a running workout is shown on a 375-point-wide screen
- **THEN** reps, weight, unit and check each have a tap area of at least 44 by 44 points without overlapping

### Requirement: Controls have names for screen readers
Every control SHALL have a spoken name that says what it does or holds, and a control's state SHALL be announced.

#### Scenario: Check of a set
- **WHEN** a screen reader reaches the check of the open set 2 of "Bench press"
- **THEN** it announces that this completes set 2 and that it is not completed

#### Scenario: Training day choice
- **WHEN** a screen reader reaches the training day selection
- **THEN** it announces "Training day" and the selected day
