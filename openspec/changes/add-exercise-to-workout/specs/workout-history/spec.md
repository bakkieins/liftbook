## ADDED Requirements

### Requirement: Add an exercise to a past workout
In edit mode, the user SHALL be able to add an exercise at the end of a finished workout. The choices, name rules and sets SHALL be the same as when adding during a workout, applied to that workout's exercises, without the plan option. The added exercise SHALL be stored only when the user saves. Completing its sets SHALL follow the estimated-time rule for sets completed afterwards.

#### Scenario: Log a forgotten exercise
- **GIVEN** a finished workout without "Hammer curls", and "Hammer curls" in the plan
- **WHEN** the user edits the workout, adds "Hammer curls", enters 2 sets of 10 × 14 kg, marks them completed and saves
- **THEN** the workout lists "Hammer curls" with 2 completed sets, its volume grows by 280 kg, and the "Hammer curls" progress chart shows that workout

#### Scenario: Cancel drops the added exercise
- **GIVEN** a finished workout in edit mode
- **WHEN** the user adds "Hammer curls" and taps "Cancel"
- **THEN** the workout is unchanged

#### Scenario: Name already in the workout
- **GIVEN** a finished workout with "Reverse flys", in edit mode
- **WHEN** the user tries to add the new name "reverse flys"
- **THEN** nothing is added and the "name already taken" error is shown
