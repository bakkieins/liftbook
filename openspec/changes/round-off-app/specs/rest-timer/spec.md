## ADDED Requirements

### Requirement: Unchecking a set stops its rest
When the user unchecks a completed set, the system SHALL stop the rest countdown if that set started it. A countdown started by another set SHALL continue.

#### Scenario: Checked by mistake
- **GIVEN** the user completed set 1 and its 90-second countdown is running
- **WHEN** the user unchecks set 1
- **THEN** no countdown is running

#### Scenario: Adjusted countdown
- **GIVEN** the countdown started by set 1 was extended by 15 seconds
- **WHEN** the user unchecks set 1
- **THEN** no countdown is running

#### Scenario: Older set unchecked
- **GIVEN** sets 1 and 2 are completed and the countdown started by set 2 is running
- **WHEN** the user unchecks set 1
- **THEN** the countdown continues unchanged
