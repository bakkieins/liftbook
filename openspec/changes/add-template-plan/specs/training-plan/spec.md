## ADDED Requirements

### Requirement: Template offer for an empty plan
While the plan has no training days, the workout screen and the plan screen SHALL offer the push/pull/legs template in one tap, next to creating a training day. Once the plan has a day, the offer SHALL NOT be shown and the template SHALL NOT change the plan.

#### Scenario: Plan with days
- **GIVEN** a plan with the day "Push A"
- **WHEN** the user opens the workout screen or the plan screen
- **THEN** no template offer is shown, and an attempt to apply the template leaves the plan unchanged

### Requirement: Template content
Applying the template SHALL create its six days with their exercises, rest times, starting sets and rep targets, without starting weights and without workouts, named in the profile language. The result SHALL be an ordinary plan: freely editable, with its exercises linked to the exercise catalog by name, and with ids of its own.

#### Scenario: Empty app gets the template
- **GIVEN** a profile with the language German and a plan without days
- **WHEN** the user taps "Use template" on the workout screen
- **THEN** the plan lists six days from "Push A – Brust" to "Beine B – Beinbeuger und Gesäß" with 34 exercises, "Bankdrücken Langhantel" has 180 s rest, 3 starting sets and 6–8 reps, no exercise has a starting weight, and the workout screen offers to start the suggested day

#### Scenario: English profile
- **GIVEN** a profile with the language English and a plan without days
- **WHEN** the user applies the template
- **THEN** the days and exercises have English names, for example "Push A – Chest" and "Barbell bench press"

#### Scenario: Applied template is an ordinary plan
- **GIVEN** the template was applied
- **WHEN** the user renames "Hammer Curls" to "Hammer Curls am Kabel" and starts "Pull A – Latbreite"
- **THEN** the plan keeps the new name, the workout contains the day's six exercises, and "Face Pulls am Kabel" on "Pull B" is linked to the catalog entry "Face pull"

#### Scenario: Each use gets its own ids
- **WHEN** the template is applied in two profiles
- **THEN** no day or exercise id appears in both plans
