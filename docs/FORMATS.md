# Data formats: NPCs, sub-areas, dialogue, event cards (built; saves are version 48)

## For outside models (paste this whole file)

**Project.** Formshift is a single-file browser game (HTML/JS): an explicit, kink-friendly furry transformation game in an occult-industrial world. Content is plain JavaScript files under `content/`; the engine is `src/`. You only write content.

**Rules.**
- One file per content id, and the file name is the id (lower case, underscores). Cards, templates, variants and grouped files may hold several entries. The file goes in the folder in the table below.
- Plain JS object literals passed to the `FS.*` call for that type. Do not add engine code, and do not invent fields, cond keys, fx kinds or tags: use only what this file lists. If something needs a new field, say so instead of inventing it.
- Reference ids must exist (items, scenes, enemies, NPCs, cards, forms). Name the ones you rely on.
- Placeholder prose is fine: `(placeholder) ...` or `[placeholder: ...]`.

**Prose style, essentials** (full rules: docs/STYLE.md).
1. Second person, present tense. Plain and concrete; say what happens, in the order it happens.
2. Three registers: plain mechanical game text (cards, buttons, checks); calm storybook narration for places and arrivals; loud, physical, raunchy furry fiction for sex, TF and kinks.
3. Use contractions. No narrator winks, no explaining the joke, no twee phrasing, no LLM-isms ("somehow", "a testament to", "couldn't help but").
4. No em or en dashes; use commas, full stops or a colon.
5. For orgasm always write "cum" / "cums" / "cumming" / "cummed", never "come".
6. Every detail of the player's body comes from a prose tag or sits inside `[if ...]...[/if]` (`[if cock]`, `[cockadj]`, `[if tailed]`...). Never hardcode "your green skin" or "your paws".
7. Body sizes in prose are words (`[cockadj] [bustadj] [vdepth]`), not numbers. Choice labels name the thing, not the mechanic; prices stay.
8. Long scenes split into pages: a scene with one "Continue" choice, chained by `next`.

**Where the file goes.**

| Folder | One file is | Call |
|---|---|---|
| `content/scenes/*.js` | shared scenes | `FS.scene` |
| `content/events/<island>/<id>.js` (or `events/common/`, `events/shared/` for an `at` list) | one event | `FS.event` |
| `content/sea_events/<id>.js` | one voyage event, `at: "sea"` | `FS.event` |
| `content/enemies/<id>.js` | one enemy plus `win_<id>` / `lose_<id>` scenes | `FS.enemy`, `FS.scene` |
| `content/bad_ends/<id>.js` | one bad end and its `more` pages | `FS.badEnd`, `FS.scene` |
| `content/cards/<group>.js` | a group of cards | `FS.card` |
| `content/items/<id>.js` | one item or gear | `FS.item` |
| `content/curses/<id>.js` | one curse | `FS.curse` |
| `content/parts/<species>.js` | one species: parts, genitals, form | `FS.part`, `FS.genitals`, `FS.species` |
| `content/variants/<group>.js` | named bodies | `FS.variant` |
| `content/goals/<id>.js` | one TF goal | `FS.goal` |
| `content/npcs/<id>.js`, `content/dialogue/<npc>.js` | one NPC, its talks | `FS.npc`, `FS.dialogue` |
| `content/kinks/<id>.js` | one kink | `FS.kink` |
| `content/bounties/<file>.js` | contracts or a pool | `FS.bounty`, `FS.bountyPool` |
| `content/zones/<island>.js` | an island's zones | `FS.zone` |

**How it is validated** (in the project folder, with Node.js):
- `node scripts/build.js`: lints, then writes `formshift_prototype.html`. OK looks like `built 13067 lines from 352 content files`. An error names the file, kind and id, and nothing is written.
- `node scripts/lint_content.js`: OK is `content lint: ok`. Warnings (unknown tags and the like) never fail the build; missing scenes, items, parts, enemies or NPCs are errors.
- `node scripts/lint_body.js`: hardcoded player-body words. The known baseline is 10 hits, all in `content/events/perryn/p_gloryhole.js`; a new file should add none.
- `node scripts/lint_relieve.js`: OK is `0 hardcoded part word(s) in relief text`.

## Templates (copy one, change ids and text)

Each names a real file to compare against.

**Scene** (`content/scenes/services.js`, `content/enemies/rat_mugger.js`):
~~~js
FS.scene("meet_x", { text: `(placeholder) ...`,
  fx: [{ k: "flag", f: "met_x" }],                       // optional, runs after the text
  choices: [
    { text: "Pay 5 coin", cond: { coinGte: 5 }, why: "You need 5 coin.", fx: [{ k: "coin", n: -5 }], next: "meet_x_paid" },
    { text: "Try it", check: { stat: "charm", dc: 60 }, pass: { text: "...", next: "meet_x_ok" }, fail: { text: "..." } },
    { text: "Hidden unless you have a cock", cond: { hasCock: true }, ifUnmet: "hide" },
    { text: "Leave" } ] });
~~~
Scene fields: `text`, `fx`, `choices`, `npc` (the NPC pronouns and tags refer to), `variants: [{ cond, text, choices, ... }]` (the first variant whose cond holds overrides those fields; `en_night_play`). A choice: `text`, `cond`, `ifUnmet` ("show" default: greyed with `why`; "hide"), `gates`, `why`, `fx`, `next` (a scene id, or a branch list `[{ cond, next }, fallback]`), `h` (hours), `check: { stat, dc }` with `pass` / `fail` ({ text, fx, next }), `roll: [{ id, w, cond, text, fx, next }]` (hidden weighted outcome), `once`, `xp`.

**Event** (`content/events/perryn/meet_ned.js`):
~~~js
FS.event("p_x", { r: "local", at: "perryn", area: "port_town" /* zone id or list of zone ids */, time: ["evening", "night"], h: 1,
  blurb: "One short line on the card.", title: "A Title",
  text: `(placeholder) ...`,
  choices: [ { text: "Look closer", next: "p_x_more" }, { text: "Walk past." } ] });
~~~
`r`: `local` (needs `at`), `common` (anywhere ashore), `fixed` (with `hours: { from, to }`, optional `days`), `timed`, `unique`. `at` is an island id, a list of island ids (then the file lives in `events/shared/`), `"sea"`, or `"sentence"`. `area` is one zone id. Other fields: `cond`, `fx`, `npc`, `meets`, `cooldown`, `once`, `lasts`, `w`, `weather`, `boost: [{ cond, mult }]`, `warn`, `sea: true`. An event is also a scene: its choices work as above.

**Enemy with win / lose scenes** (`content/enemies/rat_mugger.js`):
~~~js
FS.enemy("x_foe", { name: "X Foe", species: "rat", archetype: "footpad", hp: 30, reason: "none",
  body: { form: "rat", sex: "m", pro: "he", height: 150, coin: 10 },
  tags: ["rat"], kinkTags: ["sweaty"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
  lust: { max: 30, resist: 0, likes: [], dislikes: [], note: "" },
  desc: `(placeholder) ...`, mental: 20, weak: "lust", goal: "hp",
  moves: ["Strike", "Flirt"] });
FS.scene("win_x_foe", { text: `(placeholder) ...`, choices: [{ text: "Take the purse", fx: [{ k: "coin", n: 10 }] }, { text: "Walk away" }] });
FS.scene("lose_x_foe", { text: `(placeholder) ...`, fx: [{ k: "coin", n: -8 }] });
~~~
`moves` is the kit (card ids). Optional: `deck` (a fixed 10-card list), `template` (another species' template), `variants` / `heightRange`, `lossCurseChance`, `lossChoice`, `unfleeable`. `reason`: `none`, `contagious`, `converter`. Then add `{ enemy: "x_foe", w: 2 }` to a zone's `encounters.list`.

**Bad end** (`content/bad_ends/herd.js`):
~~~js
FS.badEnd("x_end", { title: "Title", more: "x_more1", text: `(placeholder) ...` });
FS.scene("x_more1", { text: `(placeholder) ...`, choices: [{ text: "Continue", next: "x_more2" }] });
FS.scene("x_more2", { text: `(placeholder) ...` });
~~~
`more` is an optional continuation scene shown from the end screen; `rescue` is an optional lead-in scene for the rescue. Trigger with fx `{ k: "badEnd", id: "x_end" }`.

**Card** (`content/cards/base.js`): `FS.card("Gnaw", { core: "Physical", sp: "rat", fx: [{ k: "dmg", n: 8 }], text: "Deal 8 damage." });`

**Item / gear** (`content/items/healing_ration.js`, `demon_earrings.js`): `FS.item("x", { name: "X", text: "...", use: [{ k: "hp", n: 10 }], value: 4 });` Gear adds `equip: { slot, wear, ... }`.

**Curse** (`content/curses/rut.js`): `FS.curse("x_curse", { removeCost: 15, stats: { grace: -5 }, text: "..." });`

**Variant** (`content/variants/npcs.js`): `FS.variant("x", { base: "fox", sex: "f", height: 165, build: "chubby", organs: { breasts: 4 } });`

**Goal** (`content/goals/cowgirl.js`): `FS.goal("x", { template: "fox" });` Every form and variant is already a goal; write a goal only to add steps or a gender target.

**NPC** (`content/npcs/perryn_local.js`): see (a) below. **Kink** (`content/kinks/musk.js`): `FS.kink("x", { name: "X", card: "Fantasize: X", text: "...", tags: ["big"], lines: { big: `...` } });` **Bounty** (`content/bounties/crown_contracts.js`): see "Bounty" below.

## Valid values

Generated from the code at the commit that added this section. To refresh: cond keys are `COND_KEYS` in `scripts/lint_content.js`; scene fx kinds are the `case` labels in `applyFx` (`src/scenes.js`); card fx kinds are the `case` labels in `src/combat.js`; sub-tags are `content/tags/*.js`; islands and zones are `content/islands/` and `content/zones/`.

**Cond keys** (a cond is one object; all keys must hold): `hasCard cardTag tag notTag tagAny part notPart color notColor build variant measure fem gender presents mainSpecies spGte hasCock hasPussy hasBalls cockType notCockType pussyType notPussyType plan planFlag size sizeGte sizeLte heightGteIn heightLtIn gaped wearing notWearing blocked notBlocked fits fitsStretch tooBig npcFits npcFitsStretch npcTooBig insert fit fitVag fitAss mutCard canSwap corrGte corrLt willGte willLt lustGte lustLt libidoGte coinGte debtGte debtLt statGte enemyLustGte item notItem hasCurse curse notCurse hasKink kink orient notOrient pregnant eggs bred inHeat flag notFlag tod notTod dayGte weather notWeather found rumour status notStatus named notNamed misnamed npcKnowsName npcUnlocked npcLost npc npcTag stage lustStage affectionGte affectionLt npcLustGte npcLustLt npcFlag notNpcFlag seen notSeen npcWants npcAway npcHere prefers prej notPrej incomeActive notIncome tamFundGte tamFundLt tamFundAfford bounty bountyOutcome bountyGte bountyLt wanted notWanted bountyAfford beak notBeak coinGteFlag repGte hunterPay remote waters aboard sentenced stocksPrisoner stocksOpen shipReported thief extraChoices understands anyOf allOf not`.
Examples: `{ tag: "cock" }`, `{ notFlag: ["a", "b"] }`, `{ anyOf: [{ flag: "a" }, { coinGte: 5 }] }`, `{ statGte: { might: 40 } }`, `{ measure: { bust: { gte: 4 } } }`.

**Scene / event fx kinds** (`{ k: "..." }`): `coin item flag unflag rollFlag flagPart xp stat cap hp healFull lust mental libido corr time status curse uncurse uncurseAll kink unkink trait untrait tf tfPart cowgirl pressure randomTf grow organ color stretch capacity setGenitals plan pro rename copyBody combat learn applyKit deckRoll deckFrom cleanse cleanseCard affection lust(npc) npcFlag npcPro npcAway talk learnName correctName unlockNpc discover unlock moveTo board rumour income incomeStop tamFund debt bounty bountyAccept bountyComplete bountyAbandon bountyCur bountyFight payBounty clearBounty badEnd roll swap swapBack pregnant nights nightsRoll record`, plus engine scene fx for hunts, sentences, stocks, prison and hunters (`hunter sentence prison stocksSwap stocksReport stocksDecline escapeSentence shipReport sell sellAt recruit loseNpc bred climax dispelHex hexGenitals gearSkill stripClothes returnInches sizeThief poster`). Card-only kinds such as `dmg` do not work in scenes.

**Card fx kinds:** on the target `dmg` (`pierce`), `lust foeLust mental skip weaken expose drain stuck tf tfPart cowgirl grow organ randomTf`; on yourself `color block heal selfLust selfMental selfDmg selfStat buff unstick draw pressure corr`. Any may add `chance`, `if`, `vs`, `scale`.

**Core card tags** (required, one): Physical, Magical, Item, Trick, Strategy, Status.
**Registry sub-tags** (`tags`): Stuck, Overwrite, Lust, Defence, Mental, Hex, Ranged, Potion, Hypnosis, Transformation, Unwanted, Gear, Takeover, Kink, Pierce, Telegraph, Cooldown, Clear, Exhaust, Unplayable, Human, Demon, Rat, Stag, Corvid, Goblin, Fennec, Gnoll, Otter, Pig, Seal, Eel, Walrus, Cow, Musk, Bimbo, Milk, Conditioning, Curse, Brand, Lock, Herd, Instinct. Other free labels are allowed but do nothing.

**kinkTags** in use on enemies: big, musky, huge, feet, swallowable, sweaty, proud, wet, watched, hungry, uniform, salty, rutting, mocking, footpaws, fertile, fat, uddered, suggestible, showy, pure, milky, magic, hypnotic, corrupting, breeder, tentacles, tail. A kink's `tags` must overlap the foe's `kinkTags`.

**Islands and zones** (`at` / `area`):
- perryn: port_town (absorbs southern_docks, market_street, fishery), underdock, beach, cave, old_cistern, smugglers_steps
- tsuzumi: courtyard, back_kitchen, fox_steps, swamp, gilded_halls, executive_suites
- stangus: angus_town, hollis_farm, pastures, meadows, bliss, standing_stone
- scalefall: cinder_cave, black_beach, ash_barrens, jagged_peaks, labyrinth
- jungle: fig_hollow, ixhela, sun_temple, lowlands, jungle_hills, tokko_mas, crater
- desert: zahar, port_keene, oasis, pyramid, djinn_bazaar; glacea: research_camp, prison; erdwyl: keenport; kirr_vashah: kirr_gate; pencreak: pencreak_docks; cavalier_wreck: wreck_deck, wreck_hold
- sea: inner_waters, outer_reaches, distant_tides (`at: "sea"`)


These three formats are built and linted. The pilot is `content/npcs/otter_deckhand.js` plus `content/dialogue/otter_deckhand.js`, on Port Perryn (`content/areas/perryn.js`). Everything Writer asked for is in as a default. Every default is one line in `src/constants.js` or a field you can leave out. Prose stays `[placeholder: ...]` with round brackets inside, and no em dashes.

## (a) NPC file: `content/npcs/<id>.js`

```js
FS.npc("otter_deckhand", {
  name: "otter deckhand",
  intro: `[placeholder: shown when you click their name under PEOPLE]`,   // optional, prose tags
  pro: "he",                 // "he" | "she" | "they" | "auto" (from body via the presentation score). fx npcPro changes it in play
  body: { variant: "otter_deckhand" },   // the NPC's full body (docs/BODY_SYSTEM.md): a variant, or form + overrides
  fit: "...", prefer: "...", prejudice: { ... },      // see Fit and prejudice below
  affection: { start: 0 },   // tracks: affection -100..100, lust 0..100 (NPC_TRACKS); start/min/max override
  lust: { start: 10 },
  stages: [                  // affection stages, low to high
    { id: "stranger" },                       // no at: the floor
    { id: "drinking_buddy", at: 15 },
    { id: "regular", at: 40, cond: { npcFlag: "loft" }, sticky: true },
    { id: "cold", at: -20 },                  // negative at: opt-in drop stage
  ],
  lustStages: [{ id: "cool" }, { id: "interested", at: 30 }],
  likes: { furred: 2, otter: 3 },    // affection gains get +sum of matching tags on your current body
  dislikes: { corrupt: -2 },         // these are added too, so write them negative (a gain never flips into a loss)
  schedule: [                        // first matching entry wins
    { away: true, cond: { flag: "otter_deckhand_shipped_out" } },
    { at: "perryn:southern_docks", tod: ["morning", "afternoon"] },
    { at: "perryn:market_street", tod: "evening" },
  ],
});
```

Stages, how they move:
- A stage at 0 or above is reached when the value is at or over `at` (and its `cond` holds). Once reached, it is kept (`STAGE_RATCHET = true`): losing affection does not drop you back.
- Only a negative stage can take over: when affection is at or below its `at`, that stage is current (the lowest one wins). A `sticky:true` stage that has been reached blocks this.
- So a drop is opt-in: no negative stage, no drop. Set `STAGE_RATCHET = false` to make every stage follow the number both ways.
- `[if stage:drinking_buddy]` and cond `{ stage: "drinking_buddy" }` mean "this stage or higher". For a negative stage they mean "this stage or lower".

Form memory: each NPC remembers your form (race plus the prejudice tag) the last time you met. If it changed, `[if formchanged]` is true for that meeting, and the prejudice reaction resets so `[if prejfirst]` fires once more for the new form.

Fx: `{ k: "affection", npc: true, n: 3 }`, `{ k: "lust", npc: true, n: 5 }` (no `npc`: the player's lust, as before), `{ k: "npcFlag", npc: true, f: "loft" }` (`off: true` clears), `{ k: "npcPro", npc: true, pro: "she" }` (`pro: null` back to default), `{ k: "npcAway", npc: true, days: 3 }`, `{ k: "talk", npc: "otter_deckhand", conv: "bar" }`. `npc: true` (or left out) means the NPC the scene or talk is about; a string names one.

Conds: `stage`, `lustStage`, `affectionGte`, `affectionLt`, `npcLustGte`, `npcLustLt`, `npcFlag`, `notNpcFlag`, `seen`, `notSeen`, plus `status` / `notStatus` (timed statuses like drunk). Add `npc: "<id>"` to point at another NPC.

Prose tags: `[npcname]`, `[npche]` `[npchim]` `[npchis]` `[npchers]` `[npchimself]` (capitalise the first letter, `[Npche]`, for a capital), scoped `[npche:nuki]`, `[npcname:otter_deckhand]`; `[liketag]` / `[disliketag]` (the first liked or disliked tag your body has); `[if stage:x]`, `[if stage:npc:x]`, `[if lust:x]`, `[if npcflag:x]`, `[if likes]`, `[if dislikes]`, `[if formchanged]`, `[if prejfirst]` (each takes an optional `:npc`).


## Fit and prejudice

NPCs (`FS.npc`) and enemies may carry:

```js
FS.npc("otter_deckhand", { name: "Otter Deckhand",
    fit: { min: 6, max: 45 },        // cock AREA (length x girth, inches) they can take: below min is "small", above max is "big"
    prefer: { min: 12, max: 30 },    // soft window (optional)
    fitVag: { max: 28 }, fitAss: { min: 4, max: 20 },   // optional, per hole (+ preferVag / preferAss)
    prejudice: { monstrous: "wary", demon: "wary" } }); // derived body or species tag: reaction (any word). The first tag you carry wins.
```

(A 6" human cock is about 8 sq in, 10" is about 24, 14" about 48. See Measurements.)

**Fit** is read against your cock only. No cock: every fit cond is false. No data for that key: only `ok` is true. Prose: `[if fit:small]` too small, `[if fit:big]` too big, `[if fit:ok]` fits (not small, not big), `[if fit:prefer]` inside the soft window; `[if fit:<npc>:big]` names the NPC; `fitvag` and `fitass` work the same (`[if fitass:big]`). Cond objects (choice `cond`, `show`, variants, roll outcomes): `{ fit: "ok" }`, any-of with a list `{ fit: ["small", "ok"] }`, `fitVag`, `fitAss`, and `npc: "<id>"` to name the NPC for that cond.

**Prejudice** reads your form (tags and species). Prose: `[if prej]` any match, `[if prej:wary]` that reaction, `[if prej:<npc>:<reaction or any>]`; `[prejtag]` is what triggered it (`monstrous`), `[prejreaction]` the reaction word; both are empty with no match, and `[prejtag:<npc>]` names an NPC. Cond objects: `{ prej: true }` (any), `{ prej: "wary" }` or a list, `{ notPrej: true }`. First reactions pair with `[if first]`: `[if first][if prej]...[/if][/if]`. A worked example is `content/events/tsuzumi/t_porters.js`.

## (b) Sub-areas: `content/areas/<island>.js`

```js
FS.areas("perryn", {
  southern_docks: { name: "Southern Docks", dock: true, danger: "safe",
    desc: `[placeholder: first visit and Look around]`, brief: `[placeholder: revisits]`,
    links: { market_street: true, underdock: true, fishery: { h: 2, oneway: true } },   // true: no set time; a number or h: set hours
    services: [ ... ] },             // this area's Here list (right menu). Island services appear here only if everywhere: true
  underdock: { name: "Underdock", danger: "dangerous", desc: `...`,
    encounters: { list: [{ enemy: "rat_thug", w: 2 }] },   // chance defaults from DANGER (rough 0.25, dangerous 0.45)
    lock: { cond: { flag: "x" }, why: `[placeholder: shown on the greyed button; prose tags work]` },
    events: ["p_rumour_angus"] },
});
```

- Exactly one `dock: true`. Local moves cost no time by default: `true` means 0 hours. Give a number (or `{ h }`) only when the writing asks for a walk that takes time; that cost applies to everyone. A player whose body has the `slow` tag (a heavy taur body: stocky or 210 cm and up; any part can also carry `slow` in its tags) pays the link's hours, or 1 where none is set. A link is two-way unless `oneway`.
- `danger`: `safe` | `rough` | `dangerous` sets the default encounter chance (`DANGER`); it may be conditional (see (g)). Only a sub-area that can actually ambush you (an `encounters` list with a chance above 0) is marked, with "Dangerous" (`dangerLabel` overrides, prose tags work). Safe and rough show no label.
- `desc` shows on the first visit and on Look around; `brief` on later visits (no `brief`: `desc` every time). `[if firstvisit]` is true on the first visit.
- `lock.hidden: true` hides the link until open.
- An island with a `content/areas/` file uses this system. Other islands keep `areas` inside `FS.island` and work as before, except moving between their areas is also free (1 hour when `slow`). Their areas are marked Dangerous the same way.

Port Perryn now: Southern Docks (dock, safe, the old docks text), Market Street (safe, new placeholder), Underdock (dangerous, the old Underbridge text and its ambush at 0.4), Fishery (rough, placeholder, no encounters yet). Old saves move `docks` to `southern_docks` and `underbridge` to `underdock`.

## (g) Islands and zones: `content/islands/<id>.js` + `content/zones/<id>.js`

A **zone** is one place on an island: `FS.zone("<island>", "<zone id>", { ... })`, one small entry in `content/zones/<island>.js` (file name = island id; the lint checks it). Adding a place is that one entry plus (if it is a destination) a link from a neighbour.

Zone fields (all the sub-area fields in (b), plus): `kind` (free label: town / wild / farm / dungeon / interior / prison / stub; informational), `danger` (a level word, or a **conditional** `{ base, when: [{ cond, level }] }`, last matching `when` wins), `encounters: { list, chance?, chanceWhen? }` (the chance defaults from the *current* danger level, so conditional danger just works; foes may carry `cond`, and `evenSafe: true`: while the place encounter chance is 0 (safe), only `evenSafe` entries can ambush, at `EVEN_SAFE_CHANCE` 0.25, if their own cond holds (the night werewolf in the St Angus meadows); `chanceWhen: [{ cond, chance }]` replaces the chance while a cond holds, last match wins, e.g. the Underdock: 0.15 by day, 0.65 at night), `lock: { cond, why, hidden? }`, `services`, `dock: true` (exactly one per island), `landmark` + `discover` (hidden until found), `links: { other: true | hours | { h, oneway, trek } }`, `accost: { chance, scene, cond? }` (a generic *common* explore card here may turn into that scene: the "guards accost you" hook), `air: { h, cost?, free?: cond, cond? }` (a sea-plane / paid-pilot route to this zone from anywhere on the island), `aliases: [old ids]` (old area ids that now mean this zone: events, NPC schedules, saves) and `absorbs: [old ids]` (aliases, and the old area's services / flavour / links merge into this zone and it is dropped).

Island fields: `range` (0 to 3: the tier needed; core upgrades are the placeholder flags `core_upgrade_1..3`, see `RANGE_FLAGS`; `rangeNow()`), `access: [{ cond, why }]` (extra requirements, e.g. `hull_reinforced` for Scalefall), `travel` (`"sail"` default; `"trek"`: every zone link is a trek (`TREK`: hours, small HP drain, a hook for fewer choices later; the zone link flag `trek: false` opts out); `"plane"`: needs the `sea_plane` flag), `noCharter: true` (no passage on other boats), and `lock` (hidden until discovered, as before). `islandLock(id)` combines them. Sailing hours: `FS.seaHours` pairs are optional (default 8).

Conditions, in flags (placeholders until a quest sets them): `hollis_angered` (St. Angus pastures), `nuki_task_1` / `nuki_task_2` (Tsuzumi gilded halls / suites; Nuki is away, so his events do not deal, until `nuki_direct`), `hull_reinforced`, `sea_plane`, `core_upgrade_1..3`, `desert_clue`, `exiled_glacea`. Glacea exile: a Crown bounty of `EXILE.bounty` or more sends `goToPrison` to Glacea's prison zone instead of Perryn's cells (placeholder threshold).

`FS.finish()` (appended by the build, after all content) resolves aliases / absorbs, remaps old area ids in links, events and NPC schedules, and builds the two-way links. The old inline `areas:` of an island and `FS.areas` (Perryn) still work. Saves: migration v42 maps old `island:area` keys through `AREA_ALIAS`. Per-island "what the player influences" notes: `docs/WORLD.md`.

**Delve / zone depth.** A zone with `delve: { max, labels?, retreat?, lockExit?, noAdvance?, deeperText?, shallowerText?, retreatText? }` has a depth track, `state.depth` (0 = entrance .. `max` = deepest; old saves start at 0).
- `max`: deepest level. `labels`: `max + 1` names for depths 0..max (fallback "Entrance" / "Depth N"). `retreat: true`: while depth > 0 the zone's exits are replaced by "Head back toward the <previous label>" (1h, depth -1, then the zone rolls its ambush as usual; that ambush does not push you deeper again). `lockExit: true`: same exit block without a way back, so only an fx can bring depth to 0 (story dungeons). `noAdvance: [event ids]`: cards that are not a step. `deeperText` / `shallowerText` / `retreatText`: custom lines and button text.
- Advancing: each event card you pick, and each ambush you fight or try to escape, is one step. When it is fully over (after its scenes and any fight and post-combat scene) and you are still in that zone and not at a bad end, depth rises by 1 (up to max) and the log adds `deeperText` (default "You find yourself having wandered deeper into the <zone>."). An event that starts a fight counts once. At max nothing is logged.
- Moving to another zone or island resets depth to 0. Exception: a zone with `inDelve: "<delve zone>"` (or a list) is inside that delve: it stays reachable at any depth, and walking between it and the delve keeps your depth (Ren's House in the swamp).
- Conds: `depthGte: N`, `depthLt: N`, `depth: N` (exact), `depth: { gte, lte, lt, eq }`. Fx: `{ k: "depth", n: <delta> }` or `{ k: "depth", set: <N> }` (clamped 0..max); an event that changes depth itself is not also advanced by its own step.
- UI: in a delve zone the location header shows the depth, e.g. "Cave · Deep (2/3)".
- Now on: Perryn Cave, Desert Pyramid, Scalefall Labyrinth, Tsuzumi Swamp (all max 3, retreat). Encounters are not depth-gated unless content adds a depth cond.

## (c) Dialogue: `content/dialogue/<npc>.js`

```js
FS.dialogue("otter_deckhand", {
  bar: {
    label: "Buy the otter a drink",   // the opener: shown under the NPC in PEOPLE and as a numbered line in the sub-area (no label: the key, "Bar")
    cond: { ... }, h: 1,                              // optional; h = hours it costs (TALK_HOURS)
    start: "hello",
    end: { fx: [...], next: "otter_bar_end" },        // runs when the talk ends; next is a scene
    nodes: {
      hello: {
        narr: `[placeholder: narration, shown in italics]`,   // optional
        say: `[placeholder: his line]`,
        again: `[placeholder: shorter line when you come back with back:"hello"]`,
        alt: [{ cond: { stage: "cold" }, say: `...` }],      // first match replaces say
        fx: [...],                                            // runs on arrival
        interject: [{ cond: { corrGte: 20 }, who: "something below your belt", say: `...`,
                      choice: { text: "...", next: "voice" } }],
        choices: [
          { text: "[placeholder: ask about his ship]", once: true, fx: [...], next: "ship" },
          { text: "...", check: { stat: "charm", dc: 60, mods: { otter: 20, corrupt: -10 } }, pass: "story_ok", fail: "story_bad" },
          { text: "...", check: { stat: "might", dc: 70, red: true }, pass: "dare_ok", fail: "dare_bad" },
          { text: "...", cond: { stage: "drinking_buddy" }, why: "He does not know you well enough yet.", next: "loft" },
          { text: "...", next: [{ cond: { seen: "ship" }, node: "a" }, "b"] },   // branch list, last is the fallback
          { text: "...", back: "hello" },
          { text: "...", next: "end" },
        ] },
    } },
  shared: { bye: { say: `...` } },     // nodes any conversation can use
});
```

- Shown in the main text area: narration, then `NAME: line`, then numbered clickable lines. Your pick is echoed as `YOU: line`.
- Checks: d100 + stat + mods against the DC (see "Stats"). The button shows the net chance and the mods from your form. White by default: after a fail it locks until a new day, or until affection or the affection stage changes. `red: true` is one chance only.
- `mods` keys are body or species tags (`otter`, `furred`, `corrupt`, ...). The lint warns on unknown tags.
- `once: true` greys the choice after use; `once: "hide"` removes it.
- **Choice gates** (dialogue, scene and event choices alike): `cond` plus `ifUnmet` says what a failing cond does.
  - `ifUnmet: "show"` (the default): the choice is listed greyed out and locked, with its `why` on it (else "Not available."). Use it when seeing the option is the hint.
  - `ifUnmet: "hide"`: the choice is not listed at all until the cond holds. Use it for options that would spoil a secret or make no sense for this body.
  - Both at once: `gates: [{ cond, ifUnmet, why }, ...]`. Any failing hide gate hides the choice; else the first failing show gate greys it with its `why`. Example: `gates: [{ cond: { tag: "cock" }, ifUnmet: "hide" }, { cond: { fit: ["small", "ok"] }, why: "Too big for the porter." }]`.
- `[if seen:node]`, `[if seen:conv.node]`, `[if seen:npc:node]`, cond `{ seen: "node" }`.
- A node with no choices gets a plain Leave line. `"end"` or a missing node ends the talk.
- Speech filters (`SPEECH_FILTERS`): stammer (curse Hair Trigger), drunk (status drunk), bimbo (flag `bimbo`, no curse sets it yet), goblin / fennec / gnoll (cond `mainSpecies`: the convicts' voices), feral (tag `monstrous`, any other beast body, using its species' noises from `SPECIES_NOISE`). Species voices and feral get stronger the more non-human your visible parts are. Only the altered line shows. `alt: [{ cond, text }]` on a choice is a hand-written line that wins over the filter. `filter: false` turns it off for that choice. Only spoken labels (wrapped in straight or curly quotes) are filtered, inside the quotes; plain action labels are not.
- `interject` (body voices) is Writer's proposal and still waits for the user's okay. It is optional; leave it out and nothing changes.
- Talking: there is no generic Talk button. PEOPLE lists the NPCs present (per their schedule) by name only. Clicking a name logs the NPC's `intro` (an optional NPC field, prose tags work, `[npche]` etc. mean that NPC; a placeholder shows if it is missing), then puts the openers inline under the text: one per available conversation, using its optional `label` (with no label, the key made readable: `bar` shows as "Bar"), then a last line "Leave [npchim] be." (`UI_STRINGS.leaveNpc`) that goes back to the sub-area. NPCs are not listed in the sub-area's numbered lines; mention them in the area text if you want them noticed. In the Classic look the openers are buttons under Services. Fx `talk` starts a conversation from a scene or event without the schedule check.
- The conversation is one transcript in the main text: `NAME – line` (name in caps and colour), your pick echoed as `YOU – line`, body voices as their own coloured lines, and the numbered choices as plain lines straight under the last line. Earlier exchanges stay above, dimmed. Number keys 1 to 9 pick.

## (d) Event cards ashore

Cards no longer come as a fresh hand after every action. Each area (or sub-area) keeps its own cards, stored in the save (`state.areaCards["island:area"]`, each card with the hour it leaves).

- **Random cards** (`r: common | local | timed | unique`): every in-game hour each area rolls its `drawChance` and, on a hit, adds one eligible card it does not already have, up to its `cap`. When several hours pass at once (rest, travel, a long scene), it rolls once per hour. Areas you are not in catch up when you next look (at most 24 hours back).
- A random card stays `EVENT_LASTS` (6) hours. `lasts: N` on the event overrides it. Picking a card removes it. A card whose `cond` or `time` stops holding is hidden until it holds again or it leaves.
- **Fixed cards** (`r: "fixed"`): `hours: { from, to }` (whole hours, `to` below `from` runs past midnight), optional `days: ["mon", ..., "sun"]` (day 1 is a Wednesday) and `cond`. They are on the table for that window every day, and picking one hides it until the next day's window (`unique: true`: once only). They do not count toward the cap, and the card shows its hours.
- Area settings, on any area: `drawChance` (default `DRAW_CHANCE` 0.25, every value times `DRAW_MULT` 1.3; the busy Southern Docks, Market Street and Tsuzumi Veranda use 0.38, St. Angus Farmlands 0.33) and `cap` (default `CARD_CAP` 4; the Veranda has 4). All defaults are in `src/constants.js`.
- Ambushes are unchanged: in a place with an ambush list, each action can still turn the table into one Trouble card. The random cards wait underneath and are there again afterwards.
- An ambush entry's `escape: { text, cond, h, fx }` is shown when its `cond` holds and always works. Add `check: { stat, dc }` (and `fail: "text"`) to roll instead: a failed roll logs `fail` and starts the fight (the Crown patrol uses this, always offered).
- **Coin gains and prices.** Any `{ k: "coin", n }` with n > 0 pays `n` x `COIN_GAIN.mult` +/- `COIN_GAIN.spread` (random, `src/constants.js`); add `exact: true` for stakes and fixed sums (gambling wins). A choice whose fx `unlock`s an island charges `UNLOCK_COST[island]` (or the fx `cost`) and shows it on the button.
- At sea nothing changed: a voyage still deals one hand.

Converted to fixed: Lantern Market (Southern Docks, 18:00 to 24:00, the daily market), Nets at Dawn (Southern Docks, 05:00 to 09:00), Dawn Milking (Farmlands, 05:00 to 08:00), Barn Dance (Farmlands, 19:00 to 23:00, Friday and Saturday), Evening Show (Veranda, 19:00 to 23:00), the Gaming Floor (Veranda, opens 18:00 to 04:00) and Tanuki Porters (Pier, 07:00 to 17:00, their working hours).

## (e) Cards and movesets (combat v0.9, persistent decks v0.10)

**Turn.** You play ONE card (click it or press 1-9) or Pass (+3 block). Then the foe plays one. Each side draws a fresh hand every turn. There is no energy.
**Win or lose** (both sides): HP to 0 or Lust full. Will erosion (hypnosis, herd conditioning, some demons) also ends it: a fighter whose Will was drained this fight and is at `WILL_BREAK` (3) or lower loses. `state.lastEnd` is `hp`, `lust`, `mental` or `submit` (tags `byHp`, `byLust`, `byMental`, `bySubmit`). Every cause uses the same `lose_<id>` / `win_<id>` scene.
**Will in a fight.** There is no Mental bar any more. A `mental` effect drains the target's Will for the fight (its number, in Will; card numbers were halved in v0.29 so balance is unchanged, at least 1); `selfMental` gives back only what this fight took. The drain clears when the fight ends. Losing this way costs `WILL_LOSS_STRAIN` Will for real, never below `WILL_BREAK`. Out of fights, Mental effects move `c.strain` (Will lost until restored, n x `MENTAL_TO_WILL`); Will 0 out of a fight is the Hollow bad end. Conds are `willGte` / `willLt` (Cold Logic at Will 18+, Intrusive Thought under 8 / 4); under Will `WILL_LOW` (4) compulsions bite. Card texts still say "Mental".
**Sheet** (yours and every foe's): HP, Lust, block, and a deck. Hand size = 3 + floor(Wit / 18) + `mods.handSize`, then -1 if Will is under `WILL_LOW` (4) and -1 if Wit is under 9, held to 1-5. Fight-scoped Wit drain/buffs recompute this on the next draw, and card bonuses recompute when a card is played. The lust flood still swaps hand slots for pink cards.

**Persistent decks (v0.10, `src/deck.js`).** Every combatant stores its deck: `c.deck`, `DECK_SIZE` (10) card instances `{ u, id, src, item, was, from, mut, form, o }` (`o` is its origin: body, mind, taint, item or status). Nothing re-derives it; events change it, and a body swap hands the whole list over (a `keepOnSwap` card trades back to its mind).
- **Start:** `BASE_DECK` (Strike x5, Guard x3, Flirt, Focus) plus your equipped item cards (`START_GEAR`: the Pistol, which takes a Strike). A named foe keeps its `deck` (10 card ids: imp, pig pirate). Any other foe's deck is generated at spawn: its kit (`moves`) plus its species template (`template` overrides), then baseline cards.
- **Templates** (`content/templates/`, docs/COMBAT.md §5): `FS.template(species, { body, pools, weights, becomes, need, taint, sticky })` and shared `FS.cardPool` lists ("@id" in a pool). Template cards and part `cards` are what a mutation or a TF deck step can turn a card into. A card's `needs` (a cond) gates it; losing it reverts the card. fx `{ k: "applyKit", id, instant }` works an enemy's kit into your deck.
- **Mutations are chance rolls, per mutable deck card:** on gaining a part (`MUT_GAIN`, that part's and its species' entries), on an event's `{ k: "deckRoll", chance }`, and at max Lust or Will worn to `WILL_BREAK` (`MUT_BREAK`, any eligible entry; an unlucky break can rewrite most of a deck). A hit turns the card into a random eligible entry; a pool's `becomes` for that card wins when the pool applies. The card keeps `from` (what it was).
- **Reverting:** a form card whose need fails (the part was changed back) turns back on its own. Sticky pools (`revert: false`: lust, bimbo) and Corruption cards stay until cleansed. The healer's "Ask to be cleansed" lists each mutated card (`CARD_CLEANSE_COST`).
- **Curses:** `cards` come in when the curse arrives and leave with it. A lock accessory's `mutate` card arrives once and stays (it is a cow card, not a curse card); `lockForm: <species>` keeps that species' mutated cards from being cleansed while worn. Taking the lock off reverts nothing.
- **Gear:** an item with `equip` is an instance in `c.gear` `{ u, id, skill, card, on, protect }`. `equip.pool` / `equip.skill`: the cards it can give and the default (stats don't pick it; the Port Perryn gunsmith changes it for `GEAR_SKILL_COST`, giving a fresh card). Equipping puts the item's own card instance in a baseline Strike / Guard slot; putting it away takes it back, mutations and all, so re-equipping returns the same card. A second copy is a separate instance with a fresh card. `equip.protect`: a charm; while worn, the card you Ward in SELF > Deck can't mutate.
- **Consumables** (`card`, no `equip`): not in the stored deck. In a fight, one card per kind you carry joins the draw pile (the Pack).
- **Temporary flips** never touch `c.deck`: fight-only grants (`FS.grant`, `content/cards/grants.js`: Cold Logic at Will 18+, Intrusive Thought under 8 / 4; docs/COMBAT.md) and the lust flood end with the fight.

**Card fields.**

| Field | What it does |
|---|---|
| `text`, `fx` | Required. |
| `core` | Required. One of Physical, Magical, Item, Trick, Strategy, Status; shown on the card face. Item cards default to Item, kink cards to Status. |
| `tags` | Free sub-tags, shown on hover. Ones a mechanic reads are in the tag table (below). Most tags are read off the fx, so only add the ones that aren't, like Hex, Potion, Demon, Cow or Hypnosis. |
| `replaces` | A card id or a list. |
| `cd` | Turns before it can be played again. |
| `tele` | A foe winds it up a turn ahead (shown in its Next line). |
| `keepOnSwap` | A learned card that stays with you when bodies swap. |
| `exhaust`, `unplayable`, `trig`, `clear` | Clear = head-clear against the flood. |
| `sp` | Its species. This adds the species tag (Demon, Rat, ...). |
| `junk` | An unwanted card (Throb, Moo). |

**Effect kinds.**
- On the target: `cowgirl {n}` (n steps of the cowgirl goal, `content/goals/cowgirl.js`; same as `tf { form: "cowgirl", n }`), `organ` / `color` (docs/BODY_SYSTEM.md), `dmg` (with `pierce`), `lust`, `mental` (erodes Will), `skip` (they lose the next move), `weaken` (their next attack is halved), `expose` (Analyze: the next hit on their weak track lands x1.5), `tf {form, n}`, `tfPart {slot, id}`, `grow {what: cock | bust | ass | height | auto, n}`, `foeLust`.
- On yourself: `block`, `heal`, `selfLust`, `selfMental` (only wins back Will this fight took; a negative n drains your Will), `selfDmg`, `draw`, `pressure`, `corr` (the caster gains Corruption).

Any effect may add `chance`, `if` (a cond on the caster) or `vs` (on the target: `noBlock`, `hpBelow`, `lustAbove`, as fractions). `scale {sp, n}` adds n per part of that species, capped at +4.

**Tags** (`content/tags/tags.js`, `FS.tag`). Each tag has a rules line, which shows in the tooltip when you hold a card (long hover, or long press on a phone). Tags are read off the card:
- `dmg` gives Physical, unless the card is a Hex or Potion.
- `lust` gives Lust, with the same exception.
- `mental` gives Mental.
- `block` without `dmg` gives Defence.
- tf fx give Transformation.
- Pierce, Telegraph, Cooldown, Clear, Exhaust, Unwanted, Item, Kink and Takeover come from the matching field.

A few tag fields change numbers:
- `boosts` + `stat`: +1 per `STAT_CARD_DIV` (20) points of the stat on that effect kind. Physical uses Might, Lust uses Charm, Mental uses Wit, Defence uses Grace. Hex uses Will instead, and Potion uses no stat (`overrides`).
- `resist`: the target's stat takes 1 off per `STAT_CARD_DIV` (20). Hex and Mental use Will. `mods.mentalResist` takes more off Mental.
- `plusNoBlock`: the Potion splash. `plusWillBelow`: Hypnosis.
- `scaleSp` / `per` / `cap`: Cow.

The tooltip shows what your stats add right now. Tag mods for curses and parts:
- `lustTakenVs_<body tag>`: more lust from foes with that tag.
- `lustTakenTag_<Tag>`: more lust from cards with that tag.
- `cardBonus_<Tag>`: added to every non-conditional hit of your cards with that tag (same per-hit rule as stat scaling).

Demon's Brand = `lustTakenVs_demon` + `lustTakenTag_Hex` + `cardBonus_Demon`.

**Enemy fields.** `hp`, `lust.max`, `weak` (hp, lust or mental; mental falls back to lust if you have no Mental cards), `goal` (what its AI favours; `mental` needs a Mental move), `moves`.
**Curses** may carry `tags`, `cards`, `icon` and `brief` (the status chip in a fight; hold it for the full text and tags). Herd fields:
- `locks: [slots]` + `lockSp`: those slots can't change while they are that species.
- `lockGrowth: ["bust"]`: no shrinking.
- `autoLoseVs: <body tag>` + `submitText`: the fight is lost before it starts.
- `noLeave: <island>` + `noLeaveWhy`: you can't sail away.

**Deck changes are events.** When a card mutates or reverts, in or out of a fight, it logs "Your X becomes Y" and shows a dither dissolve: on the card if it is in your hand, else in the small reveal box.

**Scene fx for random outcomes.**
- `{ k: "roll", list: [{ id, w, cond, text, fx }] }`: one weighted outcome. This is the choice `roll` format, used inside fx (the Herd Bull's loss pool).
- `{ k: "rename", names: [..], text }`: a new current name. `[newname]` in the text is the name; the original stays in the hidden record.
- `{ k: "copyBody", npc | variant | enemy, name, pronouns, text }`: your body becomes a full copy of the target body (parts, frame, organs, colours, height, traits...). No target = the current foe, or the last foe fought in a loss / win scene. Not a swap: your mind, true name, deck, kinks and curses stay. `name: true` copies the public body name, `pronouns: true` copies pronouns. A curse can run fx at the start of a fight with `onFightStart: [fx]`, and `clearOnFightStart: true` removes it then (demo: curse `mirror_hex`).
- `{ k: "badEnd", id }`: a bad end, unless bad ends are switched off. Every bad end (this fx, and the engine ones: corruption 100, Will 0) goes through one path (badEnd in src/player.js). Dormaus-style: the bad end's `text` is logged first, and only then the end screen offers "Load a save" (primary), "Continue" (only if the bad end sets `more: "<scene id>"`, a continuation scene; when that scene ends the end screen comes back) and "Save me, someone!" (the Feathered Stranger, with the cost shown). The rescue: first one free, then 50, 100, 200... doubling (state.rescue = { uses, lastUsed }, uses falls by 1 per in-game day; constants RESCUE_BASE). The bad end can set `rescue: "<scene id>"`, a lead-in scene (FS.strangerLine in content/scenes/stranger.js) that plays before her scene; after it you are back in play, softened. If you cannot pay, pressing the rescue button logs "*Nobody comes. Game over: load a save.*" and the end screen stays.

## (f) Hover lore

Mark any prose or UI text with `{{Name}}`, or `{{Name|shown words}}`. It renders dotted and coloured. Hovering it, or tapping it on a phone, shows the glossary text. Use it where a lore term helps, sparingly, not on every proper noun. Entries are data: `FS.lore("Name", { text, aka: ["other spelling"] })` in `content/lore/lore.js`. The lint fails on a mark that names no entry. Placeholders so far: St. Angus, Hollis Farm, Temperance Flock, Crown Maritime Company, Corruption, Pencreak.

## Pace and copy

**Pace.** Content writes a TF as small steps: most content uses `{ k: "tf", form, n: 1 }`. Each TF use has a part slot (its `n` is the base, at most `TF_STEP_MAX` 3) and a separate size slot (`TF_SIZE_BASE` 3), and each slot's count can explode (see section "Goals" in BODY_SYSTEM.md). The lint warns on any `tf` / `cowgirl` / `grow` with `n` above 2. One-shot full TFs (Beppo's idol) use a batch of `tfPart`. A body swap exchanges whole bodies.

**Copy.** The game is learned by playing. Choice and service text names the thing, not the mechanic: "Ask to be cleansed", "A warming tonic (10 coin)", not "+10 Libido". Prices stay; stat thresholds, TF amounts and loot amounts do not. Small faded explainer lines are Debug view only (`dbgNote` in src/ui.js). Card tooltips are the exception: cards are a card game, and their rules text is exact.

**Species names** are sex-aware: a species may set `labelF` (bull: minotaur / cow-girl; stag: stag / doe, and doe-taur), used by the sidebar, the summary and a foe's Look line (`speciesLabel(k, body)`).

**An empty table.** When an area has no event cards left (or none available), the hand shows one bare placeholder card, "Nothing stirs" (`US.emptyTitle` / `US.emptyText`). The wait (zzz) / rest button still works.

## Event cards: blurb and warn

An event's card shows its title, its hours and one line: `blurb`, a short sentence that says what is there ("Some otter sailors are playing dice."). The detail belongs in the scene `text`, which the card no longer shows. Lint warns when a blurb is missing or longer than 60 characters. The rarity has no text label on the card (its colour and symbol show it), and content tags such as Transformation or Corruption are shown in the Debug view only.

`warn: "tf" | "badend" | "kink"` marks heavy content: forced or very obvious transformation, a bad-end risk, or an uncommon kink. The card gets the warn colour and a corner symbol for the kind (◈ tf, ☠ badend, ♥ kink), with the words on hover. Leave it off for ordinary events; most events should have none.

```js
FS.event("p_dice", { blurb: "Some otter sailors are playing dice.", r: "local", at: "perryn", area: "southern_docks", title: "Otter Dice Game", h: 1, text: `...` });
FS.event("p_gloryhole", { blurb: "A hole in a wall under the bridge.", warn: "tf", ... });
```

## Character creation

Menu > New starts a clinical step sequence in the main UI (scene text + option buttons, both layouts), not a floating overlay. One short prompt per step, a running summary, Back, and a confirm screen that reuses `describeBody`. Engine: `src/create.js` (it only walks the options). **The options are data**: `content/creation/presets.js` (`FS.createOpt`, table `CREATE`). Steps: origin (species), name (inline field; empty = "Wanderer") + pronouns, build, height, **sex** (a flavoured pick, TiTS style: Woman / Man / Cuntboy / Herm, each a base body + chest/genital config), **shape** (that sex's 3 presets batching chest, rear, cock/balls, pussy), skin tone (skipped for an orc covering), attraction, and an **origin story** (`background`: Fisher +luck, Slacker +0). `FS.createOpt("sex", id, { label, line, base: "f"|"m"|"herm", flat?, def, shapes: { id: { label, line, ass, breasts?, len?, thick?, balls?, depth?, loose? } } })`; `FS.createOpt("background", id, { label, line, stats, coin, flag })`; `FS.createOpt("prompt", step, { text })` overrides a step prompt. Adding a sex option, a shape or an origin = one entry, no code. All copy there is [placeholder]. `identity.orig` is written on confirm, then `intro_pencreak` / `intro_currents` play. `skipIntro` (dev) and a New run after a bad end skip the wizard and reuse the last confirmed options (an old opts `sex: "m" | "f"` still works).

## Stats

Six stats (might, grace, wit, will, charm, luck) on a ~0-100 scale; new characters start about 12-30 (base 18, origins and background nudge it). Floor 0. There is **no hard cap in code**: each body has a base cap per stat (`c.caps`, default `STAT_CAP_DEFAULT` 100) and **cap mods** move it. The same table caps `lust` (max Lust, `maxLust(c)`) and `libido`.
- **Cap mods** (`capMods: { wit: -15, lust: 20 }`, keys = stats, `lust`, `libido`): on a **part**, a **trait**, a **curse** (while active), worn gear (`equip.capMods`), a **status**, a species while it is most of the body (`SPECIES_CAPS` in `src/constants.js`: bull, gnoll, demon), or a player flag (`FLAG_CAPS`: bimbo). Fx `{ k: "cap", s: "wit", n: -20 }` moves the body's base cap for good. A stat is held between 0 and its cap (`statOf`); a gain stops at the cap, a loss always lands. Examples: minotaur / bovine (Wit cap -40, Might +30, lust and libido +30), bull head (Wit -10), gnoll head (-15), Cowbell (Wit -15), Scholar's Spectacles (Wit +10), Drunk (Wit -20), bimbo flag (Wit -50, Charm +25, libido +25).
- **Conversion from the old 1-10 scale:** base x6; additive modifiers (curse, gear, species, torso, trait, status, level gain, `bodyStats`, the `stat` and `selfStat` fx) x5 (`STAT_STEP`; a level adds +5); `statGte` thresholds x6; gate and escape numbers x6; `dumbAs.witBelow` x6 (18 and 12); DC = 10 x old - 20; dialogue check `mods` x10.
- **Checks:** d100 + stat (+ mods) >= DC. Chance = (101 + stat - DC) / 100. A DC of 60 is a 60% test for an 18-stat character; each 5 points moves it 5%. Flee: d100 + Grace + Luck against the foe's (`FLEE_FOE_STAT` 18).
- **Cards:** +1 per `STAT_CARD_DIV` (20) points of the matching stat (and the target's Will takes 1 off per 20). Hand size: `3 + floor(Wit / HAND_WIT_DIV)` (18), then -1 if Will is under `WILL_LOW` (4) and -1 if Wit is under `HAND_WIT_LOW` (9), held to 1-5. Gambling: chance moves `statPer` (default `BET_STAT_PER` 0.0033) per point above `BET_STAT_MID` (30).
- **Fight drain / buff:** card fx `{ k: "drain", s, n }` hits the target, `{ k: "buff", s, n }` the caster, for this fight only (`F.fightStats`; stacks; no upper cap in a fight, floor 0; cleared when the fight ends). Log lines look like `-8 Wit` / `+10 Might`. Optional `lasting: { chance, base, capTemp }` on a drain (or the foe: `lasting` on the enemy) can, on a **loss**, keep 1-3 base points (`base: [1, 3]` or a number) and/or apply a temporary cap cut status (`capTemp: { n: -15, hours: 8 }`, or just a number; ids `drain_<stat>`). Rest, a clear-headed tonic, the healer's draught, or time (`fx: { k: "clearDrain" }`) lifts the cap cut. Flee does not carry it over.
- **Sheet:** a stat shows `value/cap` when its cap is not 100 (the Lust bar and Libido do the same). Saves: migration to v37 multiplies each body's stats x6, `lvStats` and `bodyStats` x5, and stores the default caps.

## XP

Levels, XP and level picks belong to the mind: a swap leaves them with you, and every foe body has a level (enemy field `level`, default 1). XP comes from:

- winning a fight (beaten, overcome or broken): `XP_WIN + XP_PER_FOE_LEVEL` times the foe's level;
- reaching a new, higher relationship stage with an NPC: `XP_NPC_STAGE`;
- one-time successes: `xp: N` on a choice, on a check's `pass` branch, or on a roll outcome. It is paid once per run for that choice or outcome (a check pays only on success);
- fx `{ k: "xp", n, key?, why? }`: pays straight away. `key` makes it once per run (stored as `fx:<key>`); `why` is the short reason in the muted line (`(+5 XP: followed the scent)`). With no `why` the line is `+5 XP.`;
- **token firsts, automatic** (`XP_FIRST` in `src/constants.js`, paid once per key by `firstXp`, `src/player.js`): first conversation with each NPC (5), first visit to each area (3) or hidden landmark (5), a landmark found (5), each rumour read (3), first landfall on an island (8), a new sailing destination unlocked (5). Each logs a muted `(+N XP: reason)` line (strings `xpFirst`, `xpWhy`). Writers add nothing for these; use the fx or `xp: N` on a choice for anything else worth a pat on the back (investigating, a clever answer, a hard-won favour). Keep it small: +3 to +10.

Each level costs `XP_BASE + XP_STEP` per level above 1 (placeholder, gentle) and gives `LEVEL_HP` max HP plus a pick: one stat +`LEVEL_PICK_BIG` (10), or two stats +`LEVEL_PICK_SPREAD` (5) each (the sheet button; NPCs pick automatically). Picks are `c.levelPicks`. fx `{ k: "levelPick", s }` and `{ k: "levelDrain", n? }`. The numbers are in `src/constants.js`.

```js
choices: [{ text: "Mend it", check: { stat: "might", dc: 70 }, pass: { xp: 15, text: `...`, fx: [...] }, fail: { text: `...` } }]
```

## Tam's fund

The coin you give Tam toward his own ship or a mana-engine. The goal is `TAM_FUND_GOAL` (180) in `src/constants.js`.

- Fx `{ k: "tamFund", n }` gives n coin, or `n: "rest"` for whatever is left. It never takes more than you have or the goal needs. Filling it sets flag `tam_funded`.
- Conds: `tamFundGte: N`, `tamFundLt: N`, `tamFundAfford: true` (you can pay the rest now).
- Prose: `[tamfund]` (given so far), `[tamgoal]`, `[tamleft]`. `[if flag:<flag>]` works for any flag.
- Tam has two routes, one or the other. Crew: the hello choice, at affection `TAM_CREW_AFFECTION` (30), sets `tam_crew` and closes the fund; it stays offered until the fund is settled (masc-only for now, his `attracted`). Fund: once full, gift or loan (each sets `tam_fund_settled`, which closes crew): gift (`tam_gift`, `tam_owes_favour`), or loan (`tam_loan`: income stream `tam_ship` at `TAM_LOAN_INCOME` a day for good, and `tam_away` takes him out of play).

## Income streams

A named stream pays coin every day, with a log line, until it is stopped. State: `state.income[id] = { perDay, src }`.

- Fx `{ k: "income", id, perDay, src }` starts (or replaces) one; `src` is who pays, shown in the log. `{ k: "incomeSet", id, perDay }` changes the amount; `{ k: "incomeStop", id }` ends it.
- Conds: `incomeActive: id`, `notIncome: id`. (`notFlag` takes one flag or a list.)
- Use it for any choice that sets the world working for you: investments, cuts, rents, tithes.

## NPC away and preferences

- An NPC is away while a schedule `away` entry matches (or after fx `npcAway`). Away NPCs are not in their place, their talks are gone, and events with `npc: <id>` are not dealt. Conds `npcAway: id` / `npcHere: id` are the hook for a later cameo.
- NPC field `attracted`: a cond on the player's body. When it fails, nothing raises that NPC's affection or lust. Cond `npcWants: id` and prose `[if wants]` / `[if wants:<npc>]` read it.
- Body conds for it: `presents: "masc" | "fem" | "andro"` (what the body reads as, from its visible parts), `hasCock: true|false`, `hasPussy: true|false`. Tam: `{ presents: "masc" }`. Pell: `{ hasCock: true }`.

## Prose: species, first talk, flag values

- `[if species:<id>]`: the species most of your body is (`human`, `otter`, `canine`...). `[if human]` is the older tag test: true while your body carries the human tag.
- `[if firsttalk]` / `[if firsttalk:<npc>]`: the first conversation ever opened with this NPC. Inside a talk, `[if firstvisit]` means the same.
- Fx `{ k: "flag", f, v }` stores a value; `[if flag:<f>:<v>]` tests it. Fx `{ k: "flagPart", f, slot }` stores the part id you have in that slot now (default genitals: an organ ref such as `cock:equine`, see `organRefName`).

## Gloryhole partners

NPCs in the Underdock (`retriever`, `clydesdale`, `rughar`), each there only once you've met him at the Gloryhole.
- Flags: `met_retriever` / `met_clydesdale` / `met_size_orc`; `retriever_took` / `clydesdale_took` (the organ ref he took, e.g. `cock:canine`); `retriever_gave` / `clydesdale_gave` (`cock` or `pussy`); `stolen_inches` (Rughar's haul, a number; cleared when you get them back).
- Prose: `[retrievertook]`, `[clydesdaletook]` (part names), `[stoleninches]`, `[if flag:retriever_gave:pussy]`, `[if flag:stolen_inches]`.

## Bounty

Per faction, like rep, but it lives on the BODY (`c.bounty[faction]`, with the poster's form in `c.wantedAs[faction]`), so a swap moves it: their bounty becomes yours, and yours walks off with your old body. Constants: BOUNTY in `src/constants.js`.
- Fx: `{ k: "bounty", f, n, x }` (add n, or multiply by x; every rise puts your current form on the poster), `{ k: "clearBounty", f }`, `{ k: "payBounty", f }`, `{ k: "prison" }`.
- Conds: `bountyGte` / `bountyLt` (N for the Crown, or `{ faction: N }`), `wanted: faction` / `notWanted` (a bounty AND you still match the poster), `bountyAfford: faction`, `repGte: { faction: N }`.
- Prose: `[bounty]`, `[bounty:<faction>]`, `[if wanted]`, `[if wanted:<faction>]`, `[if bounty]`, `[impoundfee]`. Flag `ship_impounded` blocks sailing.
- Patrol: enemy `crown_patrol`, dealt by bounty (not by area lists); `lose_crown_patrol` sends you to prison.

## Sentences (prison, the stocks)

`state.sentence = { kind, until }`: no walking, services, talks or sailing. The hand is that kind's cards (events with `at: "sentence", sentence: "<kind>"`, in `content/events/sentence/`). When the time is up, scene `<kind>_release` runs.
- Fx: `{ k: "sentence", kind, h, release }`, `{ k: "escapeSentence" }` (ends it and multiplies the bounty), `{ k: "stocksSwap" }`.
- Conds: `sentenced: true|false`, `stocksPrisoner: <npc>`. Prose: `[sentenceleft]` (hours), `[stocksname]`, `[if stocks:<npc>]`.

## NPC names

NPC fields `trueName` + `knownFlag`: the NPC shows as `name` until the flag is set, then as `trueName` (Rughar: "Buff orc" until `rughar_named`). NPC field `enemy`: the enemy whose body and moves the NPC has (the convicts).

## Body traits

`FS.trait(id, { name, desc })` (content/parts/traits.js). A body's `traits` list goes with it in a swap, reads as tags (`[if stank]`, `{ tag: "stank" }`), and the desc shows in Look at Yourself. Fx `{ k: "trait", id }` / `{ k: "untrait", id }`; a creature or NPC body spec may list `traits`. Traits: `stank`, `pithair`, `butthair`. Torso `obese` (tag `fat`).
`femMod`: a number added to the femininity score (a mane, a crest; docs/BODY_SYSTEM.md). Optional `tf` / `untf`: the line logged when `{ k: "trait" }` / `{ k: "untrait" }` grants or removes it. Gear and curses take the same `femMod` on the `equip` block / the curse.

Rule fields (the first trait with the field wins): `stats` {stat: n}; `maxLust`; `libidoFloor`; `relief { max, zero, lock, lockHours, zeroText, lockText }`; `bred { soften, chance, resetTo, days, text, tookText }`; `heat { every, days, lustHourly, libido, startText, endText }`; `strips { chance, text }` (`[item]` = the item shed); `forceWin { foeSex, foeLustGte, cond, scene }` (after a win the body plays that scene instead).
Convict traits: `goblin_breeder` (Trixie), `vixen_heat`, `small_paws`, `gold_ring` (Alyssa), `slob` (Mudge). Fx `{ k: "bred" }`, `{ k: "stripClothes", slot?, text? }`. Conds `inHeat`, `bred`. Prose `[if inheat]`, `[if bred]`.
Body stats: species (`SPECIES_STATS`), torso `stats`, trait `stats`, and a body spec's `bodyStats` all add to the body's stats. Body spec also takes `libido`, `organs` (types and sizes) and the rest of docs/BODY_SYSTEM.md section 6. NPC field `deck`: 10 card ids, the deck you get in their body.
NPC field `mutPool`: card ids the body mutates toward (deck mutations pick these first; the body's own cards never turn generic, others rarely). Mutation lines now say why ("Your lust gets the better of you." etc.); event fx `{ k: "deckRoll", chance, why }`.
Card field `dumbAs { witBelow, card }`: below that Wit the card draws as the other one. Card fx `{ k: "selfStat", s, n }`: a permanent change to the body's stats. Card fx `{ k: "drain", s, n, lasting? }` / `{ k: "buff", s, n }`: fight-scoped (see Stats).

## Clothing slots

Item `equip: { slot, wear }`. Slots: `upper`, `lower`, `under`, `acc` (first free of acc1-acc3). One item per slot. Tags `naked`, `topless`, `bare_below`. Conds `wearing: <slot|item>`, `notWearing: <slot|item>`. Start: `travel_clothes` (upper), `travel_trousers`, `smallclothes`.

## Stocks prose

The convicts: `convict_goblin` Trixie, `convict_fennec` Alyssa, `convict_gnoll` Mudge (gnoll; indecency). One at a time, in random stints from day 5 (`STOCKS_FROM_DAY`, `STOCKS_STINT_H`, `STOCKS_GAP_DAYS`; `state.stocks`). Leaving them (fx `stocksDecline`) or reporting them ends that stint. `[stocksname]`, `[stockshe]` `[stockshim]` `[stockshis]` `[stockshers]` `[stockshimself]` (capitalise for `[Stockshe]`), and `[if stocks:<npc>]` all mean the one whose time you are serving, else today's prisoner. Any NPC also works with `[npche:<npc>]`. `[wantedname]`: the name on your poster (the body's own, e.g. a convict's; else yours). Cond `stocksOpen`.

## Names: perceived and true

`[name]`: the name people call you, i.e. the name your current body is known by (`bodyName`: a convict's, or your own, stamped on your body when a thief takes it), else your own. Use it for NPC speech. `[truename]`: your own name, whatever body you're in. Use it for records (the Wall of Tributes, ledgers, the journal). The sheet shows only the perceived name; Records keep the true name, plus "People here know you as Trixie."
NPCs call you by the body's name. On the first node of a talk, a "Correct them" choice appears (fx `correctName`). After that, `[name]` with that NPC is your true name, unless the NPC has `stubbornName: true`. Lines: NPC `nameFixedSay` / `nameStubbornSay`. Conds `misnamed`, `npcKnowsName`. Prose `[if misnamed]`, `[if knowsname]`, `[if knowsname:<npc>]`.
NPC field `unknownName`: the name shown (sidebar, speaker label, `[npcname]`) until `{ k: "learnName", npc }` (sets `rec.named`, or the NPC's `knownFlag` when using `trueName`). Talking is not enough. Put `learnName` on the line that introduces the name. `intro` / first-meet text must not hardcode the personal name.

## Saves

Autosave plus 6 slots in localStorage (`formshift_slot_<id>`, list in `formshift_slots`). The old single save moves to the autosave slot. Autosave runs after each turn in explore mode. Import / export: plain `.json` (the state object); an import is checked and runs the normal save migrations. Main menu: src/menu.js.

## Ship theft and chartering

A convict who swaps with you takes your ship with `SHIP_STEAL_CHANCE` (flag `ship_stolen`; the thief has `withShip`). It comes back when you win a hunt against them, or `SHIP_RECOVER_DAYS` after a report at the harbour office (fx `shipReport`, cond `shipReported`, prose `[shipreportfee]`).
Charter: any dock, any open island, `CHARTER_BASE + CHARTER_PER_H` per sea hour, `CHARTER_WAIT_H` hours wait. Works with no ship. You arrive on the dock.
Main menu: full-window screen (`#mainMenu`, src/menu.js); arrows / Enter / Esc.

## NPC unlocks (meet events)

NPC field `unlock: "<event id or flag>"`. The NPC stays off the sidebar until fx `{ k: "unlockNpc", id }` runs (or that flag is set). Fx `{ k: "loseNpc", id }` loses them for the run. Conds `npcUnlocked: id`, `npcLost: id`, and a generic `not: { cond }`.
Event field `meets: "<npc>"`: the event stops being dealt once that NPC is unlocked or lost.
Each area declares its own Here list (`services: [{ text, scene, h, cond, reqs }]`). Island `services` are not a fallback: they appear in every area only with `everywhere: true`, or in one area with `area: "<id>"`. Krayne's Crown business is a Southern Docks service (`svc_harbour_office`) while he is locked or lost.

## Size categories, body numbers and capacity

**Numbers never show in prose.** Body sizes in text are words (`[cockadj]` `[girthadj]` `[bustadj]` `[size]` ...). Numbers appear only on the character sheet (Look > Measurements), in inches by default or centimetres with Settings > Units. Old tags `[cocklen]` `[cockgirth]` `[flare]` `[balls]` `[vdepth]` still work but now print words.

**Body numbers**: the full model is in [BODY_SYSTEM.md](BODY_SYSTEM.md). Frame `c.body` (`weight`, `tone`, `hips`, `ass`, `belly`), organs `c.organs` (`cocks[].len / girth`, `balls.size`, `pussy.depth / loose`, `breastRows[].size` cups 0-19, `anus.loose`), and hole capacity: permanent `stretchV` / `stretchA` / `stretchM` (inches added, from scenes and `capacity` fx; may be negative for a tight body) plus temporary gape (`gapeV` steps for the pussy, `anus.loose` for the rear; both recover a step every GAPE_RECOVER_H / ANAL_RECOVER_H hours). Floors only, no caps (`ENDOW_FLOORS`). They are "relative to the body": descriptor words read them unscaled.

**Size categories** (`SIZES` in `src/constants.js`): tiny x0.55, small x0.8, average x1, large x1.25, huge x1.6, giant x2.2. A body's category comes from its height (cm: under 125, 155, 190, 225, 290); a body spec `size: "huge"` (or an NPC / enemy `size`) pins it. The multiplier scales ABSOLUTE measurements: the sheet's inches and capacity checks. Change yours with fx `{ k: "grow", what: "size", n: 1 }` (steps up or down).

**Capacity.** Hole capacity = (base + stretch + gape) x size multiplier. Insertion size = the widest part (girth, or 0.8 x flare) x its owner's multiplier. Result: `fits`, `stretch` (only if the scene opts in to stretching), or `toobig`. Default rule: a too-big act is BLOCKED; give the choice a fallback.

**Conds** (choice `cond`; `holes` are `"vag" | "ass" | "mouth"`, or a list for any): `fits` (the scene NPC's insertion fits YOUR hole), `fitsStretch` (fits only if the scene stretches), `tooBig` (blocked by default: needs stretching or will not go), `npcFits` / `npcFitsStretch` / `npcTooBig` (YOUR insertion into THEIR hole), `insert: <abs inches>` (a fixed girth: a toy, a tentacle), `npc: "<id>"` (names the NPC), `size`, `sizeGte`, `sizeLte` (your category), `biggerThanNpc` / `smallerThanNpc` / `sameSizeNpc`, `gaped: "ass" | "vag"`. A stretch scene pairs `fitsStretch` with `tooBig`: `{ fitsStretch: "ass", tooBig: "ass" }`.

**Effects.** `{ k: "stretch", n, hole: "vag" | "ass" | "mouth" }` (permanent capacity +0.12" per n, and a gape that recovers; with no `hole` it is the old temporary rear stretch). `{ k: "capacity", hole, n }` (permanent capacity +n steps, negative tightens; TF-style, clamped). `{ k: "grow", what: "girth" | "balls" | "belly" | "size" | "cock" | "bust" | "ass" | "pussy" | "height", n }`.

**NPCs and enemies.** The same body as yours: `body: { variant | form, sex, build, frame, organs, height, size, ... }` (docs/BODY_SYSTEM.md sections 6, 9). No top-level `size` / `nums` / `sex` / `height` / `build`. Compare on the talk screen reads these: a size line and (unless explicit text is hidden) how each of you would fit the other.

**Block, stretch, fallback.** Typical shape:

```js
{ text: "Take him", cond: { fits: "ass" }, next: "scene_take" },
{ text: "Try to take him (it will stretch you)", cond: { fitsStretch: "ass", tooBig: "ass" }, fx: [{ k: "stretch", n: 2, hole: "ass" }], next: "scene_take" },
{ text: "He won't fit", cond: { tooBig: "ass" }, next: "scene_wont_fit" }
```

## Lasting effects and gear

A curse (`content/curses/<id>.js`, `FS.curse`) and a worn item's `equip` block share one vocabulary (all optional; code in `src/wear.js`). Curses are lasting conditions: some end by themselves, some are passives, some are marks.

- `mods`, `stats`, `cards`: as before (stats and mods only apply while the effect does).
- `bodyTags: ["lactating"]`: derived tags while it applies, so `[if lactating]`, cond `{ tag: "lactating" }` and dialogue conds all work. Gear uses `tags`.
- `needTag: "pussy"`: it only applies while the body has that tag (lactation_placeholder needs a chest).
- `days: N`: ends after N days (the clock starts the first time time passes). `until: <cond>`: ends as soon as the cond holds (checked as time passes). `endText` is its last line.
- `daily: [fx]`: body fx once a morning: `grow` (with `min` / `max` so it stops), `capacity`, `corr` (player-choice kind), `libido`, `lust`, `mental`.
- `tick: { every, corr, lust, pressure: { form, n }, text }`: every N hours, for the time that has passed. Corruption comes in as `choice:wear:<id>`: wearing it was your choice.
- `blocks: ["relieve", "cock", "pussy"]`: acts it shuts off. `relieveWhy` reads `relieve`; scenes use cond `{ blocked: "cock" }`, `{ notBlocked: "pussy" }` or `[if blocked:cock]`.
- `look: "<prose>"`: a line in the body description while it applies. `noRemove: true`: a passive or mark that healers cannot lift. `removeCost` and `dispel` work as before.
- Sources: fx `{ k: "curse", id }` / `pool: [..]`, shop choices, enemies' loss curses. Shipped lasting effect: `lactation_placeholder` (display name `[milk effect]`; a labelled draught at the tonic stall). The Phase B sample curses were cut. Optional field `name` is the label shown in the UI when it differs from the id.

**Gear** (`FS.item(..., { equip: { ... } })`). Clothing and accessories need `slot` (`upper`, `lower`, `under`, `acc`) and `wear` (the description line). Weapons give a card through `pool` / `skill` and use up a baseline Strike or Guard slot. Gear may add `stats` (one up, another down), `mods`, `tags`, `blocks`, `tick`, `look`, and:

- `fit: { tag, notTag, sizeMin, sizeMax, burst, why, burstText }`: whether it fits this body (a taur, a giant, a big chest). It cannot be put on if it does not fit. If a TF or growth breaks the fit, it slips off to the pack, or with `burst: true` it is destroyed.
- `cursed: { release: <cond>, consume: { item } | { coin }, onWear, why }`: it cannot be taken off, stripped or swapped out until `release` holds; `consume` is spent on release. A cursed item skips the fit check once worn.

## Species cards and TF cards

Each species has 2-3 unique cards (`content/cards/species.js`, `sea_tf.js`, `cow.js`, enemy files) and a template (`content/templates/species.js`) that mixes them with shared pools. A TF toward the species moves your deck toward the template (TF deck steps, `TF_DECK_SHARE`); species cards do **not** add TF pressure. The body's own pool (`c.sigPool`) is rolled first.

**TF pressure** (`{ k: "pressure", form, n }`, three converts one more part) stays for events and scenes. The old `TF:` cards are retired. There are no generic `form: "foe"` / `"self"` cards: shapeshifting comes later through a dedicated shapeshifter form.

A form may list `partOdds: { <slot>: [{ id, w }, ...] }` for CoC-style weighted targets (see walrus). `SPECIES_KIN` (in `src/constants.js`) lets a form that reuses another species' parts count those toward its own total once it has a unique part of its own.

## Roaming foes, sea cards, sea species and gambling (Phase C)

**Roaming foe with a cooldown.** An ambush list entry takes `cooldown: <hours>` (`{ enemy: "size_thief", w: 1, cooldown: 36, cond: { flag: "met_size_orc" } }`): after it is dealt it cannot come up again for that long (`state.ambushAt`). The Size-Thief (`content/enemies/size_thief.js`) roams Perryn's Underdock after the gloryhole (flag `met_size_orc`). His cards shrink your cock (or your bust, with no cock) with `{ k: "grow", what: "auto", n: -1 }`; a loss runs `sizeThief`, which shrinks you through the ordinary grow/shrink path (no curse; with no cock the drain takes a bust size instead). His win scene offers `returnInches`, +cock / +bust, a purse, and size and capacity choices (`fits` / `fitsStretch` / `tooBig` with the scene's `npc`).

**Sea look.** A card is drawn blue with a wave glyph and a "Sea" label when it is a sea hand (any card drawn while sailing, including a fight at sea), when its event has `at: "sea"`, or when it has `sea: true` (a land event that is about the sea, e.g. in the Fishery). Code: `eventCardEl` (`src/ui.js`), `.ecard.sea` (`src/layout.css`, `src/layout_pc98.css`), strings `seaWave`, `seaBand`.

**Sea species.** `seal` (fat, slick, thick tail, paw-flippers, big belly; torso obese; parts tagged `slow` and `aquatic`, so `[if slow]` and local moves taking time apply), `eel` (long, dark, wiry, finned; kept as-is), `walrus` (huge, tusked: the tusks are in the `horns` slot with the tags `walrus` and `tusked`, not `horned`). The walrus form reuses seal parts for covering (skin), arms (flippers), lowerBody (body) and tail, with weighted CoC-style odds on lowerBody (usually seal legs, sometimes unique walrus bulk). Unique walrus parts: head, tusks, bulk legs, obese torso, and walrus (bull) genitals. Once you have a unique walrus part, seal parts also count toward walrus totals (`SPECIES_KIN`). Each species is a `content/parts/<species>.js` file (parts, `FS.genitals`, `FS.species`), has a 4–6 card themed set (`content/cards/species.js` and `content/cards/sea_tf.js`, listed in `DECK_RULES` by part count) plus a rare `TF:` card, a mutation pool in `content/pools/sea.js`, a voice (`SPEECH_FILTERS`: rules `seal`, `eel`, `walrus` in `src/dialogue.js`; noises in `SPECIES_NOISE`), stat mods in `SPECIES_STATS`, and a sea foe that is its source: Seal Matron, Moray, Walrus Bull (`content/enemies/`, in the sea ambush list in `content/ship.js`; `reason: "converter"`, `lossTf`). The event `sea_seal_rock` is a gentler source of the seal form.

**Gambling.** `FS.game(id, { name, tier, chance, stat, statPer, streak, h, win, lose, again, stakes })` in `content/games/<id>.js`. A scene with `game: "<id>"` lists the stakes as choices, each shown with its odds in words (`ODDS_WORDS`, `oddsWords`), never numbers. Chance = the stake's `chance` (or the game's) + (stat - 5) x `statPer` + `streak` x wins in a row (flag `streak_<id>`, max 3), kept in `BET_MIN`..`BET_MAX`. A stake: `{ id, text, coin, pay, chance, cond, why, needDebtLt, win: { text, fx, next }, lose: { text, fx, next } }`. A `coin` stake pays `coin x (pay - 1)` net on a win and takes `coin` on a loss (the choice needs the coin). A non-coin stake needs a `lose` outcome (cho-han credit uses `debt`). After a bet you stay at the table (the same scene, or the game's `again`). Debt: `{ k: "debt", n }` (n negative pays it off), conds `debtGte` / `debtLt`, shown on the sheet next to Coin. Tsuzumi: `shells` (pier, street), `chohan` (parlour; streak, "watch the dealer" sets `streak_chohan` 2; a credit stake adds debt), `nuki_table` (high: coin stakes only). The table is closed while `debt` is `NUKI_DEBT_CAP` or more. Scenes: `content/scenes/gambling.js`. Body, size, curse, service and ship stakes were cut (see WRITER_MAP.md, engine-deferred: high-stakes body gambling).

## Places, weather, rumours and flow (Phase D)

All in `src/places.js` plus the fields below. Placeholder text everywhere; no new UI beyond a Map overlay and a few buttons.

**Unlock notices.** An island unlock (fx `unlock`) logs `New sailing destination unlocked: <island>.`, only the first time; a landmark found logs its `found` line (if any) then `New local destination unlocked: <place>.` (`US.unlockSail`, `US.foundPlace`).

**Landmarks.** An area with `landmark: true` is hidden until found (`state.found["island:area"]`). Fields on any area: `landmark`, `discover: { from: [area ids], cond, w }` (where and when Explore can find it; `w` weights it against other candidates), `found` (the line logged when found), `travelH` (hours to walk there directly, default `LANDMARK_TRAVEL_H` 1), `hub: true` (a landmark can walk straight back to hubs and the dock), `flavour`. A found landmark can be walked to from anywhere on its island; from a landmark you can walk to the dock and every `hub`. Other ways to find one: fx `{ k: "discover", area, island? }` (events, scenes, rumours), or visiting by a link. Explore: the Explore button appears only while this place has an undiscovered candidate; it costs `EXPLORE_HOURS` and finds one with `EXPLORE_FIND` chance, always after `EXPLORE_PITY` misses in the same place; a miss logs an ambient line. Conds: `found: "island:area"`.

**Map.** The Map button (classic Actions, PC-98 COMMAND) opens an overlay: this island's known places with danger, who is there now, a Go button for reachable ones, how many places are still to find, and your Leads.

**Weather.** A pure function of place and time (`weatherAt`, no save data), a new roll every `WEATHER_BLOCK_H` hours from the weights `WEATHER_DEFAULT` (clear, overcast, rain, fog, storm); an island field `weather: { rain: 4, ... }` overrides weights. Shown after the time. Prose: `[if rain]`, `[if fog]`, `[if storm]`, `[if overcast]`, `[if clear]`. Conds: `weather: "rain"` or a list, `notWeather`. Event field `weather: [..]` gates a card.

**Event pools.** New event fields: `once: true` (any rarity: drops out for good once picked), `weather: [..]`, `boost: [{ cond, mult }]` (weight x mult while the cond holds; use `weather`, `flag`, `wanted`, `repGte`, `tod`...). Every picked event also sets flag `seen_<id>` (cond `flag: "seen_p_x"` to react to what you have seen). Already there: `time`, `cond`, `cooldown`, `unique`, `hours`/`days` (fixed cards).

**Flavour.** Area field `flavour` and island field `flavour`: a list of `"text"` or `{ text, tod, weather, cond }`. Templates may use `{gull|cormorant|kite}` (one word is picked), plus `{tod}` and `{weather}`. Used for quiet moments (waiting, resting, a failed explore, an empty table); `FLAVOUR_CHANCE` (~0.18) of a wait or rest logs one, always in the small muted time-pass style (`logSys`).

**Who is around.** NPC `schedule` (see the NPC file) already says where they are by time of day. The Actions panel (classic) and PEOPLE (PC-98) now also list the NPCs you have met who are elsewhere on the island now, with where (`npcAround`). The map shows them against their place. Krayne is at the docks by day and on Market Street in the evening.

**Notice board and rumours.** `FS.rumour(id, { title, text, at, cond, fx, lead, until })` in `content/rumours/`. The service scene `svc_board` (`gen: "board"`) lists the Crown poster (if there is a bounty on you; it says if the likeness is close) and up to `BOARD_MAX` unread rumours for this island a day (a stable pick by day). Reading one logs `text`, runs `fx` (typically `discover`, or a `flag`), and its `lead` stays under Leads on the Map until `until` holds. Cond `rumour: <id>` (read). Add a board to an island with a service `{ text: "Read the notice board", scene: "svc_board", h: 0, area: "<dock>" }`.

**Flow pass (cheap fixes).** (1) Browse-only shops cost no time (`h: 0`: tonic stall, gunsmith, outfitter, curios, notice board). (2) The header New button opens the menu at once (no confirm; New game still asks). (3) Sail from the dock in one click (`voy:<dest>` service, `quickSail`), and arriving on your own ship leaves you on the dock (`AUTO_LAND`); Charter shows only when your ship cannot sail. (4) An area with an empty table rolls `CARD_PITY` x its chance, and a place you have never looked at opens with one card. (5) Look around works on every island, and there is a Map and an Explore for next steps. (6) Quiet moments give a flavour line, not a repeat event.

## Talk screen

A dialogue opens its own central screen, like combat: the main log hides, and the screen has a header, its own log (`state.talk.lines`, everything logged while talking) with the choices inline at its end; the bottom bar stays. Ending it logs one short line to the main log. The header shows the NPC's name, `desc`, `faction` (`FACTIONS` id) with your rep as a word, how they feel about you as a word (from affection), their `level`, and tags (wanted, calls you X / knows your name, attracted, interested). The Look, Smell and Compare buttons take no time.
NPC fields: `look`, `smell` (prose; `[if]` tags work for both sides), `compare` (overrides the generated line), and `body` (height, build, size and capacity all come from it; docs/BODY_SYSTEM.md). `prefers`: a lean word (`masc` `fem` `andro` `men` `women` `both`) or `{ gte, lte }` on the player's femininity score; with `attracted` it gates `npcWants`.


## Selling

Engine `src/trade.js`. Item fields: `value` (coin; `0` or `noSell: true` = unsellable), `rarity` (`common` / `uncommon` / `rare` / `unique`, used when there is no value or shop price; gear counts one step up), `kind` (a vendor filter word; default `gear` / `use` / `loot`). With no `value`, the lowest shop price found on any choice (coin fx + item fx) is used. A vendor is any scene with `sell: { mult?, kinds?, ids?, cond? }`: it gets a "Sell something" choice that opens `svc_sell` (one line per item it buys). Price: value x 0.5 x `mult`, at least 1. Vendors now: the outfitter (gear, x0.8), the pawn counter `svc_pawn` (anything, off the outfitter), the Tsuzumi curio stall (x0.9).

## Variants, species forms and TF goals

**Species** (one file `content/parts/<species>.js`, copy `content/parts/otter.js`): each part is `FS.part(<slot>, <id>, { name, noun, species, tags, desc, tf, cards })`; slots: head, covering, arms, lowerBody, tail, wings, horns, torso. Genitals: `FS.genitals(sp, { m, f, cards })`. The form: `FS.species(sp, { label, form: { name, species, height, build, parts: { head, covering, arms, lowerBody, tail, wings }, desc } })`. Part flags and voices: docs/BODY_SYSTEM.md section 15.


- **Species form:** `FS.species(sp, { form: { name, species, height, build, parts, ... } })` in `content/parts/<species>.js`. Optional form fields: `organs`, `gender`, `frame`, `bustF`, `partOdds: { <slot>: [{ id, w }] }`, `noTf`.
- **Variant:** `FS.variant(id, { base, ... })` in `content/variants/`. `base` is a form or another variant. Fields: `parts`, `height`, `build`, `sex`, `size`, `frame` (hips, ass, belly, stretch), `organs` (e.g. `breasts: 5`, `cock: { len, girth }`), `colors`, `traits`, `bodyStats`, `race`, `pro`, `libido`, `label`.
- **Goal:** `FS.goal(id, { template, steps, gender, pickFrom, limit, failsafe, onComplete, overdose })` in `content/goals/`. Every form and variant is also a goal with no file. Full step format: docs/BODY_SYSTEM.md section 8.
- **What a goal form targets:** parts, organ types, colours (variants), and a separate **size slot**: height; weight and tone (from build and frame); hips and ass (from frame, else 5 / 5); **organ sizes**: cock length, girth, balls, pussy depth (the variant's values, else the species endowment), and breasts (the variant's, else the female bust default, or flat for a male body). A goal's own `grow` step with `to` replaces the generated target for that measure.

## Kinks

`FS.kink(id, { name, card, text, tags, lines, orient })` in `content/kinks/<id>.js`. `tags` are enemy `kinkTags`; `lines` has one line per tag. The kink's card appears against a foe whose `kinkTags` include one of them. Grant with `{ k: "kink", id }`, remove with `{ k: "unkink", id }`. Conds `hasKink`, `kink`.

**Enemy drops.** `drops: [{ id, chance, n }]` on an enemy lists win drops, each rolled on its own (default chance `FOE_DROP_CHANCE`). Without `drops`, a beaten foe drops `vial_<species>` if that item exists. `drops: false` drops nothing. Setting `drops` replaces the vial, so include it in the list to keep it.

**Deal fx** (Shady Deal): `dealRoll` `{ pool: [{ id, w }], price: [lo, hi], sell: [lo, hi], priceFlag, itemFlag }` rolls an item, an asking price and a resale price; `dealBuy` gives the rolled item; `dealRead` `{ f }` stores `good` / `bad` (resale above / not above the asking price); `dealCut` `{ flag, pct }` lowers a stored price. `[shadyprice]` prints the stored asking price.

**Beak conds:** `{ beak: true }` / `{ notBeak: true }`: the head part carries the `beaked` flag (corvid). Use `notBeak` to gate oral options; the greyed reason is "Your beak gets in the way."
