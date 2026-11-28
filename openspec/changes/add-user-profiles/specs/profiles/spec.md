## ADDED Requirements

### Requirement: Profiles
The system SHALL keep a list of profiles with a name and an accent color. On first start after this change the existing data SHALL become the first profile, named "Profile 1", without moving or changing it. The user SHALL be able to add a profile with a name; names are required and SHALL be unique regardless of case.

#### Scenario: Existing data becomes the first profile
- **GIVEN** the app has a plan and workouts from before profiles existed
- **WHEN** the app starts with this change
- **THEN** there is one profile "Profile 1" and it shows the same plan and workouts

#### Scenario: Add a profile
- **WHEN** the user adds a profile named "Alex"
- **THEN** the profile list contains "Profile 1" and "Alex", and "Alex" starts with an empty plan

#### Scenario: Duplicate name
- **GIVEN** a profile "Alex" exists
- **WHEN** the user adds a profile named "alex"
- **THEN** the profile is not added and an error says the name is taken

### Requirement: Separate data per profile
Each profile SHALL have its own plan, workouts and settings. Changes in one profile SHALL NOT affect another. Backup and restore SHALL act on the active profile only.

#### Scenario: Different plans
- **GIVEN** profiles "Profile 1" with a plan and "Alex" with another plan
- **WHEN** the user switches from "Profile 1" to "Alex"
- **THEN** the plan, history and weight unit of "Alex" are shown

#### Scenario: Restore into one profile
- **GIVEN** the active profile is "Alex"
- **WHEN** the user restores a backup
- **THEN** only the data of "Alex" is replaced

### Requirement: Switching profiles
With two or more profiles, the start screen SHALL show all profiles and SHALL switch to a profile with one tap. Switching SHALL be refused while a workout of the active profile is running. The active profile SHALL be remembered across restarts.

#### Scenario: Switch on the start screen
- **GIVEN** profiles "Profile 1" (active) and "Alex"
- **WHEN** the user taps "Alex" on the start screen
- **THEN** "Alex" is active and stays active after restarting the app

#### Scenario: Single profile
- **GIVEN** only one profile exists
- **WHEN** the user opens the start screen
- **THEN** no profile row is shown

#### Scenario: Switch during a workout
- **GIVEN** a running workout in the active profile
- **WHEN** the user tries to switch to another profile
- **THEN** the switch is refused with a message to finish the workout first

### Requirement: Profile theme
Each profile SHALL have an accent color from a fixed set, used for primary buttons and highlights while the profile is active. A new profile SHALL get the first color not used by another profile, or the first color if all are used. The user SHALL be able to change the color.

#### Scenario: Color follows the profile
- **GIVEN** "Profile 1" is orange and "Alex" is blue
- **WHEN** the user switches to "Alex"
- **THEN** primary buttons are blue

#### Scenario: New profile color
- **GIVEN** the only profile is orange
- **WHEN** the user adds a profile
- **THEN** the new profile gets the next color of the set, not orange

### Requirement: Rename and delete profiles
The user SHALL be able to rename a profile under the same name rules. The user SHALL be able to delete a profile that is not active, after a confirmation that says its plan and workouts are deleted permanently. The active profile SHALL NOT be deletable.

#### Scenario: Delete a profile
- **GIVEN** profiles "Profile 1" (active) and "Alex" with workouts
- **WHEN** the user deletes "Alex" and confirms
- **THEN** "Alex" and its data are gone and "Profile 1" is unchanged

#### Scenario: Active profile
- **WHEN** the user views the active profile in the list
- **THEN** it offers no delete action

### Requirement: Unreadable profile list
If the stored profile list cannot be read, the system SHALL start with the first profile's data and SHALL NOT delete any stored profile data.

#### Scenario: Damaged profile list
- **GIVEN** the stored profile list is damaged
- **WHEN** the app starts
- **THEN** the app shows the data of the first profile and the other profiles' data stays stored
