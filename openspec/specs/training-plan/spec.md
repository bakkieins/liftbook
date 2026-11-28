# training-plan Specification

## Purpose

Lets the user define the fixed training plan: which training days exist, in which order they rotate, and which exercises each day contains with their rest time and starting set count.

## Requirements

### Requirement: Training days in rotation order
The system SHALL let the user create, rename, delete and reorder training days. The order of the days defines the rotation used to suggest the next workout. A plan SHALL contain at least one day before a workout can be started.

#### Scenario: Six-day split
- **GIVEN** an empty plan
- **WHEN** the user creates the days "Push A", "Pull A", "Legs A", "Push B", "Pull B", "Legs B" in this order
- **THEN** the plan lists the six days in this order

#### Scenario: Reorder days
- **GIVEN** the days "Push A", "Pull A", "Legs A"
- **WHEN** the user moves "Legs A" to the first position
- **THEN** the rotation order is "Legs A", "Push A", "Pull A"

#### Scenario: Empty plan cannot start a workout
- **GIVEN** a plan without days
- **WHEN** the user opens the workout screen
- **THEN** the system asks the user to create a training day and offers no start action

### Requirement: Exercises per training day
The system SHALL let the user add, rename, delete and reorder exercises within a training day. An exercise has a free-text name. The exercise order is the planned order for that day.

#### Scenario: Add exercises in order
- **GIVEN** the day "Push A" without exercises
- **WHEN** the user adds "Bench press" and then "Incline dumbbell press"
- **THEN** "Push A" lists "Bench press" first and "Incline dumbbell press" second

#### Scenario: Empty name rejected
- **WHEN** the user tries to save an exercise with an empty or whitespace-only name
- **THEN** the system does not save it and indicates that a name is required

### Requirement: Deliberate reordering
Reordering days and exercises in the plan SHALL start only after the user briefly holds the item's drag handle; a swipe that scrolls the page SHALL never reorder the plan.

#### Scenario: Scrolling the plan does not reorder
- **GIVEN** the days "Push A", "Pull A", "Legs A"
- **WHEN** the user swipes over the drag handle of "Pull A" to scroll without holding it first
- **THEN** the page scrolls and the order stays "Push A", "Pull A", "Legs A"

### Requirement: Exercise rest time and starting sets
Each exercise SHALL have a rest time in seconds and a starting number of sets used when the exercise has no history. Defaults are 90 seconds and 3 sets. A starting weight is optional. Target reps are optional and SHALL be either a single number or a range from a lower to an upper bound, entered as "from" and "to".

#### Scenario: Individual rest times
- **WHEN** the user sets "Bench press" to 180 seconds rest and "Incline dumbbell press" to 90 seconds
- **THEN** each exercise keeps its own rest time

#### Scenario: Defaults for a new exercise
- **WHEN** the user adds an exercise without entering rest time or set count
- **THEN** the exercise has 90 seconds rest and 3 starting sets

#### Scenario: Invalid rest time rejected
- **WHEN** the user enters a rest time that is negative or not a whole number of seconds
- **THEN** the system keeps the previous value and indicates the input is invalid

#### Scenario: Rep range
- **WHEN** the user enters 6 as "from" and 10 as "to" for "Overhead press"
- **THEN** "Overhead press" has the target reps 6 to 10

#### Scenario: Single rep target
- **WHEN** the user enters 8 as "from" and leaves "to" empty
- **THEN** the exercise has the single target of 8 reps

#### Scenario: Upper bound below lower bound rejected
- **GIVEN** an exercise with the target reps 6 to 10
- **WHEN** the user enters 4 as "to"
- **THEN** the system keeps 6 to 10 and indicates the input is invalid

#### Scenario: Lower bound raised above upper bound
- **GIVEN** an exercise with the target reps 6 to 10
- **WHEN** the user enters 12 as "from"
- **THEN** the exercise has the single target of 12 reps

#### Scenario: Target reps cleared
- **GIVEN** an exercise with the target reps 6 to 10
- **WHEN** the user clears "from"
- **THEN** the exercise has no target reps

### Requirement: Stable exercise identity
Renaming an exercise SHALL keep its identity, so that its history and pre-filled values stay linked. Past sessions SHALL keep showing the name the exercise had at the time.

#### Scenario: Rename keeps history
- **GIVEN** "Bench press" was logged last session at 80 kg
- **WHEN** the user renames it to "Barbell bench press"
- **THEN** the next session pre-fills "Barbell bench press" with 80 kg
- **AND** the past session still shows "Bench press"

### Requirement: Plan edits do not alter a running session
Editing the plan while a session is running SHALL NOT change that running session. The edits apply to sessions started afterwards.

#### Scenario: Edit during workout
- **GIVEN** a running session for "Push A"
- **WHEN** the user deletes an exercise from "Push A" in the plan
- **THEN** the running session still contains that exercise and its logged sets
