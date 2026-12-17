## ADDED Requirements

### Requirement: Exercise sheet
Tapping an exercise name on the workout screen SHALL open a sheet for that exercise. The sheet SHALL show the demonstration of its linked catalog entry when one is available, its primary and secondary muscles, and its alternatives. During a running workout it SHALL also offer to rename the exercise for today, to swap it and to remove it from the workout.

#### Scenario: Linked exercise with media
- **GIVEN** "Face Pulls am Kabel" is linked to the catalog entry "Face pull" and a demonstration for "Face pull" was imported
- **WHEN** the user taps "Face Pulls am Kabel" in a running workout
- **THEN** the sheet plays the demonstration in a loop and shows the muscles and alternatives

#### Scenario: No media imported
- **GIVEN** an exercise linked to a catalog entry without imported media
- **WHEN** the user opens its sheet
- **THEN** the sheet shows muscles, alternatives and an "Add animation" button, and no empty media area

#### Scenario: Not linked
- **GIVEN** an exercise with no catalog link
- **WHEN** the user opens its sheet
- **THEN** the sheet offers "Choose exercise type" and shows no muscles or alternatives

### Requirement: Alternatives
The alternatives of a linked exercise SHALL be up to 5 catalog entries with the same primary muscle, excluding the entry itself and exercises already in the workout. Entries of the same movement type (compound or isolation) SHALL come first; within that, entries with different equipment SHALL come first. Names SHALL be shown in the profile language.

#### Scenario: Face pull alternatives
- **GIVEN** "Face Pulls am Kabel" is linked to "Face pull" (cable, rear delts)
- **WHEN** the sheet lists alternatives
- **THEN** at most 5 entries are listed, all with the primary muscle rear delts, none of them "Face pull", and among entries of the same movement type those without cable come first

#### Scenario: Isolation exercise
- **GIVEN** "Beinbeuger sitzend" is linked to "Seated leg curl" (machine, isolation)
- **WHEN** the sheet lists alternatives
- **THEN** the other leg curls come before compound exercises such as the Romanian deadlift

#### Scenario: Muscle with few entries
- **GIVEN** a linked exercise whose primary muscle has only one other catalog entry
- **WHEN** the sheet lists alternatives
- **THEN** exactly that one entry is listed

### Requirement: Pick an alternative
Picking an alternative SHALL rename the exercise to the alternative's name in the profile language and link it to the alternative's catalog entry. With "Today only" (the default), only the running workout changes. With "Also in plan", the planned exercise changes too. The exercise SHALL keep its identity, sets and history.

#### Scenario: Today only
- **GIVEN** a running workout with "Latzug" (60 kg logged last time) linked to "Lat pulldown"
- **WHEN** the user picks the alternative "Klimmzüge" with "Today only"
- **THEN** the workout shows "Klimmzüge" with its sets unchanged and the "Pull-up" demonstration, and the plan still shows "Latzug"

#### Scenario: Also in plan
- **WHEN** the user picks the alternative "Klimmzüge" with "Also in plan"
- **THEN** the plan exercise is named "Klimmzüge" and linked to "Pull-up", and its progress chart still contains the earlier "Latzug" workouts

### Requirement: Catalog link
Every planned and workout exercise SHALL have an optional link to a catalog entry. Existing and newly named exercises SHALL be linked automatically when their name matches a known German or English name of a catalog entry, ignoring case, spaces and text in brackets. The user SHALL be able to change or remove the link from the sheet by searching the catalog.

#### Scenario: Automatic link
- **WHEN** data with the planned exercise "Bankdrücken Langhantel" is loaded for the first time by this version
- **THEN** the exercise is linked to the catalog entry "Barbell bench press"

#### Scenario: Unknown name
- **WHEN** a planned exercise is named "Mein Spezialzug"
- **THEN** it has no catalog link and nothing else changes

#### Scenario: Change the link
- **GIVEN** "Bayesian Curls am Kabel" is linked to "Cable curl"
- **WHEN** the user chooses "Bayesian cable curl" via "Choose exercise type" with "Also in plan"
- **THEN** the planned exercise and the running workout show the new demonstration and alternatives, and the name stays "Bayesian Curls am Kabel"

### Requirement: Add media from the sheet
The sheet of a linked exercise SHALL let the user add the demonstration of its catalog entry from one animated image or video file, or replace it after confirmation.

#### Scenario: Add from the sheet
- **GIVEN** "Face Pulls am Kabel" is linked to "Face pull" and no demonstration for "Face pull" was imported
- **WHEN** the user taps "Add animation" in its sheet and picks the file "giphy-3.gif"
- **THEN** the sheet plays that file, and every sheet linked to "Face pull" in any profile shows it too

#### Scenario: Not a media file
- **WHEN** the user selects a file that is not an animated image or video
- **THEN** the file is rejected with a message and nothing is stored

### Requirement: Import several media files
The data screen SHALL let the user import several media files at once and assign each to a catalog entry. The system SHALL suggest an entry from the file name and the user SHALL be able to change it. The data screen SHALL show the number of imported files and offer to remove all of them.

#### Scenario: Import with suggestion
- **WHEN** the user imports a file whose name contains "Cable Bayesian Curl"
- **THEN** the file is suggested for "Bayesian cable curl" and, once confirmed, shows in every sheet linked to that entry

### Requirement: Media stays on the device
Imported media SHALL be stored only on this device, SHALL be shared by all profiles, and SHALL NOT be part of backups.

#### Scenario: Backup without media
- **GIVEN** imported media and a plan linked to catalog entries
- **WHEN** the user saves a backup and restores it on a new installation
- **THEN** the catalog links are restored and the sheets show no media until the files are imported again

#### Scenario: Storage full
- **WHEN** the device refuses to store an imported file
- **THEN** the import reports that storage is full, keeps the media stored before, and leaves all workout data unchanged
