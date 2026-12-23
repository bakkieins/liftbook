## MODIFIED Requirements

### Requirement: Pre-filled sets from the last session
Starting a session SHALL create the day's exercises in plan order. For each exercise that appears in the most recent ended session of the same day, the system SHALL copy that session's sets (weight, reps, and count unless it changed in the plan) as not yet completed. Otherwise it SHALL create the exercise's starting number of sets with the lower bound of its target reps and its starting weight, or empty values.

#### Scenario: Values from last session
- **GIVEN** the last "Push A" session logged "Bench press" as 80 kg x 8, 80 kg x 8, 77.5 kg x 7
- **WHEN** the user starts "Push A"
- **THEN** "Bench press" shows three uncompleted sets with 80 x 8, 80 x 8, 77.5 x 7

#### Scenario: No history
- **GIVEN** "Dips" has never been logged and has 4 starting sets and no target values
- **WHEN** the user starts its day
- **THEN** "Dips" shows four uncompleted sets with empty weight and reps

#### Scenario: No history with a rep range
- **GIVEN** "Overhead press" has never been logged and has 3 starting sets, the target reps 6 to 10 and a starting weight of 40 kg
- **WHEN** the user starts its day
- **THEN** "Overhead press" shows three uncompleted sets with 40 x 6 and the target "3 × 6–10 reps"

#### Scenario: Last session of another day is ignored
- **GIVEN** "Bench press" was logged in "Push B" more recently than in "Push A"
- **WHEN** the user starts "Push A"
- **THEN** "Bench press" is pre-filled from the last "Push A" session

## ADDED Requirements

### Requirement: Changed number of sets in the plan
If the plan's number of sets for an exercise changed since the day's last session, the next session SHALL use the plan's number: surplus rows are dropped from the end and missing rows repeat the last one. Without such a change the number of rows of the last session SHALL be kept.

#### Scenario: More sets planned
- **GIVEN** the last "Push A" session had 3 planned sets of "Bench press", logged as 80 kg x 8, 80 kg x 8, 77.5 kg x 7
- **AND** the user then changed "Bench press" to 4 sets in the plan
- **WHEN** the user starts "Push A"
- **THEN** "Bench press" shows four uncompleted sets with 80 x 8, 80 x 8, 77.5 x 7, 77.5 x 7

#### Scenario: Fewer sets planned
- **GIVEN** the last "Push A" session had 3 planned sets of "Bench press", logged as 80 kg x 8, 80 kg x 8, 77.5 kg x 7, and the plan was then changed to 2 sets
- **WHEN** the user starts "Push A"
- **THEN** "Bench press" shows two uncompleted sets with 80 x 8, 80 x 8

#### Scenario: Extra set without a plan change
- **GIVEN** "Bench press" is planned with 3 sets and the user logged 4 sets last session
- **WHEN** the user starts "Push A"
- **THEN** "Bench press" shows four uncompleted sets

### Requirement: Weight carried to following empty sets
When the user enters a weight in a set of a running workout, the system SHALL also enter it in every later set of that exercise that is not completed and has no weight. Sets that have a weight or are completed SHALL stay unchanged.

#### Scenario: First workout with an exercise
- **GIVEN** "Bench press" has three open sets without weight
- **WHEN** the user enters 60 kg in set 1
- **THEN** all three sets show 60 kg

#### Scenario: Existing weights stay
- **GIVEN** "Bench press" has open sets with 80 kg, 80 kg and 77.5 kg
- **WHEN** the user enters 82.5 kg in set 1
- **THEN** the sets show 82.5 kg, 80 kg and 77.5 kg

#### Scenario: Weight cleared
- **WHEN** the user clears the weight of set 1
- **THEN** no other set changes

### Requirement: Remove a set by swiping
Swiping a set row to the left SHALL reveal a delete action, and tapping it SHALL remove the set without a question. For at least 5 seconds the system SHALL offer undo in place of the row. Undo SHALL restore the set at its position with its values and completion time. Screen readers SHALL be offered the delete action without a swipe.

#### Scenario: Remove and undo
- **GIVEN** "Bench press" with three sets, set 2 completed with 80 kg x 8
- **WHEN** the user swipes set 2, taps delete and then undo
- **THEN** set 2 is back between sets 1 and 3, completed with 80 kg x 8 and its original completion time

#### Scenario: Swipe alone removes nothing
- **WHEN** the user swipes a set row and then taps elsewhere
- **THEN** the delete action is hidden and the set is unchanged

#### Scenario: Scrolling
- **WHEN** the user scrolls the page with a vertical swipe that starts on a set row
- **THEN** the page scrolls and no delete action appears

### Requirement: Done is the main action of the summary
The summary shown after finishing SHALL present closing it as its only highlighted action. It SHALL state whether this workout is backed up and offer the backup as a secondary action.

#### Scenario: Backup taken
- **GIVEN** the user finished a workout and saved the backup
- **WHEN** the summary is shown
- **THEN** it says that the backup is saved and "Done" is the highlighted action

#### Scenario: Backup dismissed
- **GIVEN** the user finished a workout and dismissed the backup offer
- **WHEN** the summary is shown
- **THEN** it says that this workout is not backed up yet and offers the backup

## REMOVED Requirements

### Requirement: Confirm removing a completed set
**Reason**: Undo after a deliberate swipe protects a completed set without an extra question, and the ✕ beside the check is gone.
**Migration**: None; no stored data is affected.
