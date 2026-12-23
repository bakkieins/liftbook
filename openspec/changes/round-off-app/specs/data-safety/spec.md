## ADDED Requirements

### Requirement: Unreadable data is never overwritten
When stored data cannot be read, the system SHALL keep an untouched copy of it before it saves anything new. If no copy can be made, the system SHALL NOT save over the original, SHALL show a persistent error, and SHALL offer the unreadable data as a file.

#### Scenario: Copy possible
- **GIVEN** the stored workout data is damaged and there is free storage
- **WHEN** the app starts and the user adds a training day
- **THEN** the new plan is saved and the damaged data is still stored as a copy

#### Scenario: Storage full
- **GIVEN** the stored workout data is damaged and no copy can be stored
- **WHEN** the app starts and the user adds a training day
- **THEN** the damaged data is still stored unchanged
- **AND** an error says that changes are not being saved and offers the damaged data as a file

#### Scenario: Damaged profile list and storage full
- **GIVEN** the stored profile list is damaged and no copy can be stored
- **WHEN** the app starts
- **THEN** the damaged list is still stored unchanged and the first profile's data is shown
