## ADDED Requirements

### Requirement: Confirm removing a completed set
During a running workout and on the summary shown right after it, the system SHALL ask for confirmation before it removes a completed set. A set that is not completed SHALL be removed at once.

#### Scenario: Completed set, confirmed
- **GIVEN** a running workout with a completed set of 8 × 60 kg
- **WHEN** the user taps remove on that set and confirms
- **THEN** the set is removed

#### Scenario: Completed set, cancelled
- **GIVEN** a running workout with a completed set of 8 × 60 kg
- **WHEN** the user taps remove on that set and cancels
- **THEN** the set stays completed with 8 × 60 kg

#### Scenario: Open set
- **WHEN** the user taps remove on a set that is not completed
- **THEN** the set is removed without a question
