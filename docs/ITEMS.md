# Items, gear and curses

How items, gear and curses work **as built**. Field-by-field formats: [FORMATS.md](FORMATS.md) "Lasting effects and gear", "Clothing slots", "Selling". Cards and decks: [COMBAT.md](COMBAT.md). TF fx and goals: [BODY_SYSTEM.md](BODY_SYSTEM.md). Engine map: [CHEATSHEET.md](CHEATSHEET.md) "Lasting effects, gear and TF cards".

## 1. Where things live

| What | Where | Registered with |
|---|---|---|
| Items and gear | `content/items/<id>.js` | `FS.item(id, def)` |
| Curses | `content/curses/<id>.js` | `FS.curse(id, def)` |
| Shops and services | `content/scenes/services.js`, `gear_shops.js` | scene choices |
| Engine | `src/wear.js` (curses, gear, ticks), `src/deck.js` (`equipWhy`, `unequipGear`), `src/combat.js` (`useItem`, fight-start hooks), `src/player.js` (`statOf`, `advance`) | |

## 2. Items

- **Fields:** `name`, `text` (pack), `use` (fx list run from the Pack "Use" button), `card` (one combat card that joins your draw pile while you carry it), `equip` (gear), `value` (coin value when selling; `0` or `noSell: true` = unsellable), `rarity`.
- **Count:** items stack; `p.items[id]` is a count. fx `{ k: "item", id, n }` gives (negative takes). Conds `item`, `notItem`.
- **Use:** `useItem` (src/combat.js) works only in explore mode, spends one and runs `applyFx(it.use, "choice")`, so any scene fx works, TF included (for example `use: [{ k: "tf", form: "seal", n: 1 }]`). Species vials (`vial_*`) use this to push 1 step toward their species goal form.
- **Sources today:** shops (svc_tonics, svc_outfitter, svc_curios, svc_gunsmith, the Perryn market), pickup events (p_left_collar, t_curious_box, p_lost_property and others), foe loot and win scenes.

## 3. Gear

An item with `equip`: `slot` (`upper`, `lower`, `under`, `acc`), `wear` (description line), `stats`, `capMods`, `mods`, `tags`, `blocks`, `look`, `femMod`, `fit`, `cursed`, `tick`, `daily`, and for weapons `pool` / `skill` (cards). The block shares its vocabulary with curses (section 4): a worn item is a "wear source" next to curses (`wearSources`).

- **Cursed gear:** `cursed: { release: <cond>, consume: { item } | { coin }, onWear, why }`. It cannot come off until `release` holds; `consume` is then paid. Demon's Earrings: `release: { item: "binding_salt" }`.
- **Fit:** `fit: { tag, notTag, sizeMin, sizeMax, burst, why, burstText }`; a TF that breaks the fit makes it slip off or burst (`gearFitWhy`, `gearSweep`).

## 4. Curses and lasting effects

A curse is a status on the body (`p.curses`, a list of ids) and travels with the body. All fields optional.

- **Display:** `name` (when it differs from the id), `icon`, `brief` (the chip in a fight), `text`, `tags`, `look`, `endText`.
- **Numbers:** `stats`, `capMods`, `mods` (`lustTakenPct`, `lustTakenVs_<tag>`, `lustTakenTag_<Tag>`, `cardBonus_<Tag>`, `openBlock`, `startBlock`, `handSize`, `mentalResist`...).
- **Cards:** `cards: [ids]` are in play while the curse is (fight piles); `mutate` adds a card that stays.
- **Tags and gates:** `bodyTags` (derived tags while it applies), `needTag` (applies only while the body has the tag), `blocks: ["relieve", "cock", "pussy"]`.
- **Locks:** `locks: [slots]` + `lockSp` + `lockForm`, `lockGrowth: ["bust"]`, `noLeave: "<island>"` + `noLeaveWhy`, `autoLoseVs` + `submitText`.
- **Removal:** `removeCost` (coin, default 12) at the healer (`svc_uncurse`, `gen: "curseRemoval"`); `dispel: { coin, item, why }` (coin plus an item, Hair Trigger); `noRemove: true`; `days: N` or `until: <cond>` end it by itself (`wearTick`). fx `{ k: "uncurse", id }`.
- **Giving one:** `{ k: "curse", id }` or `{ k: "curse", pool: [ids] }`; enemy `lossCurse`.

### Hooks

- `onFightStart: [fx]` runs once when a fight is set up (src/combat.js); `clearOnFightStart: true` removes the curse first and logs that it is spent. Mirror Hex uses it with `copyBody`.
- `onLustGain: { chance, needs, text }` (Hair Trigger): a chance per Lust gain to climax. `spread: { chance, stages }`: a climax advances its stage fx. `compelLust`, `hourLust` / `hourLustCap`, `dayLibido`: lust and libido pressure.

### Over time

Yes, a curse or worn item can act on a timer, in two ways, both run by `wearTick` when time passes (`advance`, src/player.js):

| Field | Runs | What it can do |
|---|---|---|
| `daily: [fx]` | once per day that passed | `grow` (with `min` / `max`; no `max` = no limit), `organ`, `color`, `capacity`, `corr`, `libido`, `lust`, `mental`. Other fx kinds are ignored. |
| `tick: { every, corr, lust, pressure: { form, n }, text }` | every `every` hours (n times if several passed) | Corruption, Lust, TF pressure, and one log line `text` (prose tags work). |

- Example, Demon's Earrings: `tick: { every: 8, corr: 1, pressure: { form: "demon", n: 1 }, text: "..." }`.
- Curses and gear share the same code and the same clock `p.tickAt[id]` (keyed by curse id or item id).
- Limits: a daily `grow` logs the generic engine line, with no custom text; `tick` cannot run `grow`, `tf`, `tfPart` or `item`; `daily` cannot run `tf` or `pressure`. Pressure converts one change per `TF_PRESSURE_THRESHOLD` (3) points.

## 5. Sources of TF

- **fx:** `{ k: "tf", form, n }` (pick mode, toward a species or variant), `{ k: "tf", goal }` (item mode, goal steps), `{ k: "pressure", form, n }`, `{ k: "tfPart", slot, id }`, `{ k: "cowgirl", n }`, `{ k: "randomTf" }`, `{ k: "grow", what, n }`, `{ k: "organ" }`. Slots, exploding rolls and size targets: BODY_SYSTEM.md section 8.
- **Where they come from now:** the Perryn tonic stall (grow draughts and salves; the milky draught gives the lactation curse), events (p_agent demon, p_lost_property parts, c_drink and s_scarecrow and t_midnight corvid pressure, f_warm demon pressure, sea_seal_rock seal, j_monkey_idol parts), the herd events (cowgirl), enemy loss scenes (imp demon, seal matron, moray, walrus bull, minotaur and herd bull, cowgirl), the goblin pirate's lotions (cock size; ball swell), Hair Trigger's spread (`tfPart` pig pirate), curse ticks (Demon's Earrings pressure).
- **Gating** stock or offers: `repGte`, `npcFlag`, stages, flags from a finished job, `dayGte`. There is no limited-stock field; `rollFlag` or a day-based flag is the workaround.

## Species vials and foe drops

- **Species vials** (`vial_<species>`, `kind: "vial"`): one TF step toward that species. Beaten foes drop their species vial at `FOE_DROP_CHANCE` (0.25) when the item exists. Walrus and eel are foe-only, so they have no vial.
- **`drops`** on an enemy: a list of `{ id, chance, n }`, each rolled separately (default chance `FOE_DROP_CHANCE`). It replaces the default vial drop; `drops: false` drops nothing.
- **Endowment tonics:** `stud_tonic` (horse-man drop) and `imp_tonic` (imp drop, also +3 Corruption). Male anatomy only: with a cock, cock and balls grow; with none, a cock and balls grow in. Breasts shrink toward flat and a pussy is removed.
- **Monster trophies** (`trophy_*`, `kind: "loot"`): dropped by monstrous foes outside daytime St. Angus — `trophy_werewolf_fang` (night Werewolf), `trophy_oni_horn` (Oni Shaman), `trophy_bat_wing` (Giant Bat), `trophy_slime_core` (Saline Slime), `trophy_skua_talon` (Stormcaller Skua), `trophy_moray_jaw` (Moray). Turned in to Maren (`s_centauress_hunter`) for coin, affection, and story beats.
- **Tam's salvage** (`tam_runed_sextant`, `kind: "loot"`): retrieved from the sunken survey barge in Tsuzumi Swamp (`t_tam_sextant`) and returned to Tam in Port Perryn to fund his ship.
- **Stolen goods** (`pawned_*`, Underdock Shady Deal): each deal rolls an asking price (15-40 coin) and a resale price (10-60 coin). The resale is stored as that item's value for this run in `state.itemValues` (merchants pay `value` x 0.5). Approaches: buy blind, appraise (Wit: says if it sells above or below the asking price), haggle (Charm: -25% price, or he walks), walk away. Engine fx: `dealRoll`, `dealBuy`, `dealRead`, `dealCut`; `coin` fx with `flag` + `pay: true` charges a stored price; cond `coinGteFlag`.
