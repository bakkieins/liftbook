# Proposal

## Why

Gym feedback 17: several people should be able to use Liftbook on one phone, each with their own plan, workouts and look. The constitution requires that nothing blocks more users; today there is exactly one data document.

## What Changes

- Profiles: the existing data becomes the first profile ("Profile 1", renamable); more profiles can be added with a name.
- Each profile has its own plan, workouts and settings (weight unit); backup and restore act on the active profile.
- Each profile has an accent color (theme) from a fixed set, applied while it is active.
- With two or more profiles the start screen shows them as a row of buttons; one tap switches. Switching is blocked while a workout is running.
- The Data screen lists profiles: add, rename, change color, delete (non-active only, with confirmation; deletes that profile's data).

## Capabilities

### New Capabilities
- `profiles`: profile list, separate data per profile, switching, theme, management.

### Modified Capabilities
- None (data-safety behavior applies per profile unchanged).

## Impact

- Domain: `src/domain/profiles.ts` (pure, tested). Storage: profile list document plus one state document per profile; the first profile keeps the existing storage key, so no data is moved.
- UI: profile row on the start screen, Profiles card on the Data screen, theme via CSS variables, app tree remounts on switch.
- No new dependencies.

## Out of scope

- PINs or privacy between profiles (shared phone among people who trust each other).
- One backup file with all profiles; sync between devices.
- Light theme or full color schemes beyond the accent color.

## Open points

- [NEEDS CLARIFICATION] None. Assumptions: themes are accent colors only; the default profile is named "Profile 1"; the profile row is shown only with two or more profiles, so a single user sees no change.
