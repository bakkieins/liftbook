## ADDED Requirements

### Requirement: Swap targets
During a running workout, each exercise SHALL offer a swap action. It SHALL list the exercises of all training days in plan order, except those already in the workout and with each name only once, and SHALL accept a new exercise name. A choice between "Today only" and "Also in plan" SHALL default to "Today only".

#### Scenario: Targets exclude the workout's exercises
- **GIVEN** a running workout "Push A" with bench press and dips, and a plan where "Push B" has incline press and dips
- **WHEN** the user opens the swap for bench press
- **THEN** incline press is offered and bench press and dips are not

### Requirement: Swap for today
Choosing a target SHALL replace the exercise in the running workout: name, rest time and targets come from the target; open sets keep their number and take the target's weights and reps from its most recent logged workout, or its start weight and minimum target reps if it was never logged. A new name keeps the original rest time and targets, with empty weights. The plan SHALL stay unchanged.

#### Scenario: Swap to a plan exercise
- **GIVEN** bench press with 3 open sets in a running workout, and incline press last logged with 8 × 50 kg
- **WHEN** the user swaps bench press for incline press, today only
- **THEN** the workout shows incline press with 3 open sets of 8 × 50 kg and its rest time, and the plan still lists bench press

#### Scenario: Swap to a new exercise
- **WHEN** the user swaps bench press for the new name "Machine press"
- **THEN** the workout shows "Machine press" with the same number of open sets, empty weights and bench press's rest time

#### Scenario: Empty new name
- **WHEN** the user tries to swap to an empty new name
- **THEN** nothing changes and the name error is shown

### Requirement: Completed sets stay
When the exercise already has completed sets, those sets SHALL stay with the original exercise, and the replacement SHALL be inserted directly after it with the remaining open sets. If no set is open, the replacement SHALL get one set.

#### Scenario: Machine taken mid-exercise
- **GIVEN** bench press with 1 completed and 2 open sets
- **WHEN** the user swaps it for incline press
- **THEN** bench press keeps its completed set and incline press follows with 2 open sets

### Requirement: Swap in the plan too
With "Also in plan", the exercise SHALL also be replaced in the plan of the workout's training day at the same position, as a new plan exercise with the target's name, rest time, targets, starting sets and start weight. Past workouts SHALL keep the original exercise and its progress. If the exercise is not part of that day's plan, the swap SHALL be refused.

#### Scenario: Also in plan
- **GIVEN** a running "Push A" workout with bench press
- **WHEN** the user swaps bench press for "Machine press", also in plan
- **THEN** the plan of "Push A" lists "Machine press" where bench press was, and bench press's progress keeps its past workouts

#### Scenario: Exercise not in the day's plan
- **GIVEN** an exercise that was added to today's workout by an earlier swap
- **WHEN** the user swaps it, also in plan
- **THEN** the swap is refused with a message that the exercise is not in this day's plan
