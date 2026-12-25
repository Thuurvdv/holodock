# Changelog

## 2.0.1 - 2026-12-25

- Place and move equipment hardpoints directly on the ship schematic. The manual coordinate dialog has been removed.
- Removed unused artwork and old release archives from the repository.

## 2.0.0 - 2026-12-25

### New

- HoloDock has a redesigned window with three views. **Overview** shows the ship schematic and telemetry, **Engineering** covers power and integrity, and **Loadout** manages equipment.
- Mark one ship as the **active ship**. It opens first for everyone.
- Give each ship a top-down miniature. With Galaxy Map 3.1.0 or later, the active ship's miniature marks the party's location and flies along routes.
- Track fuel per ship if you want to. Galaxy Map trips burn the active ship's fuel, and a trip can't start without enough for all of it.
- **Switch ship** opens a carousel of the ships you can see.
- **Edit ship** shows the setup controls when you need them and keeps them out of the way during play.
- Engineering shows how much of the reactor's output is in use, with each system's share listed by name.
- Loadout can be shown as artwork or as compact rows. Each user's choice is remembered.

Ships, equipment, and permissions from earlier versions carry over.

## 1.0.1 - 2026-08-01

- Fixed HoloDock activation chat cards on Foundry VTT v12 by resolving the ChatMessage document class through Foundry's configured document APIs before reporting chat as unavailable.

## 1.0.0 - 2026-07-08

- Initial HoloDock release for Foundry VTT v12, v13, and v14.
- HoloDock adds a system-agnostic HoloSuite console for managing ship profiles, loadouts, equipment slots, power allocation, damage state, and ship-image pins in sci-fi or vehicle-focused campaigns.
