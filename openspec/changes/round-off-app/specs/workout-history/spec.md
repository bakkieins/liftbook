## ADDED Requirements

### Requirement: Remove a set while editing a past workout
While editing a past workout, the user SHALL remove a set with the same swipe, delete and undo as in a running workout. The removal SHALL be part of the unsaved edit.

#### Scenario: Removed and discarded
- **GIVEN** a past workout in edit mode with three sets of "Bench press"
- **WHEN** the user removes set 3 and cancels the edit
- **THEN** the workout still has three sets of "Bench press"
