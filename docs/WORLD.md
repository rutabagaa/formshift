# World map: islands, zones, and what the player influences

Short design notes, not code. Data lives in `content/islands/<id>.js` (island meta) and `content/zones/<id>.js` (one `FS.zone` per place); formats in docs/FORMATS.md (g). Everything below is a **skeleton**: names, links, danger, gates and one-line placeholder descriptions. Event content is Brandy's.

Range tiers: 0 at the start; 1 after the first core upgrade; 2 after the second; 3 maxed (placeholder flags `core_upgrade_1..3`). Special access (`hull_reinforced`, `sea_plane`) is separate.

## Tier 0

**Perryn** (home port). Zones: Port Town (southern docks + market street, the Fishery folded in), Underdocks, Beach, Cave (from the Beach; dangerous, dungeon-like). Landmarks: Old Cistern, Lamp Stair, Smugglers' Steps.
Influence: buy the otter a ship, or enlist him; cleanse the Underdocks gangs (the area stays mostly unchanged).

**St. Angus.** St. Angus Town (a place to stay, market, bounty board, apothecary) leads to Hollis Farm and the Pastures. Hollis Farm is safe, but its generic explore cards can turn into being accosted by guards (`accost` hook). Pastures are dangerous once the farm is angered (`hollis_angered`) and lead to the Meadows (dangerous while you carry any corruption), which lead to Bliss (the Temperance Flock's town: church and store). Landmark: Standing Stone.
Influence: be swayed into the Flock, or corrupt it; stop or aid the demons corrupting Hollis's cows; buy out Hollis Farm (not as a cow).

**Tsuzumi.** Courtyard (start; games for coin, rent a room), Gilded Halls (gated on Nuki task progress, `nuki_task_1`), Executive Suites (later flag, `nuki_task_2`), Swamp (dangerous, rare encounters, strong foes). Faction stubs: the kitsune house (Madame Ren, `ren`) and the ogres (Nokot, `nokot`). Nuki does not appear directly until his tasks are done (`nuki_direct`); contact before that is by courier (TBD). Landmarks: Fox Shrine Steps, Back Kitchen.
Influence: the kitsune / tanuki / ogre rivalry. The kitsune can take over with the player's help, and they are worse than Nuki.

**Scalefall.** Black Beach (landing needs a reinforced hull, `hull_reinforced`, or other transit; no charter), Ash Barrens (dangerous), Jagged Peaks (dangerous), Labyrinth (dungeon stub, hidden). Landmark: Cinder Cave. **Wreck of the Cavalier** is its own sail destination (needs a ship, no charter, no reinforcement).

## Tier 1

**Jungle (Tekoro).** Ixhela (capital: apothecary and shops) leads to the Sun Temple (a large interior) and the Lowlands (dangerous; a friendly NPC house stub), which lead by discovery to the Jungle Hills; from there Tokko Mas (the primates' treetop capital; also straight in by sea-plane) and the Crater (highly dangerous; camp stub). Landmark: Strangler Fig Hollow.
Influence: rule of the apes versus the cats.

**Desert** (`travel: "trek"`). Zahar (biggest town; where you land) and Port Keene (the Crown's port: by trek, sea-plane or a paid pilot). Crossings are treks (fixed hours, a small drain; later less choice). Hidden: Oasis, Pyramid (dungeon), Djinn Bazaar; hard to find (`desert_clue`), then returnable by trek.
Influence: Zahar sold out to the Crown or to demons; income and business play.

## Tier 2

**Kirr Vashah.** Needs two core upgrades and Scalefall's reinforcement; locked stub. Influence: the main quest.
**Glacea.** Research camp and prison. A huge Crown bounty (`EXILE.bounty`, placeholder) sends you to its prison instead of the stocks.
**Erdwyl.** You land at Keenport.

## Tier 3

**Pencreak.** Stub; needs maxed transport.

## Notes
- Islands other than Perryn start hidden (`found_*` lock flags); the dev launcher's unlock sets the lock, range, access and Nuki flags.
- Dropped in the zone move: the old Perryn Fishery (rough, no encounters) is part of Port Town; Hollis Farm / Pastures lost their old fixed ambush chances (now danger-driven); the Tsuzumi Lantern Path is the Swamp (lower rate, same foes); old "pier / veranda / springs" are the Courtyard; the Springs' curio stall moved to the Gilded Halls.
