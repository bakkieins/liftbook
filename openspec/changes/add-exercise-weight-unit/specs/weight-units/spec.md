## ADDED Requirements

### Requirement: Unit per exercise
Each exercise SHALL either follow the app's weight unit or have its own unit. Everything that shows weights of a single exercise SHALL use that exercise's unit; totals across exercises SHALL use the app's unit. Stored weights SHALL stay unchanged.

#### Scenario: Exercise in pounds, app in kilograms
- **GIVEN** the app unit is kilograms and the cable row uses pounds
- **WHEN** the user views a workout with cable row sets of 45.36 kg and bench press sets of 80 kg
- **THEN** cable row shows 100 lb, bench press shows 80 kg and the workout volume is shown in kg

### Requirement: Quick unit switch in a workout
In a running workout, the unit label of an exercise's set rows SHALL switch that exercise to the other unit with one tap, showing all its weights converted at once. The choice SHALL be remembered in the plan for that exercise. Switching to the app's unit SHALL make the exercise follow the app's unit again.

#### Scenario: Tap the unit
- **GIVEN** a running workout in kilograms with bench press sets of 80 kg
- **WHEN** the user taps "kg" in a bench press set row
- **THEN** all bench press sets show 176.37 lb and the other exercises stay in kg

#### Scenario: Remembered next time
- **GIVEN** bench press was switched to pounds during a workout
- **WHEN** the user starts the next workout with bench press
- **THEN** bench press shows pounds

#### Scenario: Back to the default
- **GIVEN** the app unit is kilograms and bench press uses pounds
- **WHEN** the user taps "lb" in a bench press set row
- **THEN** bench press shows kilograms and follows the app unit from then on

#### Scenario: Exercise not in the plan
- **GIVEN** an exercise added to today's workout by a swap with a new name
- **WHEN** the user taps its unit
- **THEN** its weights are converted for this workout and the plan is unchanged
