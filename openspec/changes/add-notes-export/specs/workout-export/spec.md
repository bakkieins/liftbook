## ADDED Requirements

### Requirement: Notes-ready summary
The system SHALL turn a finished workout into plain text: a first line with the day name and date, a second line with start and end time, duration, completed sets and volume, then a blank line and, per exercise with completed sets in workout order, its name and a line with the completed sets as "reps × weight unit" separated by commas. Weights SHALL use the chosen weight unit.

#### Scenario: Summary text
- **GIVEN** a finished workout "Push A" with bench press sets 10 × 40 kg and 8 × 60 kg
- **WHEN** the summary text is created
- **THEN** the first line names "Push A" and the date, and the bench press line reads "10 × 40 kg, 8 × 60 kg"

#### Scenario: Pounds
- **GIVEN** the weight unit is pounds and a set of 8 × 60 kg
- **WHEN** the summary text is created
- **THEN** the set reads "8 × 132.28 lb"

### Requirement: Incomplete data in the summary
Open sets SHALL be left out. A set without weight SHALL show its reps only. Exercises without any completed set SHALL be listed together on one "Skipped" line at the end.

#### Scenario: Bodyweight and skipped
- **GIVEN** a workout with dips 12 and 10 reps without weight, and a fly exercise with no completed set
- **WHEN** the summary text is created
- **THEN** the dips line reads "12, 10" and the last line reads "Skipped: Fly"

### Requirement: Share or copy the summary
The summary screen and every finished workout in the history SHALL offer to share the summary. Sharing SHALL open the system share sheet with the text. When the share sheet is not available or fails, the system SHALL copy the text to the clipboard and confirm it. Cancelling the share sheet SHALL do nothing.

#### Scenario: Share to Notes
- **WHEN** the user taps "Share summary" on a device with a share sheet
- **THEN** the share sheet opens with the summary text

#### Scenario: No share sheet
- **GIVEN** the browser offers no share sheet
- **WHEN** the user taps "Share summary"
- **THEN** the text is copied to the clipboard and the app shows "Summary copied"

#### Scenario: Share cancelled
- **WHEN** the user closes the share sheet without choosing a target
- **THEN** nothing is copied and no message is shown
