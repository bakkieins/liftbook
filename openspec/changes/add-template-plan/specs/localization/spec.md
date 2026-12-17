## ADDED Requirements

### Requirement: Initial language follows the device
A profile without saved data SHALL start in the device's language: German when the device's preferred language is German, English otherwise. A profile with saved data SHALL keep its chosen language.

#### Scenario: Fresh app on a German iPhone
- **GIVEN** an iPhone set to German and a new installation
- **WHEN** the app opens for the first time
- **THEN** the app is shown in German, and applying the template gives German names

#### Scenario: Other device language
- **GIVEN** an iPhone set to French and a new installation
- **WHEN** the app opens for the first time
- **THEN** the app is shown in English

#### Scenario: Saved profile keeps its language
- **GIVEN** a profile with saved data in English on an iPhone set to German
- **WHEN** the app opens
- **THEN** the app is still shown in English
