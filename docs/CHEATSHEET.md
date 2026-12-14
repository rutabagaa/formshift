# Adding content by hand

**Writer map (where everything lives, the work queue, and what is Dev's):** [WRITER_MAP.md](WRITER_MAP.md).

A short guide for adding scenes, events, NPCs, cards, parts, traits and items without an assistant. The repo [README](../README.md) is the doc index. Every field is in [FORMATS.md](FORMATS.md). Prose style: [STYLE.md](STYLE.md). Player-body tags, the no-hardcoding rule, and a paste-ready briefing: [BODY_SYSTEM.md](BODY_SYSTEM.md) section 5.

## Build

You need [Node.js](https://nodejs.org/) installed (`node -v` should print a version). In the project folder, run:

```
node scripts/build.js
```

(`./build.sh` does the same thing.) That checks your files, then writes `formshift_prototype.html`. Open that file in a browser. If the check fails, it names the file, the kind and the id; fix that and run the build again.

To flag hardcoded player-body words in scene and event prose (it does not fail the build): `node scripts/lint_body.js`. See [BODY_SYSTEM.md](BODY_SYSTEM.md) section 5.

To try a new scene or event quickly, open the built file, turn on Settings > Developer mode, then Debug > Open dev launcher.

## Cheap AI edits (`scripts/ai.sh`)

With `OPENROUTER_API_KEY` set in the environment (never put the key in the repo), run `scripts/ai.sh "<instruction>" file1 file2...` from the project folder.
Only the named files are editable; this cheat sheet is always read-only context.
`scripts/ai.sh` also prepends a reminder to mark lore terms with hover text, sparingly (`{{Name}}` or `{{Name|shown words}}`).
Default model: `openrouter/deepseek/deepseek-v4-pro` (~$0.86/$1.52 per million input/output tokens). Cheaper fallback (repo map and commit messages): `openrouter/deepseek/deepseek-v4-flash` (~$0.09/$0.18). Settings: `.aider.conf.yml`.


## Where things live

One file per thing. The file name must equal the id: lower case, underscores (`meet_ned.js`, id `meet_ned`). Drop a new `.js` file into an existing folder and the build picks it up. You do **not** have to register it anywhere else. List a folder with `ls content/<folder>` (for example `ls content/parts/`, `ls content/events/perryn/`) rather than relying on a frozen inventory.

| Folder | One file is | Registered with |
|---|---|---|
| `npcs/<id>.js` | one non-combat NPC | `FS.npc` |
| `dialogue/<npc>.js` | every conversation with one NPC | `FS.dialogue` |
| `zones/<island>.js` | that island's zones, one entry each | `FS.zone` |
| `areas/<island>.js` | an older whole-island area file (Perryn still has one) | `FS.areas` |
| `enemies/<id>.js` | one enemy plus its `win_<id>` / `lose_<id>` scenes | `FS.enemy`, `FS.scene` |
| `events/<island>/<id>.js` | one event; `events/common/` can happen anywhere | `FS.event` |
| `sea_events/<id>.js` | one voyage event (`at: "sea"`) | `FS.event` |
| `bounties/<file>.js` | bounty contracts or a generator pool | `FS.bounty`, `FS.bountyPool` |
| `kinks/<id>.js` | one kink | `FS.kink` |
| `curses/<id>.js` | one curse | `FS.curse` |
| `parts/<species>.js` | one species: parts, genitals, form, relief text | `FS.part`, `FS.genitals`, `FS.species` |
| `variants/` / `goals/` | named bodies and TF goals | `FS.variant`, `FS.goal` |
| `rumours/<island>.js` | notice-board rumours | `FS.rumour` |
| `games/<id>.js` | one gambling table | `FS.game` |
| `islands/<id>.js` | one island's meta, range, access, travel | `FS.island` |
| `cards/*.js` | a group of ordinary cards | `FS.card` |
| `templates/*.js` | species deck templates and shared card pools | `FS.template`, `FS.cardPool` |
| `items/<id>.js` | one item | `FS.item` |
| `bad_ends/<id>.js` | one bad end | `FS.badEnd` |
| `scenes/*.js` | shared scenes (intro, services, hunt) | `FS.scene` |
| `creation/presets.js` | character creation options | `FS.createOpt` |
| `ship.js` | the ship, the open sea, sailing hours | `FS.ship`, `FS.sea`, `FS.seaHours` |


The only time you edit `scripts/build.js` is if you add a brand-new top-level folder under `content/`. Then add that folder name to the `CONTENT_ORDER` list at the top of the build script. Sub-folders (for example `events/perryn/`) are already walked automatically.

A new island also needs travel time in `content/ship.js`. A new NPC needs a meet event that unlocks them (see Ned below). Talk trees live in `content/dialogue/<npc>.js` (see FORMATS.md).

Copy an existing file close to what you want, rename it, and change the ids and text. Placeholder prose is fine: `(placeholder) ...` or `[placeholder: ...]`.

### Scene, event

Templates (copied from real files), fields, choice gates (`cond`, `ifUnmet`, `gates`), checks and rolls: [FORMATS.md](FORMATS.md) "Templates", and sections (c), (d), (e). Valid conds, fx kinds, tags, kinkTags and island / zone ids: FORMATS.md "Valid values". An enemy's file also holds its `win_<id>` / `lose_<id>` scenes; `reason` is `none`, `contagious` or `converter`.

### NPC — `content/npcs/<id>.js`

Trimmed from `content/npcs/perryn_local.js`:

```js
FS.npc("perryn_local", { name: "Ned Pike", unknownName: "Skewer seller", pro: "he", species: "human", sex: "m",
    desc: "(placeholder) Sells skewers on Market Street.", faction: "freeholders", level: 1, height: 175, build: "stocky",
    unlock: "meet_ned",
    intro: `A lanky human with a sunburnt nose is grilling fish skewers over a half-barrel of coals.`,
    look: `(placeholder) You look [npchim] over.`,
    smell: `(placeholder) [Npche] smells of the harbour.`,
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "friendly", at: 15 }],
    schedule: [{ at: "perryn:market_street", tod: ["morning", "afternoon"] }] });
```

**Names stay hidden until they are learned.** Give the NPC an `unknownName` (what the sidebar, speaker label, and `[npcname]` / `[Npcname]` show, e.g. `"Otterfolk sailor"`). Set the name with `{ k: "learnName", npc }` on the line that actually introduces it (a meet scene, a spoken "I'm Ned.", or Rughar's `knownFlag` / `trueName` pattern). Talking is not enough, and first-meet `intro` / `look` must not hardcode the personal name. `npcName(id)` is the same string the tag uses.

You know their name: cond `{ named: "otter_deckhand" }` (or `{ named: true }` for the scene's NPC). Negate with `{ not: { named: "otter_deckhand" } }` or `{ notNamed: "otter_deckhand" }`. In prose: `[if named]`, `[if named:otter_deckhand]`, `[if !named]`, `[if !named:otter_deckhand]`.

`learnName` on a scene or event runs *before* that scene's text, so `[npcname]` in the opener already shows the name it introduces (the same order as a dialogue node's `fx`). Other scene fx still run after the text. Choice `fx` is unchanged (it already runs before the next node or scene).

### Card: `content/cards/<group>.js`

Card fields, fx kinds and tags: [FORMATS.md](FORMATS.md) (e) and "Valid values". Decks, templates and kits: [COMBAT.md](COMBAT.md). To put a species card in play, add its name to a pool in `content/templates/species.js`; for an archetype, add it to that enemy's `moves`.

### Parts and forms — `content/parts/<species>.js`

One file per species: parts, genitals, a form preset, and relief text. To add a species, copy `content/parts/human.js` or `otter.js`, rename the file, and change every id. A single part, trimmed from `human.js`:

```js
FS.part("head", "human", { name: "human head", noun: "face", species: "human", tags: ["human"],
      desc: `Your face is human and unremarkable.`,
      tf: `Your face rearranges itself until it's human again.`,
      passives: [], cards: ["Analyze"] });
```

The form preset (what "become a human" applies) lives on `FS.species`:

```js
FS.species("human", { label: "human",
  form: { name: "Human", species: "human", height: 176, build: "lean",
    parts: { head: "human", covering: "human", arms: "human", lowerBody: "human", tail: "none", wings: "none" },
    desc: "Baseline human. The default body." } });
```

Part flags (furred, muzzled, pawed ...) and their shared word pools, `[covering:adj]` / `[face:word]` / `[hand]` / `[sound]`, species voices and relief rules: [BODY_SYSTEM.md](BODY_SYSTEM.md) section 15 (`content/parts/_flag_words.js`, `_flags.js`, `_voices.js`; `node scripts/lint_relieve.js`). The lint checks that every part named in the form exists. New scaffolds (placeholder prose): kobold, ram/sheep, fox/kitsune, ice bear, cat (panther/leopard/cougar variants), skunk, panda. Writer fills `desc`/`tf`, organ and form descs, relieve lines and voice lists; see [WRITER_MAP.md](WRITER_MAP.md). Body plans (`biped` / `taur` / `naga` / `feral`), conds `{ plan }`, `{ planFlag }` / `{ flag: "noHands" }`, `{ understands: "panda" }`, and fx `{ k: "plan", to }` are in [BODY_SYSTEM.md](BODY_SYSTEM.md) section 17. Bodies, organs, variants (named NPC / foe bodies, `content/variants/`) and TF goals (`content/goals/`): **[BODY_SYSTEM.md](BODY_SYSTEM.md)**.

Combat design (target card & deck framework; grants, stuck cards, lean): [COMBAT.md](COMBAT.md). A fight-only card while a cond holds is one line in `content/cards/grants.js`: `FS.grant("id", { card, cond, over, src })`.

### Trait — `content/parts/traits.js`

Traits are not a part; they travel with the body in a swap. Add a line to the existing file. From that file:

```js
FS.trait("stank", { name: "stank", desc: `You stink: a thick, sour musk of old sweat and hot fur that hangs about you wherever you go.` });
```

Grant or remove with `{ k: "trait", id: "stank" }` and `{ k: "untrait", id: "stank" }`. In prose: `[if stank]...[/if]`. Rule-heavy traits (heat, a libido floor) are also in that file; see FORMATS.md under Body traits.

### Item, enemy, kink, curse

Templates and fields: [FORMATS.md](FORMATS.md) "Templates", "Lasting effects and gear", "Selling", "Kinks". Gear and curses: [ITEMS.md](ITEMS.md). An enemy file also holds its `win_<id>` / `lose_<id>` scenes; add `{ enemy: "<id>", w: 2 }` to a zone's `encounters.list`.

## Text tags, conds and effects (the usual ones)

**In prose.** `[he]` `[him]` `[his]` `[hers]` `[himself]` (write `[He]` to capitalise). `[name]` is the name people call you; `[truename]` is always yours. `[height]` / `[size]` (a size word) `[race]`. Body sizes in prose are always words (`[cockadj]` `[girthadj]` `[bustadj]` `[bellyadj]` `[vdepth]`), never numbers. `[if cock]` `[if pussy]` `[if tailed]` `[if female]` and other body tags, closed with `[/if]`; `[else]` is allowed. `[npcname]` `[npche]` `[npchim]` `[npchis]`. `[pick]one[|]or the other[/pick]`. Time: `[if night]`, `[if day]`.

**Hover lore.** Mark a glossary term with `{{Name}}` or `{{Name|shown words}}` (entries in `content/lore/`, `FS.lore`). It renders dotted; hover or tap shows the entry. Use it where a lore term helps, sparingly, not on every proper noun.

Player-body details must use a tag or an `[if]`; do not hardcode green skin, paws, a pussy, and so on. The compact list, the forced-form exception, and a paste-ready briefing for a drafting model are in [BODY_SYSTEM.md](BODY_SYSTEM.md) section 5.

Conds, fx kinds and prose tags: [FORMATS.md](FORMATS.md) "Valid values". Body tags and the no-hardcoding rule: [BODY_SYSTEM.md](BODY_SYSTEM.md) section 5.

## Asking an assistant cheaply

You do not need to send the whole project. One feature per ask is enough, and cheaper.

- Name the exact files to open, for example `content/events/perryn/meet_ned.js` and `content/npcs/perryn_local.js`.
- Where a lore term helps, mark it with `{{Name}}` or `{{Name|shown words}}`, sparingly.
- Paste one short example of the thing you want more of, or point at that file.
- Say what should happen in plain language, and where the player finds it (island, area, time of day).
- For new prose, a cheaper writing assistant is enough. Save a stronger coding assistant for new mechanics.

After any change, run `node scripts/build.js` and open the HTML file to check it.

Progression (rep, affection, flags, counters, notes, jobs, Standing, income): [PROGRESSION.md](PROGRESSION.md). Items, gear, curses, hooks and timed effects: [ITEMS.md](ITEMS.md). Decks and card grants: [COMBAT.md](COMBAT.md).

## Lasting effects, gear and TF cards (engine map)

Open only these for a curse, passive, mark or gear change. `src/wear.js`: everything below in one file (`activeCurse`, `wearSources`, `gearFitWhy`, `gearSweep`, `bodyFx`, `wearTick`, `blockedBy`). Curses: `content/curses/<id>.js` (fields in FORMATS.md "Lasting effects and gear"). The kept sample is `lactation_placeholder` (`[milk effect]`). Gear: `content/items/<id>.js` (`equip` block). Shops: `content/scenes/gear_shops.js` (outfitter, curios) and `content/scenes/services.js`. Cards they bring: `content/cards/lasting.js`. Species sets: `content/cards/species.js` and `content/cards/sea_tf.js` (unique cards; which decks get them: `content/templates/`). The `pressure` card effect in `src/combat.js`. Walrus reuses seal parts (`content/parts/walrus.js`, `SPECIES_KIN`, `form.partOdds`). Hooks elsewhere: `derive` and `getMods` (`src/body.js`), `statOf` and `advance` (`src/player.js`), `equipWhy` / `unequipGear` (`src/deck.js`), `relieveWhy` (`src/world.js`). Design: [DESIGN.md](DESIGN.md) "Gear balance".

## Body numbers, size and capacity (engine map)

Start at [BODY_SYSTEM.md](BODY_SYSTEM.md) (the model, fx, conds, tags, variants, goals). `src/anatomy.js`: the model, organs, frame, `growBody`, `growValue`, colours, `makeCreature`, variants. `src/goals.js`: TF goals, gender targets. Femininity (`femOf`: every `femMod` on a part, organ type, trait, curse or worn gear / clothing), ball swell (`swellTick`), attraction (`attractedTo`, `src/player.js`). Dimorphism is trait-driven (a mane, a crest): grant with `{ k: "trait" }`, never by reading presentation — [BODY_SYSTEM.md](BODY_SYSTEM.md) "Dimorphism is trait-driven". `src/constants.js`: `SIZES`, `LOOSE_CAP`, `HOLES`, `ADJ` (descriptor words), `ENDOW_FLOORS` (floors only, no caps), `BUILD_RULES` / `BUILD_PRESETS`. `src/body.js`: `sizeOf`, `holeCap`, `modsOf` / `npcMods`, `holeState`, `stretchHole`, `growHole`, `measurements` (the sheet, with units), cond keys in `checkCond`. `src/prose.js`: size / capacity `[if]` names (in `condTrue`) and the body-word tags. `src/ui.js`: `compareLines` (Compare) and the Units setting. `src/state.js`: migration 37 (v38 body standard) and `fixOrgans`. Time recovery of gape: `advance` in `src/player.js`. Lint: `scripts/lint_content.js` (cond keys, body specs, variants, goals). Docs: [FORMATS.md](FORMATS.md) "Size categories", [BODY_SYSTEM.md](BODY_SYSTEM.md) section 5.

## Roaming foe, sea look, sea species, gambling (engine map)

Open only these. Roaming foe: ambush entry `cooldown` (`drawHand`, `src/world.js`; `state.ambushAt`), the Size-Thief in `content/enemies/size_thief.js`. Sea look: `eventCardEl` (`src/ui.js`), `.ecard.sea` in the CSS; an event needs `at: "sea"` or `sea: true`. Species: `content/parts/{seal,eel,walrus}.js` (walrus reuses seal skin, flippers, body and tail), cards `content/cards/species.js` and `content/cards/sea_tf.js`, templates `content/templates/species.js`, sources `content/enemies/{seal_matron,moray,walrus_bull}.js` and `content/sea_events/sea_seal_rock.js`; also `SPECIES_STATS`, `GENITAL_COLORS`, `DECK_RULES`, `SPEECH_FILTERS`, `SPECIES_NOISE` (`src/constants.js`), voices in `src/dialogue.js`. Gambling: tables in `content/games/*.js`, scenes in `content/scenes/gambling.js` (`game: "<id>"`), services in `content/islands/tsuzumi.js`; engine `betChance`, `betChoice`, `playBet`, `oddsWords` (`src/scenes.js`), fx `debt`, conds `debtGte` / `debtLt`, constants `ODDS_WORDS`, `NUKI_DEBT_CAP`. Nuki's table is coin only. Details: FORMATS.md "Roaming foes, sea cards, sea species and gambling".

## Places, weather, rumours (engine map)

Stats (0-100, caps): `statOf`, `capOf`, `capModOf`, `addStat`, `addCap`, `checkChance`, `rollCheck` (`src/player.js`); `maxLust` (`src/body.js`); constants `STAT_CAP_DEFAULT`, `SPECIES_CAPS`, `FLAG_CAPS`, `STAT_CARD_DIV`, `CHECK_DIE`, `BET_STAT_*`, `HAND_*` (`src/constants.js`); fx `cap`; content field `capMods` (parts, traits, curses, `equip`, statuses). Fight drain/buff: `applyFightStat`, `carryFightDrain` (`src/combat.js`); card fx `drain` / `buff`; enemy or fx field `lasting`; statuses `drain_*`; scene fx `clearDrain`. Hand size min 1, max 5. Sheet: `statsHtml` (`src/ui.js`). Writer guide and the old-to-new conversion: FORMATS.md "Stats".

Character creation (clinical, in the main UI): `src/create.js` (`beginCreation`, `createChoices`, `chooseCreate`, `characterFromOpts`) walks the data in `content/creation/presets.js` (`FS.createOpt`: sex options with 3 shapes each, origin stories; docs/FORMATS.md creation). Menu > New starts it; confirm writes `identity.orig` and runs `intro_pencreak`. Step prompts: that file (or `US.create.prompt`). The old overlay is gone. Dev `skipIntro` skips it.

The PC-98 BODY section (`bodyFormLine` in `src/ui_pc98.js`): size word, build, and the single dominant species (the origin label if the body is still human). Pronouns and attraction are on Look > Appearance and Records (`lookContent`, `recordLines`).

XP: `gainXp`, `gainXpOnce`, `firstXp` (`src/player.js`; `XP_FIRST` in constants; hooks in `startTalk`, `goArea`, `moveTo`, `discover`, `readRumour`, fx `unlock`; fx `xp` in `src/scenes.js`; strings `xpFirst`, `xpWhy`, `unlockSail`, `foundPlace`). Writer guide: FORMATS.md "XP". Open only these. `src/places.js`: `weatherAt`, `discover`, `explore`, `directTargets`, `flavourLine`, `npcAround`, `boardRumours`, `readRumour`, `mapData`. Hooks: `areaOptions`, `serviceActions`, `quickSail`, `rollArea` / `eventW` / eligibility (`src/world.js`), `showMap` (`src/ui.js`), the board gen in `allChoices` (`src/scenes.js`), conds in `checkCond` (`src/body.js`). Constants (`src/constants.js`): `WEATHER*`, `EXPLORE_*`, `LANDMARK_TRAVEL_H`, `FLAVOUR_CHANCE`, `BOARD_MAX`, `CARD_PITY`, `AUTO_LAND`. Content: area fields in `content/areas/perryn.js` and `content/islands/*.js`, rumours in `content/rumours/`, the board scene in `content/scenes/gambling.js`. Details: FORMATS.md "Places, weather, rumours and flow".

## Adding a location (recipe)

**One line: add one `FS.zone("<island>", "<id>", { name, kind, desc, danger, links: { <neighbour>: true } , services?, encounters?, lock? })` to `content/zones/<island>.js`, and it is walkable.** (A new island: `content/islands/<id>.js` with `range` / `access` / `travel` / `lock`, plus a zone with `dock: true`.) Fields and hooks (conditional danger, `accost`, `air`, `trek`, `aliases`/`absorbs`): docs/FORMATS.md (g). Placeholder service scene: `svc_stub`.

1. **The place.** The one entry above. Make it hidden with `landmark: true, discover: { from: ["some_zone"], cond }, found: `...`` (then Explore finds it, or a rumour fx `{ k: "discover", area, island }`, or an event fx).
2. **Give it things to do.** Events: `content/events/<island>/<id>.js` with `at: "<island>", area: "<zone>"` (the file name must be the event id). **Here** services belong on the *zone*: `services: [{ text, scene, h, cond, reqs }]` (island `services` need `everywhere: true`).
3. **Texture.** `flavour` lines (with `tod` / `weather`, `{gull|cormorant|kite}` picks); `weather: [..]` or `boost` on events, `once: true`.
4. **Check.** `node scripts/build.js` (lint first).

## Where the files are

Do not keep a frozen inventory here. List the folder you need:

```
ls content/
ls content/events/perryn/
ls content/parts/
ls content/cards/
ls docs/
```

One file per thing; the file name is the id. New files in an existing folder are picked up automatically. A brand-new top-level folder under `content/` is the only time you edit `scripts/build.js` (`CONTENT_ORDER`).

- Copy a body: fx `{ k: "copyBody" }` (target `npc` / `variant` / `enemy`, default the foe; `name` / `pronouns` optional). Curse hook `onFightStart: [fx]`. See FORMATS.md.
