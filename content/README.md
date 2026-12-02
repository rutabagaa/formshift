# Content guide

One file per thing. A content file is just a registration call; the build gathers every file, in a fixed order, into the one HTML file, and `scripts/lint_content.js` checks it all before writing anything. Add a file, run `./build.sh`, and it is in the game. No other file needs editing, except where a new thing has to be *placed* (an island's ambush list, a scene that points at it).

If the lint complains, it names the file, the kind and the id. Fix and rebuild. `./build.sh --no-lint` skips the check (use sparingly).

Style: docs/STYLE.md. Short, plain, `[placeholder ...]` prose. No em dashes.

## Layout

| Folder | One file is | Registered with |
|---|---|---|
| `npcs/<id>.js` | one non-combat NPC (name, pronouns, tracks, stages, likes, schedule, fit, prejudice) | `FS.npc` |
| `dialogue/<npc>.js` | every conversation with one NPC, plus shared nodes | `FS.dialogue` |
| `areas/<island>.js` | an island's sub-areas in one file (Perryn): links in hours, danger, per-area services | `FS.areas` |
| `zones/<island>.js` | one island's zones, one entry each: links, conditional danger, services, lock, accost / air hooks (docs/FORMATS.md (g)) | `FS.zone` |
| `creation/presets.js` | character creation options: sex, shapes, origin stories (all data) | `FS.createOpt` |
| `enemies/<id>.js` | one enemy plus its `win_<id>` and `lose_<id>` scenes (and any scenes only it uses) | `FS.enemy`, `FS.scene` |
| `events/<island>/<id>.js` | one event; `events/common/` is for events that can happen anywhere | `FS.event` |
| `bounties/<file>.js` | one or more bounty contracts (target, reward, issuer, leads, outcomes); docs/WORLD.md "Bounties" | `FS.bounty` |
| `sea_events/<id>.js` | one event on the voyage between islands | `FS.event` with `at: "sea"` |
| `kinks/<id>.js` | one kink (its card is made for you) | `FS.kink` |
| `curses/<id>.js` | one curse (file name is the id, lower case with underscores) | `FS.curse` |
| `parts/<species>.js` | one species: its parts, genitals, form preset, relief text | `FS.part`, `FS.genitals`, `FS.species` |
| `rumours/<island>.js` | notice-board rumours (title, text, cond, fx, lead) | `FS.rumour` |
| `games/<id>.js` | one gambling table (stakes, odds, outcomes) | `FS.game` |
| `islands/<id>.js` | one island: meta, range / access / travel, notes (its places are zones) | `FS.island`, `FS.note`, `FS.relieveWhere` |
| `cards/*.js` | a group of ordinary cards | `FS.card` |
| `items/<id>.js` | one item | `FS.item` |
| `bad_ends/<id>.js` | one bad end | `FS.badEnd` |
| `tags/tags.js` | card / curse keywords and their rules lines | `FS.tag` |
| `lore/lore.js` | hover-lore glossary entries (`{{Name}}` in any text) | `FS.lore` |
| `scenes/*.js` | shared scenes (intro, services, hunt) | `FS.scene` |
| `ship.js` | the ship, the open sea, sailing hours | `FS.ship`, `FS.sea`, `FS.seaHours` |

The file name must equal the id (the lint checks). Ids are lower case with underscores.

## Templates

### Enemy (one file)

```js
// content/enemies/crab_matron.js
FS.enemy("crab_matron", { name: "Crab Matron", species: "human", archetype: "pinching bruiser", hp: 40, reason: "none",
    body: { form: "human", origin: "orc", sex: "f", pro: "she", height: 180, build: "stocky", coin: 8 },   // body spec: docs/BODY_SYSTEM.md
    tags: ["crab", "big"], kinkTags: ["big"],            // kinkTags decide which kink cards this foe can raise
    corruptionOnLoss: 0, lossCurse: null, lossTf: null,   // only a foe with a reason may set these
    lust: { max: 60, resist: 0.1, likes: ["small"], dislikes: ["monstrous"], note: "[placeholder] Hard shell, soft spot." },
    desc: `[placeholder: describe the crab matron]`,
    mental: 26, weak: "lust", goal: "hp",                // its Mental; the track Analyze reveals; what its AI goes for (hp, lust, mental)
    moves: ["Pinch", "Crush"] });                     // signature cards: they replace slots in its body's deck (and are yours if you wear the body)
FS.card("Pinch", { replaces: "Strike", fx: [{ k: "dmg", n: 11 }], text: "Deal 11 damage." });
FS.card("Crush", { tags: ["Physical"], tele: true, cd: 3, fx: [{ k: "dmg", n: 18 }], text: "Deal 18 damage. Wound up a turn ahead. Cooldown 3." });

FS.scene("win_crab_matron", { text: `[placeholder: win scene]`, choices: [{ text: "Take her purse (8 coin)", fx: [{ k: "coin", n: 8 }] }, { text: "Walk away" }] });
FS.scene("lose_crab_matron", { text: `[placeholder: loss scene]`, fx: [{ k: "coin", n: -8 }, { k: "mental", n: -2 }] });
```

An ambush entry may carry `cooldown: <hours>` (a roaming foe that cannot repeat at once). Then put it somewhere it can appear: add `{ enemy: "crab_matron", w: 2 }` to an area's `ambush.list` in `content/islands/<id>.js` (or `content/ship.js` for the sea). `reason` is `none`, `contagious` or `converter`; only the last two may transform, corrupt or swap you on a loss (see docs/COMBAT_AUDIT.md). Body `form` is a form id from `parts/` (`human`, `otter`, ...); `origin` is a human variant label.

### Event

```js
// content/events/perryn/p_lost_cat.js
FS.event("p_lost_cat", { blurb: "A cat is crying somewhere.", r: "local", at: "perryn", area: "docks", title: "A Lost Cat", h: 1,
    text: `[placeholder: a cat is stuck on a mooring post]`,
    choices: [
      { text: "Help it down", fx: [{ k: "coin", n: 2 }] },
      { text: "Try to coax it (Charm 40)", check: { stat: "charm", dc: 40 }, pass: { text: `[placeholder: it comes]`, fx: [{ k: "stat", s: "charm", n: 5 }] }, fail: { text: `[placeholder: it hisses]` } },
      { text: "Leave it" }
    ] });
```

How cards turn up ashore (docs/FORMATS.md, part d): each area keeps its own cards. Every in-game hour it rolls its `drawChance` (default 0.25) to add one random card, up to its `cap` (default 3); a card stays 6 hours (`lasts: N` on the event overrides) or until you pick it. A **fixed** card (`r: "fixed"`, `hours: { from: 18, to: 24 }`, optional `days: ["fri", "sat"]` and `cond`) is always there in that window, every day; picking it hides it until the next day's window. Use fixed cards for markets, shop hours and people who are always somewhere at a set time.

```js
FS.event("p_market", { blurb: "Lantern stalls open along the docks.", r: "fixed", at: "perryn", area: "southern_docks", hours: { from: 18, to: 24 }, title: "Lantern Market", h: 2, text: `[placeholder]`, choices: [ ... ] });
```

Optional event fields: `cooldown: N` (hours; an area will not draw it again within N hours of drawing it), `lasts: N` (hours a random card stays) and, on a choice, `decline: true` (marks the "walk away" choice: Drunk never auto-picks it).

A choice may carry a hidden weighted **`roll`** (seeded RNG; the odds and result are logged in dev mode only):

```js
{ text: "Drink it", roll: [
    { id: "grog", w: 30, text: `[placeholder: plain grog]`, fx: [{ k: "status", id: "drunk" }] },   // w = weight; cond / unique / next are optional
    { id: "dud",  w: 15, text: `[placeholder: nothing happens]` }
] }
```
An outcome whose `cond` fails is skipped and the others renormalise. `unique: true` lets it fire once per game. An outcome that changes your body (`sizeThief`, `setGenitals`, `hexGenitals`) must say `reason: "contagious"` (or `"converter"`); the lint checks it. See `events/common/c_drink.js` and `events/perryn/p_gloryhole.js`. Dev: `#dev=event:p_gloryhole&roll:cursed&choose:0`.

`r` is `common` (anywhere, no `at`), `local` (needs `at`, optional `area`), `timed` (also needs `time: ["evening", "night"]`; it only turns up, and only stays on the table, in those times), `fixed` (needs `at`, `area` and `hours`; see above; `unique: true` makes it once only) or `unique` (once, set a flag with `{ k: "flag", f: "..." }`). `cond` gates it. A choice may `next` a scene id for a longer chain.

### Sea event

Same as an event, in `content/sea_events/<id>.js`, with `at: "sea"`. Optional `route: ["stangus"]` means every island listed must be an end of the voyage.

### Kink

```js
// content/kinks/tails.js
FS.kink("tails", { name: "Tails", card: "Fantasize: Tails", text: "Tails hold your eye. Fantasize cards appear as Lust climbs, against foes who fit.",
    tags: ["tailed"],
    lines: { tailed: `You watch the [race]'s tail sway and lose your place.` } });
```

A kink card only appears against a foe whose `kinkTags` include one of the kink's `tags`. No match, no card; there is no fallback. Every tag needs a line. Orientation fixation kinks (`fixate_same`, `fixate_opposite`; `orient: "gay"` or `"straight"` is the orientation word they apply) have `lines: { m, f }` and match on the foe's sex. Kinks have no general source yet: grant one from the dev launcher, or from a scene with `{ k: "kink", id: "tails" }`.

### Curse

```js
// content/curses/clumsy.js
FS.curse("Clumsy", { removeCost: 15, stats: { grace: -10 }, text: "Grace -10." });
```

Optional `compelLust: 50` compels sexual cards at that much Lust. Optional `onLustGain: { chance, needs: "attracted", text }` (Hair Trigger: a Lust gain in a fight may put you straight to 100) and `dispel: { coin, item, why }` (the curse can only be removed by the healer's dispel: that much coin plus one of that item, never by a normal lift; see `curses/hair_trigger.js`). Reference it from a scene with `{ k: "curse", pool: ["Clumsy"] }` or from an enemy's `lossCurse`.

Optional `spread: { chance, stages: [{ text, fx }] }` (the pig hex on Hair Trigger): while the hex genitals are yours, each climax (relief, a lust loss, a scene that drops Lust by CLIMAX_SCENE_DROP+, or fx `climax`) has `chance` to apply the next stage. Stage fx are scene fx; parts it gives stay when the hex breaks. Fx `{ k: "pro", pro, text }` changes pronouns (logged). Fx `{ k: "deckFrom", enemy, n }` turns n deck cards into that enemy's stored-deck cards. Optional `dayLibido: n` adds Libido each day. Optional `brief`: the short, vague line the afflictions panel shows (full `text` is Debug view only). A curse is listed only once it has had an effect (c.felt).

Fx `{ k: "stretch", n, unless: "pussy" }`: a sex scene stretches the rear hole (body.analLoose 1 to 5; it closes a step every ANAL_RECOVER_H hours). Clothing is an item with `equip: { wear: "description line" }`: no card, one worn at a time, shown in the body description (nothing worn reads as naked).

### Species (parts, genitals, form, relief text)

One file per species, `content/parts/<species>.js`. Copy `otter.js` and rename. It holds: `FS.part(slot, id, {...})` for head, covering, arms, lowerBody, tail, wings (build words live in `content/parts/body.js`); `FS.genitals(species, { m: [...], f: [...] })` (the cock and pussy organ types); `FS.species(species, { label, endow, shape, tfPriority, form: { ..., build }, relieve })`. The lint checks that every part of the form exists, both organ types exist, and relief text is present. Named bodies: `content/variants/`; TF goals: `content/goals/` (docs/BODY_SYSTEM.md).

### Island

```js
// content/islands/coral_key.js
FS.island("coral_key", { name: "Coral Key", short: "Coral", dock: "pier", desc: `[placeholder]`, arrive: `[placeholder]`,
    areas: { pier: { name: "Pier", desc: `[placeholder]` }, reef: { name: "Reef", desc: `[placeholder]`, ambush: { chance: 0.3, list: [{ enemy: "otter", w: 1 }] } } },
    services: [] });
FS.relieveWhere("coral_key", "[placeholder: where you go to take care of it on Coral Key]");
```

Any area (old or sub-area) may set `drawChance` (0 to 1, the hourly chance of a new card; busy places about 0.33 to 0.38) and `cap` (most random cards at once). For walking times, danger levels and first-visit text, put the areas in `content/areas/<island>.js` instead (docs/FORMATS.md, part b); Port Perryn does. The two ways can sit side by side.

A new island also needs a travel time in `content/ship.js` (`FS.seaHours({ "perryn-coral_key": 20 })`). The dock area never ambushes.

### Card

```js
FS.card("Jab", { replaces: "Strike", fx: [{ k: "dmg", n: 8 }, { k: "draw", n: 1 }], text: "Deal 8 damage. Draw 1." });
```

One card is played per turn. A card never just adds itself: it takes the slot of a card in `replaces` (else a spare baseline Strike or Guard). Give one to a part with `cards: ["Jab"]` in its `FS.part`, to a curse with `cards`, to an item with `card`, or to a foe body with `moves`. Fields and effect kinds: docs/FORMATS.md "Cards and movesets".

A part may carry its own `shape: { girth, ball, flare, flareName }` (ratios of cock length) instead of its species one (see `parts/pig_pirate.js`). Genitals parts named `<set>_m` / `<set>_f` can be applied with `{ k: "setGenitals", set: "<set>" }` (see `canine_*` in `parts/fennec.js`, `equine_*` in `parts/stag.js`).

### Status, and the pig pirate's name

Timed statuses are a table, `STATUSES` in `src/constants.js` (`drunk`: hours, stat mods, `autoChoice` chance). Apply with `{ k: "status", id: "drunk" }`. The pig pirate has no name yet: every file uses the constant `PIG_PIRATE_NAME` (also in `src/constants.js`), so the name is swapped in one place.

### Item, bad end, scene

```js
FS.item("rope", { name: "Rope", text: "[placeholder item]" });   // a plain item: shown in the Pack, no effect
FS.item("pistol", { name: "Pistol", text: "[placeholder item]", equip: { pool: ["Perfect Shot", "Lucky Shot"], skill: "Perfect Shot" } });   // gear: an instance that owns its card (docs/FORMATS.md)
FS.item("grog_bottle", { name: "Grog Bottle", text: "[placeholder item] A bottle of rough grog.",
    use:  [{ k: "status", id: "drunk" }],                                                      // optional: effects (any scene fx) when used from the Pack, outside combat only
    card: { replaces: "Focus", tags: ["Potion"], fx: [{ k: "selfMental", n: 10 }, { k: "draw", n: 1 }], text: "Win back up to 10 Mental. Draw 1." } });   // optional: one copy sits in your deck while you carry it
FS.badEnd("drowned", { title: "Drowned", text: `[placeholder: bad end]` });
FS.scene("my_scene", { text: `[placeholder]`, fx: [], choices: [{ text: "On", next: "other_scene" }] });
```

Items with `use` get a Use button in Look at yourself > Pack (greyed out in a fight; no pack use mid-fight). Items with `card` put one copy of that card in your deck while you carry one (it takes the `replaces` slot, else a spare Throb); playing it uses one up.

### Effects you can use in scenes and choices

`lust mental coin hp corr libido time` (each `{ k, n }`; `lust` may add `lib: true` to also add Libido/10), `stat {s, n}`, `item {id, n}` (n: -1 uses one up), `flag {f}`, `curse {pool:[..]}`, `uncurse {id}`, `kink {id}`, `unkink {id}`, `tf {form, n}`, `tfPart {slot, id}`, `grow {what, n}`, `swap {by, kinks}` (kinks: true to swap kinks too), `swapBack`, `status {id}`, `sizeThief`, `returnInches`, `setGenitals {set}`, `hexGenitals {part, curse, kink, cockLen, ballMult}`, `dispelHex {curse}`, `combat {enemy}`, `moveTo {loc}`, `healFull`, `cleanse`, `record`, `board`. Conditions (`cond`): see `COND_KEYS` in `scripts/lint_content.js`.

## Scene choices, form callouts, swaps (v0.9.1)

- **Choices are cards.** Scene choices (events, the intro, fight aftermath, Continue, a new run after a bad end) show as a row of pseudo-cards under the main text; they wrap on narrow screens. The side menu keeps travel, locations, the ship and Look at yourself. A choice may carry `show: <cond>` (not listed at all unless the cond holds; `cond` still only greys it out and shows `why`).
- **Call out the player's form.** Reminding the player of their form, size, limits and curses is a core tenet: events and scenes should look for chances to do it (`[height]`, `[race]`, `[if tiny]`, `[if cock]`, `{ curse: ... }` conds). Example: the Gloryhole needs a cock, and under 4'0" (the `tiny` tag, `TINY_CM` in constants) you cannot reach it. Cond keys `heightLtIn` / `heightGteIn` (inches) also exist.
- **Fx added:** `{ k: "rollFlag", f, chance }` sets the flag with that chance and otherwise clears it (roll an offer when a scene opens). Card fx `{ k: "foeLust", n, chance, text }` raises the foe's lust with a chance and logs `text` (Beg: `BEG_FOE_CHANCE`, `BEG_FOE_LUST`). `{ k: "swap", by, named: true }` makes the swap a named one (below).
- **Body swaps replace the deck.** Each body stores its own 10-card deck (and its gear), and a swap hands the whole list over. A card with `keepOnSwap` stays with the mind. See docs/FORMATS.md "Persistent decks".
- **The Imp's Deal** is a chance, not a given: after losing to an imp it is offered with `IMP_DEAL_CHANCE` (35%, rolled when `lose_imp` opens), every time, until you sign it (flag `imp_deal_signed`, set on signing). Signing swaps you into that imp's body and deck. That imp gets a name from `IMP_NAMES` (placeholders); you take it and he takes yours: the thief record `state.thieves.imp` (see Thieves below). Look at yourself and the sheet show your current name, `state.identity.orig.name` keeps the true one, and the Hunt fight is against him wearing your name and body.

## Discovery, flee, masturbation, balls (v0.9.2)

- **Islands start locked and hidden.** Only Perryn is known. An island's `lock: { cond: { flag: X }, hidden: true, why }` hides it as a ship destination until flag X is set. Discover one with the fx `{ k: "unlock", f: X, island: id }` (it logs "New destination: ..."; the lint checks the flag matches the island's lock). Found by: `p_rumour_tsuzumi` / `p_rumour_angus` (Perryn docks, `w: 8`), `t_dragon_home` (WIP, unlocks Scalefall via flag `scalefall_open`), and the jungle (`sea_jungle_smoke` at sea or `f_jungle_view` on Scalefall). Events take an optional draw weight `w`. Old saves keep every island they had. Dev: `#dev=unlock`; `#dev=island:<id>` also discovers it.
- **Masturbate** needs Lust of at least `MASTURBATE_MIN_PCT` (30%) of `maxLust(c)`; the greyed-out reason names your genitals (`relieveWhy`).
- **Flee** (combat side panel): your Grace + Luck + d100 against the foe's (enemy `grace` / `luck`, default `FLEE_FOE_STAT`); success ends the fight with no loss, failure loses the turn. Enemy `unfleeable: true`, or `unfleeable: true` on a `combat` fx, turns it off.
- **Balls**: the backend size is `ballOf(c)` (inches across). Appearance says `balls the size of [ballobj]`, from the `BALL_OBJECTS` table in `src/constants.js` (marbles ... beach balls); Measurements (the character sheet) keeps the number; prose uses words only.

## Prose tags added (v0.9.3)

- `[pick]a[|]b[|]c[/pick]`: one option at random each time the text is rendered (options can be single words). Uses `Math.random`, not the seeded game RNG, so it never desyncs combat. Nests with `[if]` and `[x]` and other picks in any order.
- Time conds in `[if ...]`: `morning`, `afternoon`, `evening`, `night` (as `todNow()`), and `day` (morning or afternoon). `[if !night]` negates.
- `[if first]`: true the first time this text id renders, then false (`state.seenText[id]`, saved). Ids: scenes and events `scene:<scene id>` (events are `scene:ev_<event id>`), walking to an area `area:<island>:<area>`, arriving at an island `arrive:<island>`. Other prose (outcome texts, enemy and body descriptions) has no id, so `first` is false there.
- `[if likesmen]` / `[if likeswomen]`: true when `attractedTo()` says you are attracted to a man / woman. It follows your orientation and an imposed straight or gay kink (the pig hex's gay), which overrides it; bi is both. `[if !likesmen]` negates.
- `[if scaled]`: true when the covering is a scales one (id contains "scale", tag `scales`, or name contains "scale"), or you have any reptile, dragon or kobold part or tag (`SCALED_SPECIES` in `src/engine1.js`). None of those exist yet, so it is false until they do.

## Horns slot and colour tags (v0.9.4)

- **Slot `horns`** (like `wings` and `tail`, not a head sub-part): `FS.part("horns", id, { name, noun, species, tags: [..., "horns", "horned"], desc, tf, passives })`. `none` is the default, so a form with no `horns` in its `parts` has none, and TF toward such a form strips horns. Horns are in `VISIBLE` (they count for species and "passing"), in every species' `tfPriority`, in swaps, Appearance (after the head text), Look at a foe and the dev `part:horns:<id>` hook. Head parts must not mention horns.
- **Part ids:** `none`, `bull_horns` (bull form, minotaur; +1 attack), `demon_horns` (demon form), `imp_horns` (imp variants and swap bodies), `antlers` (stag form; +1 attack). Old saves get the horns of their head (bull, demon, imp, stag) or `none`.
- **Tags:** `[horns]` is the part noun (horns, antlers); `[if horns]` is true with any horns part (they carry the `horns` and `horned` tags).
- **Colours:** `[cockcolor]` (the cock's own `color`, its organ type `color`, else `GENITAL_COLORS[species]`, else "pink"), `[skincolor]` and `[furcolor]` (both read the covering part's `color`; fallbacks "pale" and "brown"). A character may override with `c.colors = { cock, skin, fur }` (it travels with the body in a swap). `color` is an optional part field.

## Thieves (body swaps) and presentation (v0.9.5)

- **One thief per swap scenario** (only `imp` now): `state.thieves[scenarioId]` is that NPC's record; `state.thiefKey` points at the one in focus (set by a swap, a hunt or a sighting). Fx `swap` takes `scenario` (default: the foe id), `named`, `kinks`; `swapBack` takes an optional `scenario`. Cond `canSwap: "imp"` checks that scenario's slot (`canSwap: true` checks the current one).
- **Record shape:** `{ scenario, by (enemy id), name (their own true name, the one you now carry; null if unnamed), wearsName (what they go by now: your old name), originalName (your name before the swap), variant, rec (the body they wear: your old body, frozen as swapped; rec.deck is your old deck), loc, kinks, named, flags: {}, met (hunts and talks), seen (sightings), rel: { affection, stage, flags } }`. `rel` is only a placeholder for a future per-NPC relationship file. After a swap back the record is deleted. Old saves migrate `state.thief` + `state.swappedWith` into `thieves.imp`.
- **Presentation** (`presentationOf(c)` m / f / n, `presentedPro(c)` he / she / they): from the femininity score `femOf(c)` (-100 masc .. +100 fem, derived from organs, frame and every part / trait `femMod`; docs/BODY_SYSTEM.md section 11). Thief pronouns and `pro: "auto"` use it.
- **Prose tags:** `[thief]` (the name they go by now), `[thiefreal]` (their own name), `[thiefhe] [thiefhim] [thiefhis] [thiefhers] [thiefhimself]` (capitalise the first letter for a capital, like `[He]`), `[if thief:<tag or part id>]` (derived tag of the thief's body such as `cock` or `demon`, or a part id such as `imp_horns`; `!` negates). They read the current thief; `prose(s, { scenario })` reads another. With no thief: "someone" and they/them.

## Scope: who a scene is about

Prose and conds that name "the NPC" or "the thief" read the **scope**: `{ npc, scenario }`. It comes from, in order: the fight you are in (the enemy id; a hunt uses that thief's slot), the current scene (keys `npc` and optional `scenario` on the scene or event; `win_<enemy>` / `lose_<enemy>` scenes use that enemy), else nothing. Chained scenes (`next`) keep the last scope unless they set their own. `npc` is an `FS.npc` id or an enemy id. `scenario` is a swap scenario (an enemy id, default = the npc). Unscoped thief tags use the scope's scenario, and fall back to the current thief (`state.thiefKey`).

## Scoped thief tags

Any thief tag takes `:<scenario>` to read that scenario's thief anywhere, regardless of scope: `[thief:imp]` (the name they go by now), `[thiefreal:imp]` (their own name), `[thiefhe:imp]` `[Thiefhe:imp]` `[thiefhim:imp]` `[thiefhis:imp]` `[thiefhers:imp]` `[thiefhimself:imp]`, and `[if thief:imp:cock]` (a derived tag or part id of that thief's body; `[if thief:cock]` is the unscoped form, one colon = tag, two = scenario:tag). With no such thief: "someone", they/them, cond false (an explicit scenario never falls back to another thief).

## Cock-length words

`[cockadj]` is picked at render from a list per length tier (inches; prose shows the word, never the number): under 3 tiny, under 5 small, under 7 modest, under 9 healthy, under 13 huge, under 18 massive, under 30 enormous, 30+ monstrous (`ADJ.cock` in `src/constants.js`: `[max, [words]]`, the tier word first). Cosmetic random, so it never touches the seeded RNG. The adjective *monstrous* is only a word: the `monstrous` body tag (3+ non-human visible parts) is separate and no cond reads an adjective. The older tags `tinycock` (under 3") and `bigcock` (10" and over) are unchanged and do not follow the tiers.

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

**Prejudice** reads your form (tags and species). Prose: `[if prej]` any match, `[if prej:wary]` that reaction, `[if prej:<npc>:<reaction or any>]`; `[prejtag]` is what triggered it (`monstrous`), `[prejreaction]` the reaction word; both are empty with no match, and `[prejtag:<npc>]` names an NPC. Cond objects: `{ prej: true }` (any), `{ prej: "wary" }` or a list, `{ notPrej: true }`. First reactions pair with `[if first]`: `[if first][if prej]...[/if][/if]`. No affection hook yet: `rel` on thieves is still just a placeholder.

**Branching.** A choice's `cond` gates it, and `ifUnmet` picks what a failing cond does: `"show"` (default) lists it greyed with its `why`, `"hide"` leaves it out until the cond holds. A choice that needs both lists them in `gates: [{ cond, ifUnmet, why }]`. `next` (on a choice, a pass / fail branch or a roll outcome) can be a branch list: the first entry whose cond holds wins, and the last must be a plain fallback. The branch is decided when you choose, before the fx run.

```js
{ text: "Ask for a private tour", gates: [{ cond: { tag: "cock" }, ifUnmet: "hide" }, { cond: { fit: ["small", "ok"] }, why: "Too big for the porter." }],
  next: [{ cond: { prej: true }, scene: "t_porter_wary" }, { cond: { fit: "prefer" }, scene: "t_porter_prefer" }, "t_porter_ok"] }
```
A worked example is `content/events/tsuzumi/t_porters.js` (placeholder NPC data: `otter_deckhand`, `tanuki_porter`, `nuki`, and the `goblin_f` enemy).

## Lint warnings (cross-references)

Besides hard errors, the lint lists **warnings** that never fail the build (printed by `node scripts/build.js` and `node scripts/lint_content.js`): cond `tag` / `notTag` / `tagAny` values that no part carries and the engine never derives (or `slot:part` ids that do not exist), `canSwap` scenarios that are not enemies, and in prose: `[if <tag>]` with an unknown tag, `[if thief:<scenario>:..]` / `[thief:<scenario>]` with an unknown scenario, `[if fit:<npc>:..]`, `[if prej:<npc>:..]`, `[prejtag:<npc>]` with an unknown NPC. Missing scenes (`next`, branch lists, services, lossChoice), items, parts, enemies and npcs referenced from data stay hard errors.

## NPCs, sub-areas and dialogue (v1.0)

Full syntax with examples: docs/FORMATS.md. Short version:

- NPC fields: `pro` (or `"auto"` from `body`), `affection` / `lust` tracks, `stages` / `lustStages` (negative `at` is an opt-in drop stage, `sticky: true` never drops), `likes` / `dislikes` by tag, `schedule` (`at: "island:area"`, `tod`, `cond`, or `away: true`).
- New conds: `stage`, `lustStage`, `affectionGte`, `affectionLt`, `npcLustGte`, `npcLustLt`, `npcFlag`, `notNpcFlag`, `seen`, `notSeen`, `status`, `notStatus` (all take an optional `npc`).
- New fx: `affection`, `npcFlag`, `npcPro`, `npcAway`, `talk`; `lust` with `npc` moves the NPC's lust.
- New prose tags: `[npcname]`, `[npche]` `[npchim]` `[npchis]` `[npchers]` `[npchimself]` (capitalised forms, `:id` scope), `[liketag]`, `[disliketag]`, `[if stage:x]`, `[if lust:x]`, `[if npcflag:x]`, `[if seen:node]`, `[if likes]`, `[if dislikes]`, `[if formchanged]`, `[if prejfirst]`, `[if firstvisit]`.
- Placeholder text is fine in choice text. Speech filters also change placeholder lines (this is intentional, so you can see them work).
- The lint checks dialogue targets (next, back, pass, fail, branch lists), check stats, end scenes, area links, docks, schedules and stages. Unknown mods, likes and dislikes tags are warnings.
