## ADDED Requirements

### Requirement: Catalog link
Every planned and workout exercise SHALL have an optional link to an entry of a bundled exercise catalog. Exercises SHALL be linked automatically when their name matches a known German or English name of a catalog entry, ignoring case, umlauts, punctuation and text in brackets. Renaming an exercise SHALL relink it when the new name matches and keep the old link otherwise. The link SHALL NOT change anything the user sees.

#### Scenario: Automatic link
- **WHEN** data with the planned exercise "Bankdrücken Langhantel" is loaded for the first time by this version
- **THEN** the exercise is linked to the catalog entry "Barbell bench press"

#### Scenario: Unknown name
- **WHEN** a planned exercise is named "Mein Spezialzug"
- **THEN** it has no catalog link and nothing else changes

#### Scenario: Rename relinks
- **GIVEN** a planned exercise "Face Pulls" linked to "Face pull"
- **WHEN** the user renames it to "Seitheben Kabel"
- **THEN** it is linked to "Cable lateral raise"
