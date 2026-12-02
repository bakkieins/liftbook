## ADDED Requirements

### Requirement: Fits the screen width
The app SHALL never be wider than the screen, so the page cannot be dragged sideways. Long day or exercise names SHALL be shortened with "…" or wrap onto the next line, and they SHALL never push other controls off screen. The workout clock SHALL stay fully visible.

#### Scenario: Long day name in a running workout
- **WHEN** a workout runs on a day named "Pull B – Rudern und Rückenmitte" on a 390 pt wide screen
- **THEN** the day picker ends with "…" where needed, the clock is fully visible, and the page cannot be dragged sideways

#### Scenario: Another day has the longest name
- **WHEN** a workout runs on "Push A – Brust" while another day in the plan is named "Push B – Schultern und Trizeps"
- **THEN** the header still fits the screen and the clock is fully visible

#### Scenario: Long day name on the summary
- **WHEN** a finished workout of a day with a long name shows its summary
- **THEN** the day title fits next to the clock and the page cannot be dragged sideways

#### Scenario: Very long exercise name
- **WHEN** an exercise is named with more characters than fit on one line
- **THEN** the name wraps and the swap and reorder controls stay visible
