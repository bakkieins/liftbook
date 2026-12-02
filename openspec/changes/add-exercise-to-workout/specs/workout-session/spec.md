## ADDED Requirements

### Requirement: Add an exercise during a workout
During a running workout, the user SHALL be able to add an exercise at the end of the workout. The choice SHALL list the exercises of all training days in plan order, except those already in the workout and with each name only once, and SHALL accept a new name. A choice between "Today only" and "Also in plan" SHALL default to "Today only"; "Also in plan" SHALL also append the exercise to the workout's training day.

#### Scenario: Add a plan exercise for today
- **GIVEN** a running "Pull A" workout, and "Hammer curls" in the plan of "Pull B", last logged with 3 sets of 10 × 14 kg
- **WHEN** the user adds "Hammer curls", today only
- **THEN** the workout ends with "Hammer curls" with 3 open sets of 10 × 14 kg and its rest time, and the plan of "Pull A" is unchanged

#### Scenario: Add a new exercise also to the plan
- **WHEN** the user adds the new name "Hammer curls" to a running "Pull A" workout, also in plan
- **THEN** the workout ends with "Hammer curls", and "Pull A" in the plan ends with "Hammer curls"

### Requirement: Name of an added exercise
A new name that equals a plan exercise's name, ignoring case, SHALL be treated as that plan exercise. A name that is empty or already in the workout, ignoring case, SHALL be refused with an error and nothing added.

#### Scenario: Typed name matches a plan exercise
- **GIVEN** "Hammer curls" in the plan of another day
- **WHEN** the user types "hammer curls" as a new name and adds it
- **THEN** the workout gets the plan exercise "Hammer curls" with its rest time and prefilled sets

#### Scenario: Name already in the workout
- **GIVEN** a running workout with "Reverse flys"
- **WHEN** the user tries to add the new name "Reverse Flys"
- **THEN** nothing is added and the "name already taken" error is shown

#### Scenario: Empty name
- **WHEN** the user tries to add an empty new name
- **THEN** nothing is added and the name error is shown

### Requirement: Sets of an added exercise
An added plan exercise SHALL get its rest time and targets, and open sets with the weights and reps of its most recent logged workout, or else its starting sets with start weight and minimum target reps. An added new exercise SHALL get one open set with empty weight and the default rest time.

#### Scenario: Never logged plan exercise
- **GIVEN** "Hammer curls" in the plan with 3 starting sets, start weight 12 kg and target reps 10–12, never logged
- **WHEN** the user adds it to a running workout
- **THEN** it has 3 open sets of 10 × 12 kg

#### Scenario: New exercise
- **WHEN** the user adds the new name "Cable curls"
- **THEN** it has one open set with empty weight and the default rest time

### Requirement: Remove an exercise from a running workout
The user SHALL be able to remove an exercise with all its sets from a running workout. The plan SHALL stay unchanged. If the exercise has completed sets, the app SHALL ask for confirmation first; without completed sets it SHALL remove the exercise at once. A removed exercise SHALL no longer count toward the workout's volume, its summary or its progress chart.

#### Scenario: Remove an exercise without completed sets
- **WHEN** the user removes "Kabel-Crunch", which has 3 open sets, from the running workout
- **THEN** the exercise disappears from the workout without a question, and the training day in the plan still lists "Kabel-Crunch"

#### Scenario: Remove an exercise with completed sets
- **WHEN** the user removes "Reverse Flys", which has 2 completed sets
- **THEN** the app asks for confirmation and names the 2 completed sets; on confirm the exercise and its sets are gone, on cancel nothing changes

#### Scenario: Remove the last exercise
- **WHEN** the user removes the only exercise left in the running workout
- **THEN** the workout keeps running with no exercises, and "+ Exercise" is still available
