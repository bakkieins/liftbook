## ADDED Requirements

### Requirement: Language per profile
Each profile SHALL have a display language, English or German, chosen in the settings. All UI text of the app SHALL appear in the active profile's language, and switching the language SHALL take effect immediately without losing data. Existing data without a language SHALL use English.

#### Scenario: Switch to German
- **GIVEN** the active profile uses English
- **WHEN** the user chooses German in the settings
- **THEN** the tabs read "Training", "Plan", "Verlauf" and "Daten" at once

#### Scenario: Language follows the profile
- **GIVEN** profile A uses German and profile B uses English
- **WHEN** the user switches from profile A to profile B
- **THEN** the app is shown in English

#### Scenario: Old data
- **GIVEN** data saved before languages existed
- **WHEN** the app loads it
- **THEN** the app is shown in English and no data is lost

#### Scenario: Invalid language in a backup
- **GIVEN** a backup whose language is neither English nor German
- **WHEN** the user tries to restore it
- **THEN** the backup is rejected and nothing is changed

### Requirement: Localized dates and numbers
Dates, times and numbers SHALL follow the profile's language. In German, decimals SHALL use a comma, thousands SHALL use a dot, and weekday and month names SHALL be German. Weight input SHALL accept both a comma and a dot as decimal separator in both languages.

#### Scenario: German weights
- **GIVEN** the profile uses German and a set of 62.5 kg
- **WHEN** the user views the set
- **THEN** the weight reads "62,5" and a workout volume of 2205 kg reads "2.205 kg"

### Requirement: Summary in the profile language
The Notes-ready workout summary SHALL use the profile's language for its labels, dates and numbers.

#### Scenario: German summary with a skipped exercise
- **GIVEN** the profile uses German and an exercise without completed sets
- **WHEN** the user shares the summary
- **THEN** the summary lists it after "Ausgelassen:" and weights use a decimal comma
