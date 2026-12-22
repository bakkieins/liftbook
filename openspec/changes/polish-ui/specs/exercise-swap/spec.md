## MODIFIED Requirements

### Requirement: Swap targets
During a running workout, each exercise SHALL offer a swap action. It SHALL list the exercises of all training days, except those already in the workout and with each name only once, and SHALL accept a new exercise name. Exercises with the same main muscle as the exercise to swap SHALL come first in their own group; the others SHALL follow by training day in plan order. If the main muscle is unknown, all SHALL be listed by training day in plan order. A choice between "Today only" and "Also in plan" SHALL default to "Today only".

#### Scenario: Targets exclude the workout's exercises
- **GIVEN** a running workout "Push A" with bench press and dips, and a plan where "Push B" has incline press and dips
- **WHEN** the user opens the swap for bench press
- **THEN** incline press is offered and bench press and dips are not

#### Scenario: Same muscle first
- **GIVEN** a running workout with "Barbell bench press", and a plan where "Pull A" has "Face pull" and the later day "Push B" has "Dumbbell bench press"
- **WHEN** the user opens the swap for "Barbell bench press"
- **THEN** "Dumbbell bench press" is listed first under "Same muscle", "Face pull" follows under "Pull A", and no exercise is listed twice

#### Scenario: Unknown exercise
- **GIVEN** a running workout with "Mein Spezialzug", whose main muscle is unknown
- **WHEN** the user opens the swap for it
- **THEN** all targets are listed by training day in plan order, without a "Same muscle" group

## ADDED Requirements

### Requirement: Cancel always reachable
While the user picks an exercise to swap or add, the cancel control SHALL stay visible at any scroll position of the list.

#### Scenario: Long list
- **GIVEN** a list of exercises longer than the screen
- **WHEN** the list opens or is scrolled
- **THEN** cancel is visible and closes it without a change
