## ADDED Requirements

### Requirement: Weight unit setting
The system SHALL offer a weight unit setting with the values kilograms and pounds. The default SHALL be kilograms. The setting SHALL be saved with the app data, included in backups and restored with them.

#### Scenario: Default unit
- **WHEN** the user opens the app for the first time
- **THEN** weights are shown in kilograms

#### Scenario: Switch to pounds
- **WHEN** the user selects pounds in the settings
- **THEN** all weights are shown in pounds from then on, also after restarting the app

#### Scenario: Backup from before the setting existed
- **GIVEN** a backup made before the unit setting existed
- **WHEN** the user restores it
- **THEN** the restore succeeds and weights are shown in kilograms

### Requirement: Weights shown in the chosen unit
Every weight and volume the system shows SHALL be converted to the chosen unit and labelled with it: set rows, plan start weights, the start screen preview, summaries, the history and the progress charts.

#### Scenario: Set row in pounds
- **GIVEN** the unit is pounds and a set was logged with 100 kg
- **WHEN** the user views the set
- **THEN** it shows 220.46 with the label "lb"

#### Scenario: Volume in pounds
- **GIVEN** the unit is pounds and a workout has a volume of 1,000 kg
- **WHEN** the user views its summary
- **THEN** the volume shows "2,205 lb"

### Requirement: Weights entered in the chosen unit
Weight inputs SHALL accept values in the chosen unit, with the same rules as before (empty, or a number of 0 or more with "." or ","), and SHALL store them in kilograms.

#### Scenario: Entering pounds
- **GIVEN** the unit is pounds
- **WHEN** the user enters 135 as the weight of a set
- **THEN** the set shows 135 lb and the stored weight is 61.23 kg (rounded for display)

#### Scenario: Invalid entry in pounds
- **GIVEN** the unit is pounds
- **WHEN** the user enters "abc" as a weight
- **THEN** the input is rejected with the weight error and the previous value stays

### Requirement: Switching the unit keeps data
Switching the unit SHALL NOT change any stored weight. A value entered in one unit SHALL show the same number again in that unit after switching away and back.

#### Scenario: Round trip
- **GIVEN** the unit is pounds and a set was entered as 135 lb
- **WHEN** the user switches to kilograms and back to pounds
- **THEN** the set shows 135 lb again

#### Scenario: Switch during a workout
- **GIVEN** a running workout with logged sets
- **WHEN** the user switches the unit
- **THEN** the running workout shows its sets in the new unit and no set changes its stored weight
