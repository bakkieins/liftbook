# workout-history

## ADDED Requirements

### Requirement: Workout list
The system SHALL list all finished workouts, newest first, each with its date, training day, start and end time, duration, number of completed sets and volume. A running workout SHALL NOT appear in the list.

#### Scenario: Finished workouts listed
- **GIVEN** workouts "Push A" on 26 Nov 2026 and "Pull A" on 27 Nov 2026, both finished
- **WHEN** the user opens the history
- **THEN** "Pull A" is listed first, then "Push A", each with time range, duration, sets and volume

#### Scenario: No workouts yet
- **GIVEN** no finished workout
- **WHEN** the user opens the history
- **THEN** the system says that finished workouts will appear here

#### Scenario: Running workout not listed
- **GIVEN** a running workout and one finished workout
- **WHEN** the user opens the history
- **THEN** only the finished workout is listed

### Requirement: Edit sets of a past workout
The user SHALL be able to open a finished workout and change reps and weight of its sets, add sets, mark sets as completed or not completed, and remove sets, with the same input rules as during a workout. Summary values in the list SHALL reflect the changes.

#### Scenario: Correct a weight
- **GIVEN** a finished workout with "Bench press" 80 kg x 8
- **WHEN** the user changes the weight to 82.5
- **THEN** the set shows 82.5 kg and the workout's volume increases by 20 kg

#### Scenario: Invalid value rejected
- **WHEN** the user enters "-3" as reps of a past set
- **THEN** the previous value stays and the input is marked invalid

### Requirement: Explicit edit mode
A finished workout SHALL open read-only. After the user chooses "Edit", changes to its sets and times SHALL be stored only when the user saves; cancelling SHALL discard all of them. Leaving an edited workout without saving SHALL ask for confirmation first.

#### Scenario: Read-only by default
- **WHEN** the user opens a finished workout
- **THEN** its values are shown but cannot be changed until the user chooses "Edit"

#### Scenario: Save applies all changes
- **GIVEN** a workout in edit mode
- **WHEN** the user changes a weight and the end time and taps "Save"
- **THEN** both changes are stored and the workout is read-only again

#### Scenario: Cancel discards all changes
- **GIVEN** a workout in edit mode with a changed weight and an added set
- **WHEN** the user taps "Cancel"
- **THEN** the workout is unchanged

#### Scenario: Leaving with unsaved changes
- **GIVEN** a workout in edit mode with a changed weight
- **WHEN** the user taps back to the history
- **THEN** the system asks whether to discard the changes, and keeps editing if the user declines

### Requirement: Estimated time for sets completed afterwards
When the user completes a set of a past workout, the system SHALL estimate its completion time from the previous completion and the usual interval between sets of that exercise in this workout, falling back to the rest time plus 45 seconds. If the estimate lies after the workout's end time, the end time SHALL move to the estimate.

#### Scenario: Forgotten last set
- **GIVEN** a workout from 18:00 to 18:43:02 whose last exercise had sets completed at 18:37:00 and 18:40:00 and a third set not completed
- **WHEN** the user completes the third set afterwards
- **THEN** the set's completion time is 18:43:00 and the end time stays 18:43:02

#### Scenario: End time moves with the estimate
- **GIVEN** a workout ending at 18:40:30 whose last exercise had sets completed at 18:37:00 and 18:40:00
- **WHEN** the user adds and completes a set in that exercise
- **THEN** the set's completion time is 18:43:00 and the workout now ends at 18:43:00

#### Scenario: Single earlier set uses rest time
- **GIVEN** an exercise with 90 s rest and one set completed at 18:10:00 in a past workout
- **WHEN** the user completes a second set afterwards
- **THEN** its completion time is 18:12:15

#### Scenario: Exercise without any completed set
- **GIVEN** a past workout whose latest completed set was at 18:30:00 and an exercise with 60 s rest and no completed set
- **WHEN** the user completes a set of that exercise afterwards
- **THEN** its completion time is 18:31:45

### Requirement: Edit start and end time
The user SHALL be able to change the start and the end time of a finished workout on the workout's date. The end time SHALL be after the start time. The duration SHALL follow the new times.

#### Scenario: Correct the end time
- **GIVEN** a workout from 18:00 to 18:43
- **WHEN** the user sets the end time to 18:50
- **THEN** the workout lasts 50 minutes

#### Scenario: End before start rejected
- **GIVEN** a workout from 18:00 to 18:43
- **WHEN** the user sets the end time to 17:55
- **THEN** the times stay 18:00 to 18:43 and the input is marked invalid

### Requirement: Delete a workout
The user SHALL be able to delete a finished workout after explicit confirmation. A deleted workout SHALL no longer be listed or used to pre-fill the next session or to suggest the next training day.

#### Scenario: Delete confirmed
- **GIVEN** the last "Push A" workout logged "Bench press" at 80 kg and an older one at 75 kg
- **WHEN** the user deletes the last "Push A" workout and confirms
- **THEN** it disappears from the list and the next "Push A" session pre-fills 75 kg

#### Scenario: Delete cancelled
- **WHEN** the user taps delete and does not confirm
- **THEN** the workout stays unchanged
