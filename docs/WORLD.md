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

## Open ocean (the "sea" island)

The sea is zones, not a new system: island `sea` (`content/islands/sea.js`, flag `sea: true`) with one zone per waters tier (`content/zones/sea.js`): `inner_waters` (the dock zone), `outer_reaches` (lock `core_upgrade_1`, the boat upgrade placeholder flag; leads toward the desert and jungle) and `distant_tides` (lock `core_upgrade_2`). Each has a `danger` and an `encounters` table (existing foes), so waiting or exploring rolls them like any zone. You are always on your boat there: no shore, no charter, no walking in.

**One mapping place:** `WATERS` in `src/constants.js`: `{ inner: { zone, islands: [...] }, outer: {...}, distant: { zone, islands: "*" } }`. An island is tagged by being listed in a tier (`"*"` = every island not listed elsewhere). To extend: add an island id to a tier's list, or a new tier plus its zone. Today: inner = Perryn, Tsuzumi, Scalefall, Stangus; outer = jungle, desert; distant = the rest.

**Moving:** a harbour offers "Sail out to <zone>" (`sailOut`, `SEA_ENTER_H` hours, no voyage hand) to its own tier's zone; the zone links (`links: { outer_reaches: 3 }`) move between zones; from a zone you sail to islands of that tier (a normal voyage, `SEA_ZONE_H` hours). A voyage between two islands is the higher tier of its two ends (`state.voyage.waters`).

**Events:** `at: "sea"` events are dealt BOTH during a voyage (unchanged) and in the sea zones (live cards). Only `at: "sea"` events deal in the sea zones, and `route` events stay voyage-only. Cond `{ waters: "inner" | "outer" | "distant" | [..] }` is true only on that tier's water (a voyage of that tier, or that tier's zone); `area: "<zone id>"` pins an event to one zone. Writer's Rhess draft (`at: "sea"`, `once`, `cond: { waters: "inner" }`) deals in the inner waters and on inner voyages. Deferred: navigation, weather effects, boat damage, interrupts while sailing.

## Bounties

`FS.bounty(id, { target, reward, issuer, side?, title?, poster, accept?, here?, leads, confront?, outcomes?, cond? })` in `content/bounties/` (engine: `src/bounty.js`). They wrap the thief hunt: the same Confront list (`doHunt("bounty:<id>")`) and the same hunt win / loss flow, with no tracking of their own beyond `state.bounties[id] = { state, lead, losses }`.
- `target`: an npc (its body and `enemy`) or an enemy id. `issuer` / `side`: faction ids (`FACTIONS`; rep is `state.rep`). `leads`: an ordered list of `"island"` / `"island:zone"` or `{ at, cond, hint, found }`; reaching one (being there with the cond true) logs `found` and points you at the next (`hint`); the LAST lead is where the target is, and a Confront option shows there. `confront`: `"fight"` (default; a normal fight, a loss takes the normal loss / TF path and the contract stays) or `"talk"` (scene `bounty_talk`).
- Board: `svc_bounty_board` (`gen: "bounties"`) at the Perryn docks lists the Crown poster on you, the open contracts and your own. Reading one opens `bounty_offer` (take / drop). Up to `BOUNTY_MAX_ACTIVE` at once.
- Outcomes (`bountyComplete`): `turnin` (`reward` coin + issuer rep), `bribe` (a share of the reward, issuer rep down, side rep up), `release` (issuer rep down, side rep up). Defaults: `BOUNTY_OUTCOMES`; a contract's `outcomes: { bribe: { coin, issuerRep, sideRep, text, fx } }` overrides, `false` removes one.
- Fx: `{ k: "bountyAccept", id? }`, `{ k: "bountyComplete", outcome, id? }`, `{ k: "bountyAbandon", id? }`, `{ k: "bountyCur", id }` (the contract the next scene is about), `{ k: "bountyFight" }`. Cond: `{ bounty: { id?, state } }` (state `open` | `active` | `done` | `turnin` | `bribe` | `release`; no id = the current contract), `{ bountyOutcome: "bribe" }`. Prose: `[btitle] [btarget] [breward] [bissuer] [bposter] [blead]`. Flags: `bounty_<id>_accepted`, `_done`, `_turnin` / `_bribe` / `_release`.
- Placeholders: `bounty_rat_mugger` (enemy, Perryn docks), `bounty_pig_pirate` (enemy, Tsuzumi then the inner waters), `bounty_convict_gnoll` (Mudge, talk).
- **Random contracts.** `FS.bountyPool(id, { targets, rewards: { min, max }, issuers, leadZones, poster, hint, found, accept?, here?, title?, leads: { min, max }, open, refresh, confront?, outcomes?, side? })` in `content/bounties/`. The board (`bountyBoardIds`) rolls `open` (default `BOUNTY_POOL_OPEN` = 2) contracts per pool every `refresh` days (default `BOUNTY_POOL_DAYS` = 5). Accepting one freezes the rolled def on `state.bounties[id].def`; unaccepted slots are replaced on the next refresh. Same leads, confront, outcomes and tags as a hand-made contract (`[btitle]` `[btarget]` and the rest).
  - `targets`: enemy / npc ids, or `{ id | enemy | npc | species, names: [...] }` (a name is picked and frozen as the poster's `{name}` / `targetName`; `species` picks an enemy of that species if `enemy` is omitted).
  - `leadZones`: `"island"`, `"island:zone"`, `{ tier: "inner" | "outer" | "distant", kind? }` (any currently reachable zone of that waters tier, plus that tier's sea zone) or `{ island, kind? }`. The generator picks `leads.min` to `leads.max` distinct places; the last is where the target is. Reward is rolled in `{ min, max }` and scaled by that zone's danger (`BOUNTY_DANGER_REWARD`).
  - Pool strings may be a string or a list (one is picked). Tokens `{name}` `{title}` `{reward}` `{issuer}` `{place}` are filled at roll and then frozen. Placeholder pool: `crown_notices`.
- **Bounty hunters.** Event `bounty_hunter` (`content/events/common/`): `r: "common"`, cond `{ wanted: "crown", remote: true }` (ashore in a non-urban zone: zone `urban` field, else kind not town / interior / prison; `src/bounty.js` `hereRemote`), boosted at 300 / 800 bounty, cooldown 36h. Fx `{ k: "hunter", act: "meet" | "fight" | "pay" | "gone" }`; cond `hunterPay` (coin for `HUNTER.fee` 40% of the bounty, min 20; paying keeps the bounty). Enemy `bounty_hunter`: a random species and sex from `variants` (`{ form, sex }`), HP +4 per 100 bounty (`hpScale`), `meet` line; losing means prison.

## Notes
- Islands other than Perryn start hidden (`found_*` lock flags); the dev launcher's unlock sets the lock, range, access and Nuki flags.
- Dropped in the zone move: the old Perryn Fishery (rough, no encounters) is part of Port Town; Hollis Farm / Pastures lost their old fixed ambush chances (now danger-driven); the Tsuzumi Lantern Path is the Swamp (lower rate, same foes); old "pier / veranda / springs" are the Courtyard; the Springs' curio stall moved to the Gilded Halls.
