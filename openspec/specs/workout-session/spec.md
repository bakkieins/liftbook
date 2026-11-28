# workout-session Specification

## Purpose

Lets the user perform and log one workout: pick the training day, see last session's values, log every set as its own row, adapt the order to the gym situation, and get the total time and volume at the end.

## Requirements

### Requirement: Suggested training day
When no session is running, the system SHALL suggest the day that follows, in rotation order, the day of the most recently ended session. With no ended session it SHALL suggest the first day. Discarded sessions SHALL NOT count.

#### Scenario: Next day in rotation
- **GIVEN** the rotation "Push A", "Pull A", "Legs A", "Push B", "Pull B", "Legs B"
- **AND** the last ended session was "Legs A"
- **WHEN** the user opens the app
- **THEN** "Push B" is suggested

#### Scenario: Wrap around
- **GIVEN** the last ended session was "Legs B", the last day in the rotation
- **WHEN** the user opens the app
- **THEN** "Push A" is suggested

#### Scenario: First use
- **GIVEN** no session has ever ended
- **WHEN** the user opens the app
- **THEN** the first day of the rotation is suggested

#### Scenario: Deleted day
- **GIVEN** the day of the last ended session no longer exists in the plan
- **WHEN** the user opens the app
- **THEN** the first day of the rotation is suggested

### Requirement: Choose a different day
The user SHALL be able to start any training day instead of the suggested one. While no set is completed, the user SHALL be able to switch the day of a running session freely; after a set is completed, switching SHALL require confirming that the logged sets are discarded.

#### Scenario: Switch before logging
- **GIVEN** a running "Push B" session without completed sets
- **WHEN** the user switches to "Pull B"
- **THEN** the session is a "Pull B" session without confirmation

#### Scenario: Switch after logging needs confirmation
- **GIVEN** a running session with one completed set
- **WHEN** the user switches the day and does not confirm
- **THEN** the session and its completed set remain unchanged

### Requirement: Pre-filled sets from the last session
Starting a session SHALL create the day's exercises in plan order. For each exercise that appears in the most recent ended session of the same day, the system SHALL copy that session's sets (count, weight, reps) as not yet completed. Otherwise it SHALL create the exercise's starting number of sets with the lower bound of its target reps and its starting weight, or empty values.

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

### Requirement: Targets shown during a session
During a session each exercise SHALL show its starting number of sets and its target reps as they were in the plan when the session started.

#### Scenario: Target shown with values from last session
- **GIVEN** "Bench press" has 3 starting sets, the target reps 6 to 10 and was logged last session as 80 kg x 9
- **WHEN** the user starts its day
- **THEN** "Bench press" shows 80 x 9 and the target "3 × 6–10 reps"

### Requirement: One row per set
Each set SHALL be a row with reps, then weight in kilograms, and a completed toggle. Tapping a value field SHALL select its current value, so typing replaces it. Weight SHALL accept decimals, is displayed with a decimal point and may be empty (e.g. bodyweight); reps SHALL be a whole number of zero or more. Values stay editable, also after the session ended.

#### Scenario: Complete a set
- **WHEN** the user marks a set with 80 kg x 8 as completed
- **THEN** the set is stored as completed with its completion time

#### Scenario: Undo completion
- **GIVEN** a completed set
- **WHEN** the user unmarks it
- **THEN** the set is uncompleted and its completion time is removed

#### Scenario: Replace a value by typing
- **GIVEN** a set row showing 80 kg
- **WHEN** the user taps the weight field and types "82.5"
- **THEN** the weight is 82.5, not "8082.5"

#### Scenario: Decimal comma input
- **WHEN** the user enters "77,5" as weight
- **THEN** the weight is stored as 77.5 and displayed as "77.5"

#### Scenario: Invalid reps rejected
- **WHEN** the user enters negative or fractional reps
- **THEN** the system keeps the previous value and indicates the input is invalid

### Requirement: Add and remove sets
The user SHALL be able to add any number of sets to an exercise in the session and remove any set. A new set SHALL copy the weight and reps of the exercise's last row. Adding or removing sets SHALL NOT change the plan.

#### Scenario: Add a fourth set
- **GIVEN** an exercise with three sets, the last being 80 kg x 8
- **WHEN** the user adds a set
- **THEN** the exercise has four sets and the new one is 80 kg x 8, uncompleted

#### Scenario: Add a set to an empty exercise
- **GIVEN** an exercise whose sets were all removed
- **WHEN** the user adds a set
- **THEN** the exercise has one set with empty weight and reps

### Requirement: Reorder exercises for today
The user SHALL be able to reorder the exercises of the running session by drag and drop. The new order SHALL apply to this session only; the plan order stays unchanged and is used for the next session. Dragging SHALL start only after the user briefly holds the exercise's drag handle; a swipe that scrolls the page SHALL never reorder exercises.

#### Scenario: Machine taken
- **GIVEN** a session with "Bench press", "Incline dumbbell press", "Cable fly"
- **WHEN** the user drags "Cable fly" to the first position
- **THEN** the session shows "Cable fly", "Bench press", "Incline dumbbell press"
- **AND** the next session of that day starts in plan order

#### Scenario: Scrolling does not reorder
- **GIVEN** a running session
- **WHEN** the user swipes over an exercise's drag handle to scroll without holding it first
- **THEN** the page scrolls and the exercise order is unchanged

### Requirement: Current set
During a running session the system SHALL highlight the current set: the first uncompleted set of the first exercise, in today's order, that still has one. When the app is opened or returns to the foreground during a running session, the system SHALL scroll so that the current set's exercise sits just below the session header.

#### Scenario: Next set highlighted
- **GIVEN** "Bench press" with sets 1 and 2 completed and set 3 open, followed by "Cable fly" with all sets open
- **WHEN** the user looks at the session
- **THEN** set 3 of "Bench press" is highlighted and no other set is

#### Scenario: Highlight moves on
- **GIVEN** set 3 of "Bench press" is the current set and the last one of the exercise
- **WHEN** the user completes it
- **THEN** set 1 of "Cable fly" is highlighted

#### Scenario: Jump to the current exercise on opening
- **GIVEN** a running session whose current set belongs to the fourth exercise
- **WHEN** the user opens the app or returns to it
- **THEN** the fourth exercise is shown directly below the session header

#### Scenario: All sets completed
- **GIVEN** a running session in which every set is completed
- **WHEN** the user looks at the session
- **THEN** no set is highlighted

### Requirement: Total workout timer
The system SHALL show the elapsed time since the session started while it is running, computed from timestamps so that it stays correct after the app was in the background or closed. The session header with the training day, the timer and the start time SHALL stay visible at the top of the screen while scrolling, below the system status bar.

#### Scenario: Correct after background
- **GIVEN** a session started at 18:00
- **WHEN** the user returns to the app at 18:41 after it was in the background
- **THEN** the timer shows 41 minutes

#### Scenario: Header stays visible
- **GIVEN** a running session started at 18:02
- **WHEN** the user scrolls down to the last exercise
- **THEN** the training day, the timer and "18:02" stay visible at the top, not covered by the status bar

### Requirement: Finish a session
The user SHALL be able to finish a running session; the end time is the moment of finishing. A session without any completed set SHALL be discarded instead of stored.

#### Scenario: Finish
- **GIVEN** a running session with completed sets
- **WHEN** the user finishes it at 19:05
- **THEN** the session is stored as ended at 19:05 and appears as the last ended session

#### Scenario: Discard empty session
- **GIVEN** a running session without completed sets
- **WHEN** the user finishes it
- **THEN** no session is stored and the suggested day does not change

### Requirement: Auto-end a stale session
When 10 minutes pass without a newly completed set, the system SHALL end the session retroactively at the last completion time plus the average interval between consecutive completed sets. With only one completed set, the end time SHALL be that completion plus the exercise's rest time.

#### Scenario: Average interval
- **GIVEN** sets completed at 18:00:00, 18:04:00 and 18:07:00
- **WHEN** 10 minutes pass without another completed set
- **THEN** the session ends at 18:10:30

#### Scenario: Single set
- **GIVEN** one set completed at 18:00 for an exercise with 120 seconds rest
- **WHEN** 10 minutes pass without another completed set
- **THEN** the session ends at 18:02

#### Scenario: Evaluated on reopen
- **GIVEN** the app was closed during a session and is opened two hours after the last completed set
- **WHEN** the app starts
- **THEN** the session is shown as ended with the back-dated end time

### Requirement: Resume an auto-ended session
If the user completes another set in a session that was ended automatically, the session SHALL be running again without an end time. Sessions finished by the user SHALL NOT resume this way.

#### Scenario: Waiting for a machine
- **GIVEN** a session that was auto-ended after 10 minutes without a completed set
- **WHEN** the user completes the next set
- **THEN** the session is running and the total timer continues from the original start

### Requirement: Session summary
After a session ends, the system SHALL show its training day, date with start and end time, duration, number of completed sets and total volume. Volume is the sum of weight times reps over all completed sets; sets without weight count as zero.

#### Scenario: Summary values
- **GIVEN** completed sets 80 kg x 8, 80 kg x 8 and a bodyweight set x 12
- **WHEN** the session ends
- **THEN** the summary shows 3 sets and 1280 kg volume

#### Scenario: Date and time range
- **GIVEN** a session on Saturday, 28 November 2026 from 18:02 to 18:45
- **WHEN** the session ends
- **THEN** the summary shows "Sat, 28 Nov 2026 · 18:02–18:45"
