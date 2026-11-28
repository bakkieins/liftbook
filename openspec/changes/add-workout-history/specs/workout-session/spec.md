# workout-session

## ADDED Requirements

### Requirement: Undo finish
Right after finishing, the summary SHALL offer to continue the workout while its last completed set is less than 10 minutes ago. Continuing SHALL make the workout running again with its original start time and sets, as if it had not been finished.

#### Scenario: Finished by mistake
- **GIVEN** a workout started at 18:00, last set completed at 18:41, finished at 18:42
- **WHEN** the user taps "Continue workout" at 18:43
- **THEN** the workout is running again, started at 18:00, with all its sets

#### Scenario: Too late to continue
- **GIVEN** a finished workout whose last set was completed 12 minutes ago
- **WHEN** the user looks at the summary
- **THEN** "Continue workout" is not offered

### Requirement: Rename an exercise for today
During a running workout the user SHALL be able to rename an exercise for this workout only. The plan SHALL keep the exercise's name, and the next session SHALL still pre-fill from this workout's sets.

#### Scenario: Machine taken
- **GIVEN** a running "Push A" with "Bench press"
- **WHEN** the user renames it to "Dumbbell bench press" for today
- **THEN** the workout shows "Dumbbell bench press" and the plan still shows "Bench press"

#### Scenario: Empty name rejected
- **WHEN** the user clears the name of an exercise in a running workout
- **THEN** the previous name stays and the input is marked invalid
