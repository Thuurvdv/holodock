# HoloDock

HoloDock is a free HoloSuite module for Foundry VTT that provides a system-agnostic ship loadout, power, and equipment console for sci-fi and vehicle-focused campaigns.

## Features

- Create and manage multiple ship profiles.
- Mark one ship as the **active ship**. It is the ship the party is using, and it opens first for everyone.
- Give each ship a top-down miniature. [Galaxy Map](https://github.com/Thuurvdv/HoloSuite/tree/main/galaxy-map) shows the active ship's miniature at the party's location and flies it along routes.
- Optionally track fuel per ship. Galaxy Map trips burn the active ship's fuel, and a trip can't start without enough fuel for all of it.
- Assign a custom ship image, with a bundled default ship image included.
- Track GM-defined ship statistics such as speed, fuel, defense, cargo, crew, or anything else your system needs.
- Create categorized equipment slots with names, descriptions, and optional ship-image pins.
- Drag regular Foundry Items onto equipment slots and convert them into tracked ship equipment.
- Display installed item names, icons, types, descriptions, power state, durability, and activation controls.
- Manage ship power capacity, per-system power allocation, and online/offline state.
- Use **Overview** to inspect and activate equipment on the schematic, open system notices, and expand ship telemetry.
- Use **Engineering** to see how much power each system draws from the reactor, adjust it, and track integrity.
- Use **Loadout** to install Foundry Items, check slot requirements, and manage the equipment and hardpoints assigned to each slot.
- Turn on **Edit ship** and open **Configure ship** to set ship properties, manage profiles and statistics, and edit player permissions.
- Activate configured ship equipment from HoloDock and post activation results to chat.
- Let players request equipment installation through chat when GM approval is needed.
- Add a HoloDock ship equipment button to Item sheets for quick equipment setup.
- Optionally place equipment pins directly on the ship image and draw link lines back to the relevant equipment slots.
- Open HoloDock from the HoloSuite launcher.

## Permissions

Players can view visible ship profiles and equipment loadouts from HoloSuite.

Only GMs can:

- create, edit, or delete ship profiles;
- choose the active ship, change miniatures, and refuel;
- change ship images;
- add, edit, or delete ship statistics;
- add, edit, or delete equipment slots;
- configure ship equipment data on Items;
- approve player equipment install requests;
- place, move, or clear ship-image hardpoints;
- adjust reactor capacity, online state, allocations, and durability directly.

Per ship, GMs can also decide whether players may:

- see the ship profile;
- drag equipment into empty slots;
- activate ship systems.

## Compatibility

- Minimum Foundry VTT version: 12
- Verified Foundry VTT version: 14
- Maximum Foundry VTT version: 14
- Requires HoloSuite Core

## Installation

Install HoloDock from the Foundry VTT module installer with this manifest URL:

```text
https://github.com/Thuurvdv/holodock/releases/latest/download/module.json
```

## Release

Version 2.0.0 adds a redesigned window, an active ship, miniatures, fuel, and travel with Galaxy Map 3.1.0 or later. See the [changelog](CHANGELOG.md) for details.
