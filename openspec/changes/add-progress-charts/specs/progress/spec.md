# progress

## ADDED Requirements

### Requirement: Heaviest set per workout
For a planned exercise the system SHALL show, for each finished workout in which it has completed sets with a weight, the highest weight among those sets, ordered by date. Sets without weight SHALL be ignored for this value.

#### Scenario: Warm-ups do not lower the value
- **GIVEN** a workout with "Bench press" sets 40 kg x 10, 80 kg x 8 and 77.5 kg x 7, all completed
- **WHEN** the user opens the progress of "Bench press"
- **THEN** that workout shows a heaviest set of 80 kg

#### Scenario: Open sets are ignored
- **GIVEN** a workout with "Bench press" 80 kg x 8 completed and 85 kg x 5 not completed
- **WHEN** the user opens the progress of "Bench press"
- **THEN** that workout shows a heaviest set of 80 kg

#### Scenario: Bodyweight exercise
- **GIVEN** "Dips" was only logged without weight
- **WHEN** the user opens the progress of "Dips"
- **THEN** the heaviest-set chart says that no weights were logged, and the volume and set list are still shown

### Requirement: Exercise volume per workout
For a planned exercise the system SHALL show its volume per finished workout over time: the sum of weight times reps over its completed sets, sets without weight counting as zero.

#### Scenario: Warm-ups count
- **GIVEN** a workout with "Bench press" 40 kg x 10 and 80 kg x 8, both completed
- **WHEN** the user opens the progress of "Bench press"
- **THEN** that workout shows a volume of 1040 kg

### Requirement: Exercise identity in progress
Progress SHALL follow the planned exercise, not its displayed name: renaming it in the plan or for one workout keeps its history together, and an exercise with the same name on another training day SHALL have its own progress.

#### Scenario: Renamed for one workout
- **GIVEN** "Bench press" was renamed to "Dumbbell bench press" for one workout
- **WHEN** the user opens the progress of "Bench press"
- **THEN** that workout is included

#### Scenario: Same name on two days
- **GIVEN** "Seated leg curl" is planned on "Legs A" and on "Legs B"
- **WHEN** the user opens the progress of the one on "Legs A"
- **THEN** only workouts of the "Legs A" exercise are shown

### Requirement: Set list per exercise
Below the charts, the system SHALL list the finished workouts that contain the exercise, newest first, each with its date and its completed sets as reps and weight.

#### Scenario: Set list
- **GIVEN** a workout on 26 Nov 2026 with "Bench press" 80 kg x 8, 80 kg x 8, 77.5 kg x 7
- **WHEN** the user opens the progress of "Bench press"
- **THEN** the list shows that date with "8 × 80, 8 × 80, 7 × 77.5"

### Requirement: Workout volume over time
The system SHALL show the total volume of each of the most recent 30 finished workouts over time, each identified by its training day with a legend.

#### Scenario: Volume per workout
- **GIVEN** finished workouts "Push A" with 4000 kg and "Pull A" with 3500 kg volume
- **WHEN** the user opens the history
- **THEN** the chart shows both workouts in date order with their volumes and training days

#### Scenario: No finished workout
- **GIVEN** no finished workout
- **WHEN** the user opens the history
- **THEN** no volume chart is shown

### Requirement: Opening progress
The history SHALL list the planned exercises grouped by training day, and tapping one SHALL open its progress. Tapping an exercise name in a past workout SHALL open that exercise's progress as well. Going back SHALL return to where the user came from.

#### Scenario: From a past workout
- **GIVEN** the user is viewing a past workout
- **WHEN** the user taps "Bench press"
- **THEN** the progress of "Bench press" opens, and back returns to that workout

### Requirement: Reading exact values
Touching or pointing at a chart SHALL show the date and exact value of the nearest workout; the same values SHALL be available without the chart in the set list.

#### Scenario: Touch a point
- **WHEN** the user touches the heaviest-set chart near the third workout
- **THEN** the date and heaviest set of the third workout are shown
