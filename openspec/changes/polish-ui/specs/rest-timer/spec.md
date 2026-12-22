## MODIFIED Requirements

### Requirement: Adjust and skip
While a countdown runs, the user SHALL be able to add 15 seconds, subtract 15 seconds (not below zero) and skip it with a control labelled "Skip" (German: "Weiter"). Adjustments apply to the running countdown only, not to the exercise's rest time.

#### Scenario: Extend
- **GIVEN** a countdown with 20 seconds left
- **WHEN** the user adds 15 seconds
- **THEN** 35 seconds are left

#### Scenario: Skip
- **WHEN** the user skips a running countdown
- **THEN** the countdown disappears and no signal is given

