# workout-session

## ADDED Requirements

### Requirement: Day preview on the start screen
When no session is running, the start screen SHALL list the exercises of the selected day in plan order, each with its target (starting sets and target reps) and the heaviest completed set of that exercise in the most recent finished workout that contains it.

#### Scenario: Preview with last values
- **GIVEN** "Push A" plans "Bench press" with 3 starting sets and 6 to 10 reps
- **AND** the last workout with "Bench press" logged 40 kg x 10 and 80 kg x 8
- **WHEN** "Push A" is selected on the start screen
- **THEN** "Bench press" shows "3 × 6–10 reps" and "last 8 × 80 kg"

#### Scenario: Never logged
- **GIVEN** "Dips" has never been logged
- **WHEN** its day is selected
- **THEN** "Dips" shows its target and no last value

#### Scenario: Selecting another day
- **WHEN** the user selects "Pull A" instead of the suggested day
- **THEN** the preview lists the exercises of "Pull A"

### Requirement: Week and last workout on the start screen
When no session is running and at least one workout has finished, the start screen SHALL show the number of workouts finished since Monday 00:00 local time with their total volume, and the most recent finished workout with its day, date, duration, completed sets and volume. Tapping that workout SHALL open it in the history.

#### Scenario: This week
- **GIVEN** it is Thursday and workouts finished on Monday (4000 kg), Wednesday (3500 kg) and the Sunday before (3000 kg)
- **WHEN** the user opens the start screen
- **THEN** it shows "2 workouts" and "7,500 kg" for this week

#### Scenario: Open the last workout
- **WHEN** the user taps the last workout on the start screen
- **THEN** the history opens with that workout

#### Scenario: First use
- **GIVEN** no finished workout
- **WHEN** the user opens the start screen
- **THEN** neither the week line nor a last workout is shown
