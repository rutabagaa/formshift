# Adding content by hand

**Writer map (where everything lives, the work queue, and what is Dev's):** [WRITER_MAP.md](WRITER_MAP.md).

A short guide for adding scenes, events, NPCs, cards, parts, traits and items without an assistant. Fuller templates live in [content/README.md](../content/README.md). Every field is in [FORMATS.md](FORMATS.md). Prose style: [STYLE.md](STYLE.md). Player-body tags and the no-hardcoding rule: [BODY_TAGS.md](BODY_TAGS.md).

## Build

You need [Node.js](https://nodejs.org/) installed (`node -v` should print a version). In the project folder, run:

```
node scripts/build.js
```

(`./build.sh` does the same thing.) That checks your files, then writes `formshift_prototype.html`. Open that file in a browser. If the check fails, it names the file, the kind and the id; fix that and run the build again.

To flag hardcoded player-body words in scene and event prose (it does not fail the build): `node scripts/lint_body.js`. See [BODY_TAGS.md](BODY_TAGS.md).

To try a new scene or event quickly, open the built file, turn on Settings > Developer mode, then Debug > Open dev launcher.

## Cheap AI edits (`scripts/ai.sh`)

With `OPENROUTER_API_KEY` set in the environment (never put the key in the repo), run `scripts/ai.sh "<instruction>" file1 file2...` from the project folder.
Only the named files are editable; this cheat sheet is always read-only context.
`scripts/ai.sh` also prepends a reminder to mark lore terms with hover text, sparingly (`{{Name}}` or `{{Name|shown words}}`).
Default model: `openrouter/deepseek/deepseek-v4-pro` (~$0.86/$1.52 per million input/output tokens). Cheaper fallback (repo map and commit messages): `openrouter/deepseek/deepseek-v4-flash` (~$0.09/$0.18). Settings: `.aider.conf.yml`.


## Where things live

One file per thing. The file name must equal the id: lower case, underscores (`meet_ned.js`, id `meet_ned`). Drop a new `.js` file into an existing folder and the build picks it up. You do **not** have to register it anywhere else.

The only time you edit `scripts/build.js` is if you add a brand-new top-level folder under `content/`. Then add that folder name to the `CONTENT_ORDER` list at the top of the build script. Sub-folders (for example `events/perryn/`) are already walked automatically.

A new island also needs travel time in `content/ship.js`. A new NPC needs a meet event that unlocks them (see Ned below). Talk trees live in `content/dialogue/<npc>.js` (see FORMATS.md).

Copy an existing file close to what you want, rename it, and change the ids and text. Placeholder prose is fine: `(placeholder) ...` or `[placeholder: ...]`.

### Scene — `content/scenes/<id>.js`

```js
FS.scene("meet_ned_ok", { text: `(placeholder) It's good. He tells you his name, Ned, and that he's here most days.` });
```

A scene with choices (trimmed from `content/scenes/services.js`):

```js
FS.scene("svc_healer", { text: `[placeholder: the healer looks you over]`,
    choices: [
      { text: "Buy a purging draught (20 coin)", cond: { coinGte: 20 }, why: "You need 20 coin.",
        fx: [{ k: "coin", n: -20 }, { k: "mental", n: 10 }], next: "svc_purge" },
      { text: "Leave" }
    ] });
```

`next` jumps to another scene id. `cond` hides or locks a choice; `why` is the line shown if it is locked.

### Event — `content/events/<island>/<id>.js`

Use `events/common/` for events that can happen anywhere, or `content/sea_events/` with `at: "sea"` for voyage events. Trimmed from `content/events/perryn/meet_ned.js`:

```js
FS.event("meet_ned", { r: "local", at: "perryn", area: "market_street", time: ["morning", "afternoon"],
    meets: "perryn_local", npc: "perryn_local", h: 1,
    blurb: "A skewer seller waves one under your nose.", title: "Something on a Stick",
    text: `(placeholder) A skewer seller waves something grilled under your nose. "Two coin."`,
    choices: [
      { text: "Buy one (2 coin).", cond: { coinGte: 2 }, fx: [{ k: "coin", n: -2 }, { k: "unlockNpc", id: "perryn_local" }], next: "meet_ned_ok" },
      { text: "Walk past." }
    ] });
```

`r` is `local` (needs `at`, optional `area`), `common` (anywhere), `fixed` (always there in a time window), `timed`, or `unique`. `h` is hours the event takes. `meets` / `unlockNpc` put the NPC in the sidebar.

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

### Card — `content/cards/<group>.js`

Cards are grouped in a few files (for example `base.js`). Add yours to a fitting file, or start a new one in that folder. From `content/cards/base.js`:

```js
FS.card("Strike", { fx: [{ k: "dmg", n: 9 }], text: "Deal 9 damage." });
FS.card("Swipe", { replaces: "Strike", fx: [{ k: "dmg", n: 10 }], text: "Deal 10 damage." });
```

Fight-scoped stats: `{ k: "drain", s: "wit", n: 8 }` (the target) and `{ k: "buff", s: "might", n: 10 }` (you). They stack, stay in 0..cap, and clear when the fight ends. To let a drain linger after a **loss**, add `lasting: { chance: 0.45, base: [1, 3], capTemp: { n: -15, hours: 8 } }` on that drain, or the same `lasting` object on the enemy. The cap cut is a status (`drain_wit` and kin); rest, a tonic, or time clears it (`fx: { k: "clearDrain" }`).

A card takes the slot of whatever it `replaces` (else a spare Strike or Guard). Give it to a part with `cards: ["Swipe"]`, or to an item, curse, or enemy move.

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

Combat design (grants, stuck cards, lean): [COMBAT.md](COMBAT.md). A fight-only card while a cond holds is one line in `content/cards/grants.js`: `FS.grant("id", { card, cond, over, src })`.

### Trait — `content/parts/traits.js`

Traits are not a part; they travel with the body in a swap. Add a line to the existing file. From that file:

```js
FS.trait("stank", { name: "stank", desc: `You stink: a thick, sour musk of old sweat and hot fur that hangs about you wherever you go.` });
```

Grant or remove with `{ k: "trait", id: "stank" }` and `{ k: "untrait", id: "stank" }`. In prose: `[if stank]...[/if]`. Rule-heavy traits (heat, a libido floor) are also in that file; see FORMATS.md under Body traits.

### Item — `content/items/<id>.js`

From `content/items/healing_ration.js`:

```js
FS.item("healing_ration", { name: "Healing Ration", text: "A dense brick of hardtack and salt fish. It tastes awful, and it mends you.",
    use: [{ k: "hp", n: 15 }],
    card: { fx: [{ k: "heal", n: 16 }], text: "Heal 16." } });
```

`use` is the Pack button outside combat. `card` puts one copy in your deck while you carry it. A plain item needs only `name` and `text`. To make it worth coin at a vendor, give it `value` (FORMATS.md "Selling").

## Text tags, conds and effects (the usual ones)

**In prose.** `[he]` `[him]` `[his]` `[hers]` `[himself]` (write `[He]` to capitalise). `[name]` is the name people call you; `[truename]` is always yours. `[height]` / `[size]` (a size word) `[race]`. Body sizes in prose are always words (`[cockadj]` `[girthadj]` `[bustadj]` `[bellyadj]` `[vdepth]`), never numbers. `[if cock]` `[if pussy]` `[if tailed]` `[if female]` and other body tags, closed with `[/if]`; `[else]` is allowed. `[npcname]` `[npche]` `[npchim]` `[npchis]`. `[pick]one[|]or the other[/pick]`. Time: `[if night]`, `[if day]`.

**Hover lore.** Mark a glossary term with `{{Name}}` or `{{Name|shown words}}` (entries in `content/lore/`, `FS.lore`). It renders dotted; hover or tap shows the entry. Use it where a lore term helps, sparingly, not on every proper noun.

Player-body details must use a tag or an `[if]`; do not hardcode green skin, paws, a pussy, and so on. The compact list, the forced-form exception, and a paste-ready briefing for a drafting model are in [BODY_TAGS.md](BODY_TAGS.md).

**On a choice, `cond`.** `coinGte`, `lustGte` / `lustLt`, `mentalGte`, `corrGte`, `libidoGte`, `statGte`. `tag` / `notTag` / `tagAny`, `part`, `item` / `notItem`, `wearing` / `notWearing`, `hasCurse`, `curse`, `hasKink`, `kink`, `flag` / `notFlag`, `named` / `notNamed`, `status`. Size and capacity: `size` / `sizeGte` / `biggerThanNpc`, `fits` / `fitsStretch` / `tooBig` (+ `npcFits` ...), hole `"vag" | "ass" | "mouth"`. Combine with `anyOf` or `allOf`. A skill check: `check: { stat: "charm", dc: 60 }` with `pass` and `fail` blocks.

**Effects, `fx`.** `{ k: "coin", n: -2 }`, and the same shape for `lust`, `mental`, `hp`, `corr`, `libido`, `time`. `{ k: "stat", s: "charm", n: 5 }`. `{ k: "item", id: "grog_bottle" }` (use `n: -1` to spend one). `{ k: "flag", f: "..." }`. `{ k: "unlockNpc", id: "perryn_local" }`. `{ k: "learnName", npc }` (or `npc: "otter_deckhand"`) reveals that NPC's name. `{ k: "tf", form: "human" }`, `{ k: "tfPart", slot: "head", id: "human" }`. Random TF: `{ k: "randomTf", pool: "wild", count: 1 }` or `{ k: "tf", form: "random" }` (BODY_SYSTEM.md §19). `{ k: "trait", id: "stank" }`. `{ k: "status", id: "drunk" }`. Curses: `{ k: "curse", id: "Musk Aura" }` or `pool: [..]`; cond `blocked: "relieve"`. Body: `{ k: "grow", what: "girth" | "balls" | "belly" | "size" | "cock" | "bust" | "ass", n }`, `{ k: "stretch", n, hole }`, `{ k: "capacity", hole, n }`. Sizes, numbers, capacity: the "Size categories" section of [FORMATS.md](FORMATS.md), tags in [BODY_TAGS.md](BODY_TAGS.md). NPC / enemy `size` and `nums` (absolute inches) drive Compare.

The rest of the tags, conds and effects are in [FORMATS.md](FORMATS.md).

## Asking an assistant cheaply

You do not need to send the whole project. One feature per ask is enough, and cheaper.

- Name the exact files to open, for example `content/events/perryn/meet_ned.js` and `content/npcs/perryn_local.js`.
- Where a lore term helps, mark it with `{{Name}}` or `{{Name|shown words}}`, sparingly.
- Paste one short example of the thing you want more of, or point at that file.
- Say what should happen in plain language, and where the player finds it (island, area, time of day).
- For new prose, a cheaper writing assistant is enough. Save a stronger coding assistant for new mechanics.

After any change, run `node scripts/build.js` and open the HTML file to check it.

## Lasting effects, gear and TF cards (engine map)

Open only these for a curse, passive, mark or gear change. `src/wear.js`: everything below in one file (`activeCurse`, `wearSources`, `gearFitWhy`, `gearSweep`, `bodyFx`, `wearTick`, `blockedBy`). Curses: `content/curses/<id>.js` (fields in FORMATS.md "Lasting effects and gear"). The kept sample is `lactation_placeholder` (`[milk effect]`). Gear: `content/items/<id>.js` (`equip` block). Shops: `content/scenes/gear_shops.js` (outfitter, curios) and `content/scenes/services.js`. Cards they bring: `content/cards/lasting.js`. Species sets: `content/cards/species.js` and `content/cards/sea_tf.js` (4–6 themed cards per species, `spGte` part count, no pressure). Rare TF cards: `content/cards/form_tf.js` (`tf: true`, `TF:` names, pressure only). Rules in `DECK_RULES` (`src/constants.js`), the `pressure` card effect in `src/combat.js`. Walrus reuses seal parts (`content/parts/walrus.js`, `SPECIES_KIN`, `form.partOdds`). Hooks elsewhere: `derive` and `getMods` (`src/body.js`), `statOf` and `advance` (`src/player.js`), `equipWhy` / `unequipGear` (`src/deck.js`), `relieveWhy` (`src/world.js`). Design: [DESIGN.md](DESIGN.md) "Gear balance".

## Body numbers, size and capacity (engine map)

Start at [BODY_SYSTEM.md](BODY_SYSTEM.md) (the model, fx, conds, tags, variants, goals). `src/anatomy.js`: the model, organs, frame, `growBody`, `growValue`, colours, `makeCreature`, variants. `src/goals.js`: TF goals, gender targets. Femininity (`femOf`: every `femMod` on a part, organ type, trait, curse or worn gear / clothing), ball swell (`swellTick`), attraction (`attractedTo`, `src/player.js`). Dimorphism is trait-driven (a mane, a crest): grant with `{ k: "trait" }`, never by reading presentation — [BODY_SYSTEM.md](BODY_SYSTEM.md) "Dimorphism is trait-driven". `src/constants.js`: `SIZES`, `LOOSE_CAP`, `HOLES`, `ADJ` (descriptor words), `ENDOW_FLOORS` (floors only, no caps), `BUILD_RULES` / `BUILD_PRESETS`. `src/body.js`: `sizeOf`, `holeCap`, `modsOf` / `npcMods`, `holeState`, `stretchHole`, `growHole`, `measurements` (the sheet, with units), cond keys in `checkCond`. `src/prose.js`: size / capacity `[if]` names (in `condTrue`) and the body-word tags. `src/ui.js`: `compareLines` (Compare) and the Units setting. `src/state.js`: migration 37 (v38 body standard) and `fixOrgans`. Time recovery of gape: `advance` in `src/player.js`. Lint: `scripts/lint_content.js` (cond keys, body specs, variants, goals). Docs: [FORMATS.md](FORMATS.md) "Size categories", [BODY_TAGS.md](BODY_TAGS.md).

## Roaming foe, sea look, sea species, gambling (engine map)

Open only these. Roaming foe: ambush entry `cooldown` (`drawHand`, `src/world.js`; `state.ambushAt`), the Size-Thief in `content/enemies/size_thief.js`. Sea look: `eventCardEl` (`src/ui.js`), `.ecard.sea` in the CSS; an event needs `at: "sea"` or `sea: true`. Species: `content/parts/{seal,eel,walrus}.js` (walrus reuses seal skin, flippers, body and tail), cards `content/cards/species.js` and `content/cards/sea_tf.js`, pools `content/pools/sea.js`, sources `content/enemies/{seal_matron,moray,walrus_bull}.js` and `content/sea_events/sea_seal_rock.js`; also `SPECIES_STATS`, `GENITAL_COLORS`, `DECK_RULES`, `SPEECH_FILTERS`, `SPECIES_NOISE` (`src/constants.js`), voices in `src/dialogue.js`. Gambling: tables in `content/games/*.js`, scenes in `content/scenes/gambling.js` (`game: "<id>"`), services in `content/islands/tsuzumi.js`; engine `betChance`, `betChoice`, `playBet`, `oddsWords` (`src/scenes.js`), fx `debt`, conds `debtGte` / `debtLt`, constants `ODDS_WORDS`, `NUKI_DEBT_CAP`. Nuki's table is coin only. Details: FORMATS.md "Roaming foes, sea cards, sea species and gambling".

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
4. **Check.** `node scripts/build.js` (lint first). Add new files to the file map below.

## File map

```
content/README.md
content/areas/perryn.js
content/creation/presets.js
content/bad_ends/fallen.js
content/bad_ends/herd.js
content/bad_ends/hollow.js
content/cards/base.js
content/cards/convicts.js
content/cards/cow.js
content/cards/form_tf.js
content/cards/gear.js
content/cards/grants.js
content/cards/lasting.js
content/cards/mutations.js
content/cards/sea_tf.js
content/cards/species.js
content/cards/takeover.js
content/curses/bull_broken.js
content/curses/cowbell.js
content/curses/demons_brand.js
content/curses/ear_tag.js
content/curses/hair_trigger.js
content/curses/lactation_placeholder.js
content/curses/herd_bound.js
content/curses/hog_hungry.js
content/curses/needy.js
content/curses/nipple_rings.js
content/curses/nose_ring.js
content/curses/rut.js
content/curses/sensitive_spot.js
content/dialogue/clydesdale.js
content/dialogue/crown_officer.js
content/dialogue/krayne.js
content/dialogue/lantern_fixer.js
content/dialogue/marrow.js
content/dialogue/otter_deckhand.js
content/dialogue/perryn_local.js
content/dialogue/retriever.js
content/dialogue/rughar.js
content/enemies/cowgirl.js
content/enemies/crown_patrol.js
content/enemies/fennec.js
content/enemies/gnoll.js
content/enemies/goblin_f.js
content/enemies/goblin_m.js
content/enemies/herd_bull.js
content/enemies/imp.js
content/enemies/minotaur.js
content/enemies/moray.js
content/enemies/orc.js
content/enemies/otter.js
content/enemies/pig_pirate.js
content/enemies/seal_matron.js
content/enemies/size_thief.js
content/enemies/walrus_bull.js
content/events/common/c_curse_itch.js
content/events/common/c_driftwood.js
content/events/common/c_drink.js
content/events/common/c_flirt.js
content/events/common/c_odd_job.js
content/events/common/c_quiet.js
content/events/common/c_taur_squeeze.js
content/events/common/c_wing_loop.js
content/events/jungle/j_fig_hollow.js
content/events/jungle/j_monkey_idol.js
content/events/perryn/meet_krayne.js
content/events/perryn/meet_marrow.js
content/events/perryn/meet_ned.js
content/events/perryn/meet_tam.js
content/events/perryn/p_agent.js
content/events/perryn/p_brand.js
content/events/perryn/p_bridge.js
content/events/perryn/p_cistern_drip.js
content/events/perryn/p_dice.js
content/events/perryn/p_dropped_gloves.js
content/events/perryn/p_cast_off_vest.js
content/events/perryn/p_left_collar.js
content/events/perryn/p_left_spectacles.js
content/events/perryn/p_dock_fog.js
content/events/perryn/p_gloryhole.js
content/events/perryn/p_goblins.js
content/events/perryn/p_grunt_reaction.js
content/events/perryn/p_lamp_stair.js
content/events/perryn/p_market.js
content/events/perryn/p_nets.js
content/events/perryn/p_poster.js
content/events/perryn/p_rain_market.js
content/events/perryn/p_ropes.js
content/events/perryn/p_rumour_angus.js
content/events/perryn/p_rumour_tsuzumi.js
content/events/perryn/p_steps_deal.js
content/events/perryn/p_stocks.js
content/events/perryn/p_toll.js
content/events/perryn/p_wall.js
content/events/scalefall/f_ash.js
content/events/scalefall/f_cinder_cave.js
content/events/scalefall/f_door.js
content/events/scalefall/f_egg.js
content/events/scalefall/f_ember.js
content/events/scalefall/f_hall.js
content/events/scalefall/f_jungle_view.js
content/events/scalefall/f_ledge.js
content/events/scalefall/f_ormund.js
content/events/scalefall/f_roost_night.js
content/events/scalefall/f_traders.js
content/events/scalefall/f_warm.js
content/events/scalefall/f_wreck.js
content/events/sentence/pr_cell.js
content/events/sentence/pr_cellmate.js
content/events/sentence/pr_guard.js
content/events/sentence/pr_rations.js
content/events/sentence/st_curious.js
content/events/sentence/st_jeers.js
content/events/sentence/st_officer.js
content/events/sentence/st_pegs.js
content/events/sentence/st_pressure.js
content/events/stangus/s_bull.js
content/events/stangus/s_bull_guard.js
content/events/stangus/s_bull_watch.js
content/events/stangus/s_cart.js
content/events/stangus/s_cowgirl_feed.js
content/events/stangus/s_dairy.js
content/events/stangus/s_dance.js
content/events/stangus/s_farmhand.js
content/events/stangus/s_flock.js
content/events/stangus/s_harvest.js
content/events/stangus/s_herd_breakfast.js
content/events/stangus/s_night_lights.js
content/events/stangus/s_orchard.js
content/events/stangus/s_scarecrow.js
content/events/stangus/s_standing_stone.js
content/events/stangus/s_well.js
content/events/tsuzumi/t_dragon.js
content/events/tsuzumi/t_dragon_home.js
content/events/tsuzumi/t_floor.js
content/events/tsuzumi/t_fox_shrine.js
content/events/tsuzumi/t_greet.js
content/events/tsuzumi/t_kitchen_staff.js
content/events/tsuzumi/t_kitsune.js
content/events/tsuzumi/t_lanterns.js
content/events/tsuzumi/t_ledger.js
content/events/tsuzumi/t_curious_box.js
content/events/tsuzumi/t_lucky_coin.js
content/events/tsuzumi/t_midnight.js
content/events/tsuzumi/t_passage.js
content/events/tsuzumi/t_porters.js
content/events/tsuzumi/t_show.js
content/events/tsuzumi/t_shrine.js
content/events/tsuzumi/t_springs.js
content/games/chohan.js
content/games/nuki_table.js
content/games/shells.js
content/goals/cowgirl.js
content/goals/cat.js
content/goals/dog.js
content/goals/fox.js
content/goals/horse.js
content/goals/horse_taur.js
content/goals/feral_cow.js
content/goals/feral_skunk.js
content/goals/ice_bear.js
content/goals/kobold.js
content/goals/lion.js
content/goals/monkey.js
content/goals/naga.js
content/goals/panda.js
content/goals/ram.js
content/goals/skunk.js
content/goals/tanuki.js
content/islands/cavalier_wreck.js
content/islands/desert.js
content/islands/erdwyl.js
content/islands/glacea.js
content/islands/jungle.js
content/islands/kirr_vashah.js
content/islands/pencreak.js
content/islands/perryn.js
content/islands/scalefall.js
content/islands/stangus.js
content/islands/tsuzumi.js
content/items/binding_salt.js
content/items/brigandine.js
content/items/chastity_belt.js
content/items/chastity_key.js
content/items/cooling_tonic.js
content/items/demon_earrings.js
content/items/dragon_token.js
content/items/gamblers_coin.js
content/items/grog_bottle.js
content/items/hammer.js
content/items/handlers_collar.js
content/items/healing_ration.js
content/items/lace_corset.js
content/items/linen_skirt.js
content/items/parrying_dagger.js
content/items/pickpocket_gloves.js
content/items/pistol.js
content/items/scholars_spectacles.js
content/items/sea_charm.js
content/items/sailor_jersey.js
content/items/smallclothes.js
content/items/travel_clothes.js
content/items/travel_trousers.js
content/items/ward_charm.js
content/kinks/feet.js
content/kinks/fixate_opposite.js
content/kinks/fixate_same.js
content/kinks/footpaws.js
content/kinks/musk.js
content/kinks/size.js
content/lore/lore.js
content/npcs/beppo.js
content/npcs/clydesdale.js
content/npcs/convict_fennec.js
content/npcs/convict_gnoll.js
content/npcs/convict_goblin.js
content/npcs/crown_officer.js
content/npcs/krayne.js
content/npcs/lantern_fixer.js
content/npcs/marrow.js
content/npcs/nokot.js
content/npcs/nuki.js
content/npcs/otter_deckhand.js
content/npcs/perryn_local.js
content/npcs/ren.js
content/npcs/retriever.js
content/npcs/rughar.js
content/npcs/tanuki_porter.js
content/parts/_flag_words.js
content/parts/_flags.js
content/parts/_voices.js
content/parts/body.js
content/parts/bull.js
content/parts/cat.js
content/parts/corvid.js
content/parts/dog.js
content/parts/demon.js
content/parts/eel.js
content/parts/fennec.js
content/parts/fox.js
content/parts/gnoll.js
content/parts/goblin.js
content/parts/horse.js
content/parts/human.js
content/parts/ice_bear.js
content/parts/kobold.js
content/parts/lion.js
content/parts/monkey.js
content/parts/naga.js
content/parts/otter.js
content/parts/panda.js
content/parts/pig.js
content/parts/pig_pirate.js
content/parts/ram.js
content/parts/rat.js
content/parts/seal.js
content/parts/skunk.js
content/parts/stag.js
content/parts/traits.js
content/parts/tanuki.js
content/parts/walrus.js
content/pools/bimbo.js
content/pools/cow.js
content/pools/demon.js
content/pools/lust.js
content/pools/sea.js
content/pools/species.js
content/rumours/perryn.js
content/scenes/convict_forms.js
content/scenes/core.js
content/scenes/gambling.js
content/scenes/gear_shops.js
content/scenes/harbour_office.js
content/scenes/hunt.js
content/scenes/intro.js
content/scenes/services.js
content/scenes/zones.js
content/sea_events/sea_barge.js
content/sea_events/sea_boat.js
content/sea_events/sea_bottle.js
content/sea_events/sea_dolphins.js
content/sea_events/sea_flotsam.js
content/sea_events/sea_fog.js
content/sea_events/sea_jungle_smoke.js
content/sea_events/sea_lights.js
content/sea_events/sea_seal_rock.js
content/sea_events/sea_squall.js
content/sea_events/sea_wreck.js
content/ship.js
content/tags/tags.js
content/variants/foes.js
content/variants/felines.js
content/variants/npcs.js
content/zones/cavalier_wreck.js
content/zones/desert.js
content/zones/erdwyl.js
content/zones/glacea.js
content/zones/jungle.js
content/zones/kirr_vashah.js
content/zones/pencreak.js
content/zones/perryn.js
content/zones/scalefall.js
content/zones/stangus.js
content/zones/tsuzumi.js
docs/BODY_SYSTEM.md
docs/BODY_TAGS.md
docs/CHEATSHEET.md
docs/COMBAT.md
docs/COMBAT_AUDIT.md
docs/DESIGN.md
docs/FORMATS.md
docs/LORE.md
docs/RESEARCH.md
docs/ROADMAP.md
docs/STYLE.md
docs/WRITER_MAP.md
docs/banned_phrases.txt
scripts/ai.sh
scripts/build.js
scripts/lint_body.js
scripts/lint_content.js
scripts/lint_relieve.js
scripts/make_dither.py
scripts/shot.js
scripts/watch.sh
```
