# Proposal

## Why

A second person (Mark) starts Liftbook with an empty plan and should train the same push/pull/legs plan as the user without loading a backup file. Today the only ways to get a plan are typing every day and exercise or restoring a backup. A one-tap template also helps new profiles and a later public release (user request, 2026-12-17).

## What Changes

- **Template offer:** while the plan has no training days, the app offers "Use template: Push/Pull/Legs (6 days)" next to creating a training day. It appears on the empty workout screen and on the plan screen.
- **Template content:** the user's push/pull/legs plan of 2026-12-01:
  - 6 days, 34 exercises (one appears twice);
  - rest times, starting sets, rep targets;
  - no starting weights and no workouts.
- **Language:** the day and exercise names follow the profile language (German or English).
- **Initial language:** a fresh app or a new profile starts in the device's language instead of always in English, so Mark's German iPhone gets German names in one tap (user decision, 2026-12-17).
- **Applying it** creates a normal plan with new ids. Every exercise is linked to the exercise catalog by name, like any other exercise. After that the user edits it freely.
- **Empty plan only:** the offer disappears once the plan has a day. A plan with days is never replaced.
- The user agreed on 2026-12-17 that this plan ships publicly in the app and the repository. It holds no weights, workouts or personal details.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `training-plan`: adds the requirements "Template offer for an empty plan" and "Template content".
- `localization`: adds the requirement "Initial language follows the device". The capability is introduced by the unarchived change `add-profile-language`, which should be archived first.

## Impact

- **Domain:** template data (names per language, targets) and a pure function that builds the plan from it.
- **UI:** template button on the empty workout screen and the plan screen; strings EN/DE.
- **Startup:** a profile without saved data takes its language from the device.
- **Data format:** unchanged (format 9). Backups are unaffected.
- **Size:** a few KB of template data in the bundle.
- **Mark:** his installed app shows the button after the next update. The backup file `data/private/liftbook-plan-mark-2026-12-17.json` becomes unnecessary.

## Out of scope

- Several templates or a template picker. Only one template for now.
- Automatically prefilling new apps or profiles. The user chose a one-tap offer.
- Copying a plan from another profile.
- Applying the template to a plan that already has days, whether by merging or by replacing.
- Starting weights per person.

## Open questions

- None. The English names are a translation by Claude; the user can change any name in the plan after applying.
