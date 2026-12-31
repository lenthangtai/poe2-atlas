# Forge: selected ordinary modifiers

This reference covers seven equipment families. The bilingual labels, filter UI and tests are original to this application. The table records selected numerical game facts only: item-level thresholds, range endpoints and prefix/suffix classification. It is not a complete affix pool or a probability calculator.

- Game mechanics and data: Path of Exile 2, Grinding Gear Games. This is an unofficial fan tool.
- Reference: [Path of Building Community, ModItem.lua at 4ca8cb2](https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/blob/4ca8cb203a5220c38c9be970bf7124c62391b790/src/Data/ModItem.lua). The complete upstream file, text, weights and artwork are not distributed by this change.
- [Upstream license and third-party notices at that revision](https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/blob/4ca8cb203a5220c38c9be970bf7124c62391b790/LICENSE.md). The MIT license for the upstream software does not purport to relicense Grinding Gear Games assets.
- To verify the source numbers against a separately obtained copy, run `python tools/build_forge_slot_reference.py /path/to/ModItem.lua`. The extractor checks the pinned file digest first. Append `forge.js` to regenerate the embedded table.
