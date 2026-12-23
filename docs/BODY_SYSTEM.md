# Body system

The one body model for **every** creature: you, swap records, foes, and many NPCs. A body is a plain object made by `makeCreature(spec)` (`src/anatomy.js`). Every helper, fx, cond and prose tag reads the same fields, so whatever works on you also works on an NPC.

Engine files: `src/anatomy.js` (model, organs, frame, growth, colours, variants), `src/goals.js` (TF goals), `src/body.js` (`derive` tags, `checkCond`, capacity, measurements), `src/prose.js` (`bodyWords`, `describeBody`). Data: `content/parts/` (parts, organ types, species, forms), `content/variants/` (named bodies), `content/goals/` (TF goals). Constants: `src/constants.js` (`BUILD_RULES`, `BUILD_PRESETS`, `CHEST_RULES`, `ENDOW_FLOORS`, `ENDOW_TOPS`, `GOAL_CHANCE`, `GOAL_FAILSAFE`, `TF_STEP_MAX`).

## 1. The model

```js
c.parts   = { head, covering, arms, lowerBody, tail, wings, horns }   // VISIBLE parts only (part ids in PARTS[slot])
c.body    = { weight, tone, belly, hips, ass,                         // frame (weight / tone 0-100+, the rest 0-10ish)
              stretchV, stretchA, stretchM, gapeV, gapeVT }           // hole stretch (permanent) and pussy gape (recovers)
c.organs  = {
  cocks:      [{ type, len, girth, color? }],     // 0..n; cocks[0] is the PRIMARY ([cock], [cockadj], fit, relief)
  balls:      null | { count, size, type?, swell?, bonus?, stage? },   // only with a cock; swell = the swell trait (section 12), bonus = its temporary extra size
  pussy:      null | { type, depth, loose, color? },
  breastRows: [{ size, type? }],                  // row 0 always exists (size 0 = flat); size is cups 0-19
  anus:       { loose, t }                         // looseness 1-5, t = clock of the last stretch
}
c.fem     = 0                                     // femininity OFFSET only (the score itself is derived: section 11)
c.colors  = { skin, fur, hair, eyes, cock }       // each optional; colorOf(c, what) falls back to the part / species / DEFAULT_COLORS
c.variant, c.race, c.label                        // the variant it was built from; a race word (placeholder species); a display label
c.capMods, c.bodyStats, c.traits, c.height        // per-body cap mods, stat mods, traits, base height (cm)
c.goalOnce, c.foeVariant                          // once-per-body goal steps done; a foe's variants-entry id
```

**Derived, never stored:** the build word (`buildOf(c)`: weight + tone through `BUILD_RULES`), the chest display part (`chestOf`: biggest row through `CHEST_RULES`), the rump display part (`rumpOf`: biped, taur, naga or feral from the lower-body plan), gender (`genderOf`: male / female / herm / neuter), size category (`sizeOf`: height). `partOf(c, slot)` reads a stored or derived part, so `partOf(c, "torso")` is the build part.

**Limits.** No caps and no warnings: only floors (`ENDOW_FLOORS`) and two tops that are scales (`ENDOW_TOPS`: loose 5, tone 100). `clampEndow(key, v)`.

**Organ types.** `ORGANS[kind][id]` for kind `cock`, `pussy`, `balls`, `breasts`: `{ name, noun, species, tags, desc, tf, color?, shape?, cards, passives }`. A type change keeps the numbers (no species rebase). Each species registers `cock` and `pussy` types under its own id (`FS.genitals`); extra types use `FS.organ` (in content: `canine`, `equine`, `pigpirate`, `fennec_vulpine`). `FS.genitals` entries may take an optional `tf` string (5th array slot, or a `tf` field on an object entry) for both cock and pussy; if it is omitted, the generic default is used. Type-change `tf` is run through `prose()`. The engine adds the `cock` / `pussy` / gender tags itself.

### Helpers (read)

`cocksOf(c)` `cockOf(c, i=0)` `hasCock(c)` `biggestCock(c)` `pussyOf(c)` `ballsOf(c)` `rowsOf(c)` `bustSize(c)` (biggest row) `analLoose(c)` `organDef(kind, type)` `organName(kind, type)` `primaryOrganRef(c)` / `organRefName("cock:equine")` `genderOf(c)` `sexOf(c)` (legacy m/f; a herm reads "f") `sexWords(c)` `girthOf` `ballOf` `flareOf` `buildOf` `buildName` `chestOf` `partOf` `bellyOf` `colorOf` `growValue(c, what, which)` `measurements(c)` `derive(c)` (tags, species counts, height) `hasTag(c, tag)`.

### Helpers (change)

`organFx(c, f)` (all organ ops), `addCock` `removeCock` `setCockType` `addPussy` `removePussy` `setPussyType` `addBalls` `removeBalls` `addBreastRow` `removeBreastRow` `setBreastType`, `growBody(c, what, n, quiet, which)`, `setColor(c, what, value)`, `setPart(c, slot, id)` / `transformPart` (slot `torso` applies a build preset), `runGoal(c, id, opts)`. All return true when the body changed, log only for you, and respect locks (a hex pins all genitals; a curse with `locks: ["genitals"]` and optional `lockSp` pins organs of that species).

`which` (cocks / rows): `"first"` (default) `"all"` `"smallest"` `"largest"` `"random"` `"last"` or an index. A type change with no `which` changes the first cock not already of that type.

## 2. Effects (fx)

| fx | shape | notes |
|---|---|---|
| organ | `{ k: "organ", op: "add" \| "remove" \| "type" \| "swell", what: "cock" \| "pussy" \| "balls" \| "breasts", type, which, len, girth, depth, loose, size, count, swell }` | `op: "swell"` (balls only) sets or clears (`swell: null`) the swell trait. | add a cock also adds balls if it is the first (`balls: false` to skip, `ballsSize`). Removing the last cock removes the balls. |
| grow | `{ k: "grow", what, n, which, max, min }` | what: `cock` (len) `girth` `balls` `bust` `ass` `hips` `belly` `weight` `tone` `pussy` (depth) `loose` `height`. `n` is steps; `max` / `min` only in lasting-effect `daily` fx (read `growValue`). |
| color | `{ k: "color", what: "skin" \| "fur" \| "hair" \| "eyes" \| "cock", value \| pick: [..] }` | |
| tf | `{ k: "tf", form: "<form / variant / goal>", n }` | pick mode: n changes toward it. `{ k: "tf", goal: "<id>" }` runs item mode (CoC-style). |
| pressure | `{ k: "pressure", form: "<form / variant / goal>", n }` | builds pressure; at `TF_PRESSURE_THRESHOLD` one pick-mode change. |
| tfPart | `{ k: "tfPart", slot, id }` | one visible part (slot `torso` = a build). |
| setGenitals | `{ k: "setGenitals", set, sex? }` | every cock / the pussy to type `set`. **Intended:** a forced `sex: "m"` / `"f"` REMOVES the other organ (and balls with the last cock), as the old single genitals slot did. Omit `sex` to keep what you have. |
| hexGenitals | `{ k: "hexGenitals", id, cock: { type, len, girth }, balls: { size }, pussy: null \| {..}, curse, orient }` | pinned until `dispelHex`; your own organs are kept on `c.hex.prev`. |
| cowgirl | `{ k: "cowgirl", n }` | legacy alias of `{ k: "tf", form: "cowgirl", n }`. |
| plan | `{ k: "plan", to: "biped" \| "taur" \| "naga" \| "feral", hours? }` | a normal TF fx that sets the lower-body plan (`to`). Optional `hours` (aliases `for`, `duration`) times it out; nothing else depends on the timer. Cures and exits are ordinary content (another plan fx, or a form that carries a different `plan`). |

Cards take the same `organ`, `color`, `grow` (with `which`) and `tf` (`goal` too); enemy `lossTf` takes `{ form | goal, n }`.

## 3. Conditions

Choice `cond` keys (`checkCond`, `src/body.js`); the same work in goal step `if`.

- `part: [slot, id]` / `notPart: [slot, id]` (any slot, derived ones too: `["torso", "fat"]`)
- `gender: "herm"` or a list; `hasCock` `hasPussy` `hasBalls` (true / false)
- `cockType: "equine"` (any cock of it) / `notCockType`; `pussyType` / `notPussyType`
- `fem: { gte, gt, lte, lt }`: the femininity score; `prefers: "masc" \| "fem" \| "andro" \| "men" \| "women" \| "both" \| { gte, lte }`: your score is in that lean / range (what an NPC's `prefers` runs; `presents: "masc" \| "fem" \| "andro"` still works)
- `build: "chubby"` or a list; `variant: "<variant id>"`
- `measure: { <what>: { gte, gt, lte, lt } }`: any `growValue` (`cock`, `girth`, `balls`, `bust`, `rows`, `cocks`, `pussy`, `loose`, `anal`, `ass`, `hips`, `belly`, `weight`, `tone`, `height`)
- `color: [what, value]` / `notColor`
- `tag` / `notTag` / `tagAny` (any tag below); `spGte: [species, n]` (parts of that species)
- `npcTag: [npc id | null, tag(s)]`: the NPC's body has the tag(s) (null = the scene's NPC)
- `plan: "naga"` (or `taur` / `feral` / `biped`): the current lower-body plan. Prose: `[if plan:naga]` or `[if naga]` (the plan id is also a tag).
- `planFlag: "noHands"` (or a list): a restriction flag from the plan table, plus any `planFlags` / `notPlanFlags` on the lowerBody part. `{ flag: "noHands" }` works for the reserved plan-flag names too. Prose: `[if noHands]`, `[if planflag:noHands]`.
- `understands: "panda"`: true if the player is not speaking that tongue, or the current NPC has `understands: ["panda"]`.


## 4. Tags

`derive(c).tags`, used by `[if tag]`, `tag` conds, NPC likes / prejudice, curses and gear `fit`:

- gender and organs: `male` (cock, no pussy) `female` (pussy, no cock) `herm` `neuter` `cock` `pussy` `balls` `multicock` / `multi` (2+ cocks) `multirow` (2+ breast rows) `breasts` / `flat`
- sizes: `bigcock` / `tinycock` (the biggest cock) `bigbust` (biggest row) `bigass` `tiny` `small` `large` ...; `slow` (a taur with weight 50+ or very tall)
- `masc` (score <= -20) `femme` (>= 20) `andro` (between): what the body reads as (section 11); `swelling` (ball swell running)
- body plan: `biped` `taur` `naga` `feral`, plus restriction flags (`noPants`, `noHands`, `grip`, `quadruped`, `slither`, …) — see section 17
- every tag on a visible part, on the derived torso / chest / rump parts (e.g. `fat` `obese` `soft`), and on each organ type (e.g. a species id)
- species ids, `passing` `mixed` `monstrous` `supernatural` `corrupt`, traits, worn gear and lasting-effect tags
- `hasTag(c, "cock:equine")` / `"pussy:human"`: an organ of that type

## 5. Prose tags

`bodyWords(c)` builds one word map; the player reads it as `[word]`, the scene's NPC as `[npc<word>]` (same words, their body). Never numbers. `[a:phrase]` (or `[A:phrase]`) prints "a" or "an" plus the phrase by the first letter (`[a:ice bear cock]` → "an ice bear cock"); also the JS helper `article(s)`.

`[cock]` (primary type name) `[cocks]` (per-type list from `cocksList`: "an equine cock and a canine cock", "two equine cocks and a human cock"; one cock of one type is just the name) `[cockcount]` `[cockadj]` `[girthadj]` `[flare]` `[ballsadj]` `[ballobj]` `[pussy]` `[sex]` (primary genital noun) `[cup]` (row 0) `[bustadj]` (biggest row) `[rowcount]` `[assadj]` `[hipsadj]` `[bellyadj]` `[build]` `[depthadj]` / `[vdepth]` `[vloose]` `[aloose]` `[mouthadj]` `[size]` `[gender]` `[presentation]` (masculine / androgynous / feminine) `[presentationadj]` (seven words, strongly masculine .. strongly feminine) `[ballcount]` `[balls]` ("heavy balls", empty with none) `[skincolor]` `[furcolor]` `[haircolor]` `[eyecolor]` `[cockcolor]`. Old aliases still print words: `[cocklen]` `[cockgirth]`. `[if fem:gte:25]` / `[if fem:lt:-20]` test the score; `[if masc]` `[if femme]` `[if andro]` the reading.

**Balls rule (Brandy t165u): balls are always mentioned when they exist.** `describeBody` adds `US.lookBalls` whenever there are balls, and `US.lookSwollen` while swell is running. It skips `lookBalls` only when the primary cock type already covers them: set `mentionsBalls: true` on the organ type, or wrap the mention in `[if balls]...[/if]` in its `desc` (the wrap is itself the flag). It does not match the word "ball". Cock-type descriptions MAY mention balls, but must wrap them, because balls can be removed (`organ remove balls`, goals).

NPC versions: `[npccock]` `[npccockadj]` `[npccup]` `[npcbuild]` `[npcgender]` ... Conditions: `[if npctag:cock]`, `[if npctag:<npc id>:herm]`. Multi-organ: `[if multicock]...[/if]`, `[if multirow]...[/if]`.

Identity: `[name]` `[truename]` `[he]` `[him]` `[his]` `[hers]` `[himself]` (capitalise: `[He]`). Form: `[height]` (a size word: tiny to giant) `[size]` `[npcsize]` `[race]` `[build]`. **Prose never shows a body number.** No inches, no cup-band, no "6 foot". `[cocklen]` `[cockgirth]` `[flare]` `[balls]` are old names that now print words too. The scene NPC: the same words with `npc` in front read their body.

### The no-hardcoding rule

Every detail about the player's current body must come from a tag or sit inside an `[if ...]` check. Do not hardcode colour, species, paws or hands, hooves or feet, fur, scales or feathers, breasts, genitals, a tail, claws, horns, wings, or size words: they go wrong the moment the body has changed.

Exception: a forced-form scene (the player is locked in a named body, such as Trixie's goblin) may hardcode only the traits that form always has. Anything the form can still vary — sex, cup, height, clothes — still uses a tag or `[if]`.

Before you show a new scene, run `node scripts/lint_body.js`. It scans scene and event prose and prints `file:line: word` for hardcoded player-body words outside a tag or `[if]`. A trailing `// lint-ok` on the source line suppresses every hit on that line; `// lint-ok: cock, green` suppresses only those words.

### Conditions in prose

`[if cond]...[/if]`, with optional `[else]` and `[if !cond]`. Any part or body tag works as `cond`. The usual body ones:

- Sex and genitals: `[if cock]` `[if pussy]` `[if balls]` `[if male]` (cock only) `[if female]` (pussy only) `[if herm]` `[if neuter]` `[if masc]` `[if femme]` `[if andro]` `[if fem:gte:25]` `[if fem:lt:-20]` `[if swelling]` `[if multicock]` `[if multirow]` `[if breasts]` `[if flat]`
- Appendages and covering: `[if tailed]` `[if winged]` `[if horns]` / `[if horned]` `[if clawed]` `[if hooved]`; `[if furred]` `[if scaled]` `[if feathered]`
- Body plan: `[if biped]` `[if taur]` `[if naga]` `[if feral]` `[if noHands]` `[if grip]` `[if quadruped]` `[if slither]` (section 17)
- Size category: `[if size:large]` (exact) `[if sizegte:large]` `[if sizelte:small]` (yours); `[if npcsize:small]`; `[if bigger_than_npc]` `[if smaller_than_npc]` `[if same_size_npc]` `[if much_bigger_than_npc]` `[if much_smaller_than_npc]` (also `:<npc>`). Categories: tiny small average large huge giant.
- Capacity (holes: `vag` `ass` `mouth`): `[if fits:ass]` `[if fitsstretch:ass]` `[if toobig:ass]`, and `npcfits:` / `npcfitsstretch:` / `npctoobig:` for your insertion into their hole; name the NPC as `[if fits:rughar:ass]`. `[if gaped:ass]` `[if gaped:vag]`.
- Size and shape: `[if tiny]` `[if small]` `[if large]` `[if slow]` `[if fat]` `[if bigcock]` `[if tinycock]` `[if bigbust]` `[if bigass]`; sea forms: `[if seal]` `[if eel]` `[if walrus]` `[if aquatic]` `[if slick]` `[if tusked]` `[if flippered]` `[if whiskered]` `[if thicktail]`
- Species: `[if species:goblin]` (most of the body) or `[if goblin]` (any part of that species). Use the species id from `content/parts/`.
- Clothes: `[if naked]` `[if topless]` `[if bare_below]`
- Lasting effects and worn gear (tags only while they apply): `[if musky]` `[if honest]` `[if sensitive]` `[if drained]` `[if lactating]` `[if swollen]` `[if brooding]` `[if branded]` `[if crown_owned]` `[if chaste]` `[if collared]` `[if earringed]`; `[if blocked:relieve]` / `[if blocked:cock]` / `[if blocked:pussy]`. A scene with sex should offer a branch or fallback when a hole is blocked.
- Derived and traits: `[if passing]` `[if mixed]` `[if monstrous]` `[if supernatural]` `[if corrupt]` `[if stank]` `[if inheat]` `[if bred]`

Write `[if pussy]...[else]...[/if]`, not a bare "your pussy". A tag in the same phrase is not a substitute for the check: `[cup] cup tits` still needs `[if breasts]` if the body might be flat.

### Paste this to a drafting model

```
You are writing second-person scene prose for Formshift, a transformation game. The player's body can change at any time.

Rule: every detail about the player's body must come from a tag or sit inside an [if] check. Do not hardcode colour, species, paws or hands, hooves, fur, scales, feathers, breasts, genitals, a tail, claws, horns, wings, or size words. Do not invent tags.

Forced-form exception: if the scene is locked to one named body, you may hardcode only traits that form always has. Anything that form can still vary (sex, cup, height, clothes) still uses a tag or [if].

Substitutions (words only, NEVER numbers or inches): [name] [truename] [he] [him] [his] [hers] [himself] (capitalise: [He]); [height] and [size] (a size word), [npcsize], [race] [build]; [cup] [bustadj] [assadj] [bellyadj] [hipsadj]; [cockadj] [girthadj] [ballsadj] [ballobj] [cockcolor]; [vdepth] [vloose] [aloose] [mouthadj]; [skincolor] [furcolor]; part nouns [face] [covering] [hands] [hand] [foot] [feet] [legs] [tail] [wings] [horns] [sex] [chest] [ass], with optional :adj / :word for variety ([covering:adj] [face:word]); [sound] (a climax noise). [a:phrase] / [A:phrase] for a/an.

Conditions, as [if cond]...[/if] with optional [else] and [if !cond]: [if cock] [if pussy] [if male] [if female] [if breasts] [if flat]; [if tailed] [if winged] [if horns] [if horned] [if clawed] [if hooved]; [if furred] [if scaled] [if feathered]; [if naga] [if feral] [if noHands] [if grip] [if quadruped] [if slither]; [if size:large] [if sizegte:large] [if sizelte:small] [if bigger_than_npc] [if smaller_than_npc] [if fits:ass] [if toobig:ass] [if fitsstretch:ass] [if npcfits:vag] [if npctoobig:ass] [if gaped:ass] [if tiny] [if small] [if large] [if taur] [if slow] [if fat] [if bigcock] [if tinycock] [if bigbust] [if bigass]; [if species:goblin] or [if goblin] (any species id from content/parts/); [if naked] [if topless] [if bare_below]; lasting-effect tags [if musky] [if honest] [if sensitive] [if lactating] [if swollen] [if brooding] [if branded] [if crown_owned] [if chaste] [if collared]; [if blocked:relieve] [if blocked:cock] [if blocked:pussy]; [if passing] [if mixed] [if monstrous] [if supernatural] [if corrupt] [if stank] [if inheat] [if bred].

Variety: [pick]one[|]or the other[/pick]. Capacity: a scene where something goes in the player (or the player goes in someone) must check `fits` / `toobig` and give a fallback; use stretch only where the scene is meant to stretch. Do not name the player "Trixie" or any other body's name; use [name]. Do not assume clothes, a huge cock, or pants on a foe.
```

## 6. Body specs (makeCreature)

Every NPC (`FS.npc(..., { body })`), enemy (`body`), variant and the player start use one spec shape. All keys optional:

```js
{ variant: "imp",            // start from a variant (its chain merged), or:
  form: "orc",               // a form preset (parts, build, height, organ types)
  sex: "m" | "f" | "herm" | "neuter",
  origin, parts: { tail: "demon" },
  build: "stocky", frame: { weight, tone, hips, ass, belly, stretchV, stretchA, stretchM },
  organs: { cock: { type, len, girth }, cocks: [..], balls: { size } | null, pussy: { depth, loose } | null,
            breasts: 6, breastRows: [{ size: 6 }, { size: 4 }], anus: { loose } },
  height, size, colors: { hair: "red" }, traits: [], capMods: {}, bodyStats: {}, label, race, pro, libido, coin, corruption, level }
```

`fem: <n>` sets the femininity offset; `gender` (variants) is a goal target, not a start (section 8).

`organs.cock` patches the primary (a `len` with no `girth` recomputes the girth from the type's shape); `organs.cocks` replaces the list; `balls` follows the primary cock unless given; `null` removes. A spec with `variant` and extra keys merges the extras on top.

## 7. Variants

`FS.variant(id, { base, ...spec })` in `content/variants/`. `base` is a form id or another variant id; `resolveSpec` merges the chain base-first: `parts`, `frame`, `colors`, `capMods`, `bodyStats`, `stats` merge key by key; `organs` patch (`cock` / `pussy` / `balls` / `anus` merge, the rest replace); anything else replaces.

```js
// content/variants/foes.js
FS.variant("imp", { base: "demon", label: "Imp", parts: { head: "imp", horns: "imp_horns", covering: "imp_skin", arms: "imp", tail: "imp" } });
FS.variant("imp_hooved", { base: "imp", parts: { lowerBody: "imp_goat", wings: "none" }, organs: { cock: { len: 3 }, balls: { size: 3.6 } } });
FS.npc("mudge", { name: "Mudge", body: { variant: "mudge" }, ... });
// an enemy variants entry points at a body variant:
variants: [{ id: "hooved", label: "Hooved", desc: "...", variant: "imp_hooved" }]
```

A variant is also a TF goal by its own id: `{ k: "tf", form: "imp" }` moves you toward the imp body (its parts, organ types, colours and the sizes it sets). `variant` conds test `c.variant` (the variant a body was built from).

## 8. Goals

`FS.goal(id, def)` in `content/goals/`. Every form and variant is also a goal (template only).

```js
FS.goal("cowgirl", { template: "bull", pickFrom: 99,
  limit: [2, 3],                                     // item mode: 1 change, +1 per 1-in-N roll that hits (CoC initTransformation)
  failsafe: { text: "...", fx: [...] },              // item mode, nothing changed (default GOAL_FAILSAFE; false = none)
  onComplete: { cond, chance, text, fx, flag, scene, badEnd },   // OPT-IN, the use that completes it
  overdose:   { ... },                                           // OPT-IN, a use when it was already complete (no default bad end)
  steps: [
    { id: "cowpussy", if: { spGte: ["bull", 2] }, organ: { op: "add", what: "pussy", type: "bull" } },
    { id: "soft", grow: { what: "tone", n: -2, to: 25 } },
    { id: "bust", chance: 0.3, grow: { what: "bust", n: [1, 2], to: 14 } },
    { id: "hair", color: { what: "hair", pick: ["black", "white"] } },
    { id: "tail", set: { slot: "tail", pick: [{ id: "bull", w: 3 }, { id: "none", w: 1 }] } },
    { id: "cowpro", free: true, once: true, if: { gender: "female" }, fx: [{ k: "pro", pro: "she" }] }
  ] });
```

- **Steps**: exactly one of `set` (a part; slot `torso` = a build preset), `organ` (an organ fx), `grow` (`n` or `[lo, hi]`; `to` is the target, so the step closes when reached and runs the right way), `color`, `fx`, `text`. Each step auto-guards (it is open only if it would change something), plus `if` (any cond), `chance` (item mode, default `GOAL_CHANCE` 0.5), `free` (runs whenever open, does not use up the limit), `once` (once per body), `extra` (not needed for "complete").
- **template**: a form / variant whose parts (in `TF_PRIORITY` order, with `partOdds`), organ types and (variants) colours and sizes become the first steps.
- **Modes**: item (items, CoC-style: steps in order, each rolls its chance, up to the limit) and pick (pressure, cards: n changes, each among the first pickFrom open steps, default 3). Both are capped at TF_STEP_MAX, and both have **exploding rolls**: the slot makes its base changes, then each success has TF_EXPLODE_CHANCE (0.5) to add one more, chained, up to TF_EXPLODE_CAP (5) per slot. So an explicit content n is the base of the part slot; explosions can add a few more on top.
- **Goal-form size steps, own size slot**: every species / variant goal form targets height, weight, tone, hips and ass (sizeSteps in src/goals.js), plus **organ sizes** (organSizeSteps): cock length, girth, balls and pussy depth (from the variant's organs if it sets them, else the species endowment ENDOW_BASE), and breasts (variant breasts if set, else a female body, meaning a pussy or no cock, gets the form's bustF or BREAST_START.f 3, and a male body gets BREAST_START.m 0; resolved when the step is read). Targets for body size: the form / variant height; weight / tone from its build (+ frame); hips / ass from its frame, else TF_SIZE_FRAME_DEFAULT (5 / 5). Size steps are not in the part pool. Each TF use has a **part slot** (parts, organ types, colours, deck steps) and a separate **size slot** that starts with TF_SIZE_BASE (3) size changes, exploding as above. Pick mode: each size change picks a random open size step. Item mode: each size change takes the first open size step whose TF_SIZE_CHANCE (0.9) roll passes. A size step moves toward its target by the larger of a random amount (TF_SIZE_STEP: height 4-10 cm, weight / tone 3-7, hips / ass 1-2; TF_ORGAN_STEP: cock length / pussy depth 0.5-1.5 in, girth 0.1-0.3, balls 0.15-0.4, breasts 2-4 cups) and a share of the remaining distance (TF_SIZE_FAR: height / weight / tone 0.4, hips / ass 0.5; TF_ORGAN_FAR 0.5), never past it, with a placeholder line from US.tfSize. An organ size step only runs while that organ exists (no cock, no cock size). A goal's own grow step with "to" for one of these replaces the generated target; waypoint steps (cowgirl bust 14, then bust_more 18 once bust is 14+) hand over once the first target is reached. Tags (tinycock, swelling) and curse-driven sizes are untouched. Tuned so a full TF finishes in about 10 uses or fewer. The dev one-click form (devForm) sets the form's height, build, hips and ass.
- `runGoal(c, id, { mode, n, bonus, quiet })` returns the changed step ids; `goalComplete(c, id)`.

### Dimorphism is trait-driven

**Standing rule:** presentation is read from what you have; it never picks a part or a trait. A dimorphic extra (a lion mane, a stallion crest) is a trait, or occasionally a separate part, that a TF step, an item or an event grants or removes (`{ k: "trait", id }` / `{ k: "untrait", id }`, or `tfPart` for a part). It carries its own `femMod`. Do not auto-select a sexed part from the femininity score (the old form `dimorph` field is removed: it made a loop, because the mane then pushed the score further masc).

```js
FS.trait("lion_mane", { name: "lion's mane", femMod: -45, tags: ["maned"], desc: "...", tf: "...", untf: "..." });
FS.goal("lion", { template: "lion", steps: [
  { id: "mane", extra: true, chance: 0.4, fx: [{ k: "trait", id: "lion_mane" }] }   // optional; not gated on presentation
] });
```

A variant that should start with the extra lists it: `{ base: "lion", sex: "m", traits: ["lion_mane"] }`. `femMod` is summed from every source that can carry one: each part slot, the derived build / chest / rump parts, every organ type, traits, curses, and worn gear / clothing (`equip.femMod`).

### Gender targets

A goal, form or variant may declare `gender`: the organ configuration its steps push toward. It generates ordinary steps (ids `g_pussy` `g_nopussy` `g_nocock` `g_cock` `g_fewercocks` `g_noballs` `g_balls` `g_rows`), so limit, chance, `pickFrom`, once and the failsafe all work, and `goalComplete` counts them.

```js
gender: "female"                    // presets: male, female, herm, neuter (GENDER_TARGETS in src/goals.js)
gender: { if: { spGte: ["bull", 2] },          // guard on every generated step
          cocks: 0, pussy: true, balls: false, // cocks = exact count wanted; pussy / balls = true | false
          breastRows: 1,                        // minimum rows
          cockType, pussyType, chance }         // types default to the template species' own
```

Rules: a cock is removed only once a wanted pussy exists (no neuter half-way); balls only follow a cock; a goal with no `gender` leaves your configuration alone. Used by `content/goals/cowgirl.js`. For another species or path add one `gender:` line to its goal (or the form / variant for a template-driven push).

## 9. NPCs

Every NPC and foe body is a full creature in this model (`npcBody(id)` caches `makeCreature(def.body)`; foes use `makeFoeBody`). There are no NPC-only body fields: no top-level `sex`, `size`, `nums`, `height`, `build` or `species` on an NPC; it all lives in `body` (usually `{ variant: "<id>" }`). NPC attraction to you: `prefers` (a lean word or `{ gte, lte }` on YOUR femininity score; optional, with the old `attracted` cond still honoured; both must hold) feeds `npcWants` / `[if wants]` as before. Fit (`fit` / `prefer`) reads the primary cock; `npcMods` reads the same holes as yours; `[npc*]` words and `npcTag` read their body like yours.

## 10. Recipes

**A species.** `content/parts/<species>.js`: `FS.part` for each visible slot, `FS.genitals("<sp>", { m: [...], f: [...] })` (the cock and pussy types), `FS.species("<sp>", { label, endow: { cockLen, vagDepth, vagLoose }, shape: { girth, ball, flare, flareName }, tfPriority, form: { name, species, height, build, parts, bustF? }, relieve })`. The form is the species' TF goal and variant base.

**A variant.** Add `FS.variant("<id>", { base: "<form or variant>", ...overrides })` to `content/variants/npcs.js` or `foes.js` (or a new file there). Point an NPC at it with `body: { variant: "<id>" }`, or an enemy variants entry with `variant: "<id>"`.

**An extra organ type.** `FS.organ("cock", "<id>", { name, noun, species, tags, desc, tf, color?, shape?, cards })` next to its species.

**A TF source.** A scene / card fx `{ k: "tf", form: "<form, variant or goal>", n: 1 }`, `{ k: "pressure", form, n }`, an item `use: [{ k: "tf", goal: "<id>" }]`, an enemy `lossTf: { goal | form, n }`, or a direct `{ k: "organ", ... }` / `{ k: "grow", ... }`. For a custom path, write `FS.goal` with steps.

**Save shape changes.** Bump `SAVE_VERSION` and add a step to `MIGRATIONS` (`src/state.js`); v38 converted every old body with `upgradeLegacyBody`. `fixOrgans` (validate) repairs any body on load.

## 11. Femininity score

`femOf(c)`: -100 (masc) .. +100 (fem), **derived**, plus one stored offset `c.fem`. Terms (`FEM` in `src/constants.js`): cock -20, pussy +20, balls -5; the biggest breast row `+6 per cup` (to +60) with flat at -15; hips +4 per point over 3, ass +2 over 3; tone -0.25 per point over 45; then every `femMod` number on: each visible part, the derived build / chest / rump parts, every organ type (each cock, the pussy, balls, every breast row), traits, curses, and worn gear / clothing (`equip.femMod`); then `c.fem`. A plain male is about -40, a plain female about +35.

**Why derived plus an offset (not a stored, drifting base).** TiTS stores femininity and nudges it with items and events, clamping it by genital configuration; that needs drift bookkeeping and goes stale when parts change. Here parts, organs and frame already change through TFs, swaps and gear, so the score follows them for free, swaps carry it, and nothing can desync. `c.fem` (fx / variant `fem:`) covers hormone-like effects that are not a part. A trait's or part's `femMod` is how a mane (`lion_mane` -45) or stallion crest (`horse_mane` -20) fights the body: presentation is read from what you have, never the other way round.

Readings: `masc` / `femme` / `andro` tags at +-20; `presentationOf(c)` m / n / f drives `presents` conds and `presentedPro` (auto pronouns); `[presentation]` / `[presentationadj]`; `femWord`.

**Attraction** scores against it: orientation `men` is into bodies with score <= 10, `women` >= -10, `both` anything (the overlap near 0 is both; `ORIENT_FEM`). The old `"m"` / `"f"` checks map to -50 / +50 (`FEM_OF_SEX`), so `likesmen` / `likeswomen` and kink-line keys (`K.lines.m` / `.f`) still work; the straight / gay kinks compare the target with your own side. Herms are not read as female: they score by their whole body (cock -20 + pussy +20, so their frame and parts decide). `sexOf(c)` (legacy m/f) is by organ when only one kind exists, else by score sign; attraction never uses it.

## 12. Ball swell (organ trait)

`balls.swell = { rate, reset, settle, stages }`, ticked by `swellTick(c, hours)` from `advance` and reset by `swellReset(c)` from `onClimax` (`src/player.js`). Modelled on TiTS Kui-Tan (balls swell as they fill while unreleased, drain on release, effects by size): the balls gain `rate` inches of `balls.bonus` per hour with **no cap** (`ballOf` = size + bonus, so every size word, cond and measurement sees it); a climax makes `settle` of the bonus permanent (`size`) and loses `reset` of it (default 1 = all). `stages: [{ at, first, again }]` (legacy `text` is `first`) print once as the bonus first passes `at` inches: `first` on the first cycle this save, `again` after a climax-reset (falls back to `first`). `c.swellSeen` records that a cycle has finished. `[if swelling]` while it runs; `measure: { swell: { gte: 3 } }` tests the bonus. Not tanuki-only: a cock type carries it (`swell:` on `FS.genitals` / `FS.organ`, copied to new balls and on a type change), or set it directly: `{ k: "organ", what: "balls", op: "swell", swell: {...} }` (`swell: null` clears), or in a body spec `organs: { balls: { swell: {...} } }`. Default stage prose is shared (`US.swellStages` in `src/strings.js`); a swell may override with its own `stages`. Tanuki values (`content/parts/tanuki.js`): rate 0.012 (about a 2" gain over a week), settle 0.1 — it carries the trait, not the lines.

## 13. Species added with this system

`horse` (organ types via `FS.species organs: { cock: "equine", pussy: "equine" }`, which also keeps the Gloryhole's equine set), `lion` (own types), `dog` (`canine` types), `tanuki` (swell). Each: parts for every visible slot, a form, relief text, a goal (`content/goals/<sp>.js`, template only), generic `<sp>_male` / `<sp>_female` variants (`content/variants/species.js`). `FS.species organs` maps a species to existing organ type ids when it shares them.

## 14. Deferred

Not needed for the systems to work, so left for later: pregnancy offspring, fertility / virility stats, birth-count tracking, and belly size tied to a pregnancy stage (section 18 is the minimal framework); a tuned femininity weight table and a `femMod` pass over human / existing parts (only `lion_mane` and `horse_mane` carry one); NPC reactions keyed on `fem` beyond `prefers` and `npcWants`; swell effects beyond stage text (mobility, lust or sensitivity by size, a pressure UI); per-species `SPECIES_STATS`; species cards and passives for horse / lion / dog / tanuki; a heron form for Krayne (still a human-shaped placeholder with `race: "heron"`); converting old cock-type descriptions that mention balls to the `[if balls]` form (Writer); NPC `fem` offsets and traits; a Look-screen row for the score.

## 15. Part words (flags) and relief voices

**Rule.** A part keeps its full prose (`desc`, `tf`) for Look and TF scenes. For writing *variable* prose it also draws words from a small, shared flag system (modelled on TiTS part flags). The engine adds nothing per species: parts list flags, flags own the words.

**Flags.** A fixed set of 13, in `content/parts/_flag_words.js` (`FS.flag(id, { adj, nouns })`): `furred` `scaled` `feathered` `smooth` `muzzled` `beaked` `fluffy` `long` `padded` `prehensile` `pawed` `hoofed` `taloned`. Each flag has ONE global word pool, filled once. `adj` = adjectives; `nouns` = alternative nouns by slot (only `covering` and `head`: fur / pelt, muzzle / snout, beak). **Constraint: no new flag, and no new feature noun or tag, without a line that needs it.** Prefer another word in an existing pool.

**Listing flags.** On the part: `FS.part(..., { flags: ["muzzled"] })`; or in `content/parts/_flags.js` (`FS.partFlags({ "head:gnoll": ["muzzled"], ... })`) for a part whose file you do not want to touch. The two merge. The build fails on an unknown flag or a map entry for a missing part (`FS.finish`). Only obvious flags are mapped today; add more when a line needs them.

**Optional per-species words**, only where they earn their place: `words: { adj: ["hyena-like"], word: ["gnoll fur"] }` on the part.

**Tags.** `[covering]` and the other part nouns are unchanged (`[face] [covering] [hands] [legs] [tail] [wings] [horns] [chest] [ass]`). New:

| Tag | Prints |
|---|---|
| `[hand]` `[foot]` | singular noun of arms / lowerBody (paw, hand, hoof, ...); part fields `hand` / `foot` override. `[hands]` is the plural, `[feet]` the plural of the foot (the part's `feet`, else from `hoofed` / `taloned` / `pawed`, else "feet") |
| `[<part>:adj]` | one adjective from the part's flags, its species `words.adj`, its colour (covering) and its size word (chest, ass). Works for `face covering hands hand legs foot feet tail wings horns chest ass` |
| `[<part>:word]` | the noun or a short phrase: the plain noun, a flag noun (muzzle, pelt), adjective + noun, or a species `words.word`. `hand` / `foot` use the plain singular only |
| `[sound]` | a climax noise from the dominant species' voice block (below) |

Capitalise the tag to capitalise the word (`[Covering:adj]`). A leading "a" is fixed to "an" when needed. `the sunlight warms your [covering:adj] [covering]`, `your [face:adj] [face:word]`.

**Repetition and fallbacks.** Picks are random, and locked per `prose()` call: two `[covering:adj]` in one render read the same word (`locks` in `prose`). No adjective available: the tag prints nothing and eats its following space. No noun pool: the plain noun. A part with no flags still works (colour, size, noun). Put the stable noun in `[covering]` when a sentence needs it twice.

**Relief and climax lines.** Out-of-combat relief (`relieveText`, `src/world.js`) picks its cock / pussy / climax lines from the **dominant species** (`mainSpecies`, by species score) when that species has `relieve` lines, else from the organ's own species, else human. If the species has no climax line, `RELIEVE.climaxDefault` (uses `[sound]` and `[hand]`) is used. Species may keep bespoke relieve and climax lines (later: per form or archetype), but they **must respect anatomy**: body parts only through tags and `[if]`. `node scripts/lint_relieve.js` lists hardcoded part words (paw, hand, hoof, cock, pussy, muzzle ...) in relief text; it does not fail the build.

**Voices.** `SPECIES_NOISE[species] = { speech: [...], climax: [...] }` (`FS.voice`, `content/parts/_voices.js`; fallback `SPECIES_NOISE._`). `speech` = feral speech noises (`src/dialogue.js`), `climax` = what `[sound]` draws. Keys are species ids (the old `canine` / `equine` keys are now `dog` / `horse`).

## 16. Lint

`scripts/lint_content.js` checks `gender` targets, rejects leftover `dimorph`, `prefers`, `fem`, organ `swell` ops, organ types, variants (base chain), goals (step kinds, part / build / organ ids, grow whats, hook conds), body specs on NPCs, enemies and variants (keys, ids, the old `torso` / `nums` / `genitals` shape), organ / colour / tf fx and the cond keys above.

`scripts/lint_relieve.js`: hardcoded body words in relief text (section 15). Flags and part-flag maps are validated at `FS.finish`.

## 17. Body plans

A single lower-body **plan** field: `biped` | `taur` | `naga` | `feral`. It extends the old taur hook (a `taur` tag on the lower body, `bodyType`, the 3.4× weight, the rear-genital note, `[if taur]`) instead of replacing it. Taur lower bodies still carry the `taur` tag.

**Where it comes from.** The lowerBody part's `plan` (a legacy `taur` tag still counts). Override with fx `{ k: "plan", to: "feral" }` or `{ k: "plan", to: "biped" }` — a normal TF fx. Optional `hours` times a temporary state out; nothing else depends on it. Feral is a full, permanent, playable plan, the same as taur or naga. Enter and leave through content (the fx, or a form whose lower body has that plan). There are no sources in this pass.

**Restriction table** (`BODY_PLANS` in `src/constants.js`):

| Plan | Flags |
|---|---|
| `biped` | (none) |
| `taur` | `noPants`, `noBoots`, `awkwardSit`, `noClimb`, `quadruped`, `noSwimFast` |
| `naga` | `noPants`, `noBoots`, `awkwardSit`, `noClimb`, `slither`, `swimFast` |
| `feral` | `noPants`, `noBoots`, `awkwardSit`, `noHands`, `noClimb`, `quadruped`, `noSwimFast` |

A part may add `planFlags: ["grip"]` or drop flags with `notPlanFlags` (the feral monkey keeps `grip` and drops `noClimb`). `noSit` is accepted as an alias of `awkwardSit`. `canUseHands` is false only when `noHands` is set and `grip` is not.

**Conds and prose.** `{ plan: "naga" }`, `{ planFlag: "noHands" }`, `{ flag: "noHands" }` (reserved plan-flag names), `{ understands: "panda" }`. `[if plan:naga]`, `[if naga]`, `[if noHands]`, `[if grip]`, `[if quadruped]`, `[if slither]`.

**Hooks wired (few, obvious):**

- Equipping: `noPants` blocks lower / under clothes unless the item is a `skirt` or `wrap`, or `fit.allowFlag` includes `noPants`. `fit.notFlag` / `fit.flag` read plan flags. `noBoots` is ready for items marked `boots: true` (none yet).
- Items that need hands: a held tool or weapon (`equip` with no `wear` line) will not equip while `noHands` and no `grip`. Consumable pack use still works: the line becomes a mouth-carry (`US.mouthUse`).
- Travel: a quadruped that is not `slow` takes 1 hour less on a trek (min 1). A link `{ climb: true }` is blocked by `noClimb` (`US.noClimb`). No swim hook exists yet (`swimFast` / `noSwimFast` are table-only).
- Fight: while `plan` is `feral`, grants `Pounce`, `Maul` and `Buck` replace baseline Strike / Guard. The feral lower bodies also list those cards as part cards.

**Forms and parts in this pass.**

- Horse-taur: part `lowerBody.horse_taur`, form / goal `horse_taur`. Big and bulky (height 220, stocky). Equine cock type (sheath, flare); genitals at the rear via `TAUR_GENITAL_NOTE`; existing ball rules.
- Naga: species `naga`, part `lowerBody.naga` (and head / covering / arms / `tail.naga_tip`), form / goal `naga`. Pussy type `slit`; cock type `hemipenes` (optional type; the default male body gets one). `feet: "coils"` so `[feet]` / `[foot]` never break. Rump display part `ass.naga`.
- Feral forms (scaffold + flags): `feral_monkey` (species `monkey`, part `lowerBody.monkey_feral`, keeps `grip`, can climb; source: the cursed idol in `j_monkey_idol`, Jungle Hills on Tekoro), `feral_cow` (species `bull`, parts `arms.cow_feral` / `lowerBody.cow_feral`, breast type `udder`), `feral_skunk` (parts `arms.skunk_feral` / `lowerBody.skunk_feral`). Rump display part `ass.feral`.

**Panda speech.** The panda form (`mainSpecies: "panda"`) turns on speech filter `panda`: quoted player lines become a short string of soft placeholder syllables (capped, punctuation kept). `{ understands: "panda" }` is true when the player is not speaking panda, or the NPC has `understands: ["panda"]`. The filter is skipped when that cond holds, so a listener who knows the tongue hears the line as written.

## 18. NPC swaps, night counters, scene choices, pregnancy

**NPC swap.** `{ k: "swap", npc: "merrin", scenario: "merrin_trick", named: true }` swaps you into that NPC's own body (`npcBodyRec`, shared with `stocksSwap`), in a thief slot named `scenario` (default `npc_<id>`). New scenario ids (`SWAP_SCENARIOS`): `en_gift`, `merrin_trick`, `kind_wreck`. `{ k: "swap", by: "imp" }` is still the imp deal (names swap). For an NPC swap the **names do not swap**: `[truename]` stays you, `[name]` is the body's name (the NPC's), `[thief]` is your old name, `[thiefreal]` / `[thiefreal:<scenario or npc id>]` the NPC's. `named: true` also learns the NPC's name. The thief roams like any thief (no pinning); the hunt, `win_hunt` / `hunt_offer` and `thief_swapback` all work; an NPC thief is labelled with the NPC's name. A scene with only `npc: "merrin"` finds that NPC's thief. The foe stats for the hunt come from `by`, else the NPC's `enemy`, else `imp`. A hunt scene `win_hunt_<scenario>` (no choices) is used for that thief if it exists. `{ k: "swapBack", scenario, text }`: `text` (prose) replaces the default line. Cond `{ thief: true | "<scenario>" }` is true when a thief wears your old body (any, or that slot).

**Swap names.** The name at the top of the sheet (`nameNote`) is your TRUE name unless a swap took the mind too: `SWAP_MIND_TAKEN` (constants.js: scenario ids, default none) or `{ k: "swap", ..., mindTaken: true }` set `thief.mindTaken`, and then the sheet follows the body's name. NPCs always use the body's name (`[name]`) until you correct them (`{ k: "correctName", npc? }`, offered on a misnamed conversation's first node; `[if knowsname]`, `npcKnowsYou`). "You go by" in Look and the Records name line still show the body's name.

**Night counters.** `{ k: "nights", id, add }` (default 1; or `to`), `{ k: "nightsRoll", id, min, max }` (a hidden goal, inclusive). Conds: `{ nights: { id, gte | gt | lt | eq } }`, `{ nightsDone: id }` (count reached the rolled goal). State: `state.nights[id] = { n, goal }`.

**Extra scene choices.** `FS.sceneChoice("svc_uncurse", { text, cond, why, fx, next })` adds an option to any scene from any file (before the last bare leave choice). Cond `{ extraChoices: "<scene>" }` is true when one of them is available. `svc_healer`'s "take this curse off me" uses it, so En's cleanse needs no hardcoding.

**Pregnancy** (minimal). State lives on the body: `c.preg = { kind: "live" | "eggs", by, hours, stage }`, a `SWAP_KEYS` entry, so it travels with the body through a swap (yours or a stolen one). `{ k: "pregnant", kind: "live" | "eggs" | "none", by, hours?, scenario? }` marks the body you wear now (call it AFTER a swap to mark the body you just took; `scenario` marks that thief's body; `none` clears; a second call on a pregnant body does nothing). `PREGNANCY` (`src/constants.js`) is the one table: timeline `hours` and `stages` (`at` fraction, `belly`, `look`, `log`, all `[placeholder]`). It ticks in `advance()` for you and every thief body. Conds `{ pregnant: true | "eggs" | "live" | false }` (true: either kind), `{ eggs: true }`; tags `pregnant`, `eggs`, `live_preg`, so prose `[if pregnant]`, `[if eggs]`; `[belly]` prints the stage's belly phrase (empty if not pregnant); the Look page adds the stage's `look` line; entering a stage logs its `log` once (your body only). At the end the pregnancy is cleared and, on your own body, scene `preg_birth` (live) or `preg_lay` (eggs) fires in explore mode (flags `preg_kind`, `preg_by`); a stolen body that comes to term just sets `th.flags.pregDone` / `pregBy`. Saves: all lazy, no save bump.

## 19. Random TF, set-or-add organs, plump growth

- `FS.tfPool(id, { cond?, entries: [{ w, cond?, fx } | { w, gen } | { w, pool }] })` in `content/parts/_random_tf.js` (engine `src/tfrandom.js`). `gen`: `parts` | `organs` | `grow` | `forms`, built at use time from the live tables. A part, organ type or form with `noTf: true` is never rolled (NPC-only bodies like the crab).
- Fx `{ k: "randomTf", pool?: id | [ids] (default "wild"), count?: n }`, in scenes and on cards (the card's target). Each roll retries up to 6 times until the body really changes. `{ k: "tf", form: "random", n }`: n steps toward one random obtainable form.
- Pools: `wild` (parts 3, organs 3, grow 2; the beach orgy mess), `parts`, `organs`, `grow`, `plump`.
- Organ op `set`: `{ k: "organ", op: "set", what, type }` retypes the organ you have, or grows one if missing (breasts: retype with `type`, else add a row; balls: add if missing).
- Grow `what: "plump"` (hips, ass or weight at random) or a list (`what: ["hips", "belly"]`): one of them per use (the Seal Witch's hex).


## 20. Pliability (how far a hole stretches)
A hole takes an insertion that fits, or one that "stretches" (up to capacity x `STRETCH_RATIO` x pliability), else it is "toobig" (`holeFit`, `holeState`, conds `fits` / `fitsStretch` / `tooBig`).
`pliability(c)` (src/body.js) = `PLIABLE.base` (1.35, constants.js; NPCs too) + `capMods: { pliable: N }` / 100 + `PLIABLE.perStep` per step of permanent stretch (`stretchV/A/M`), clamped to `PLIABLE.max`. `pliable` is just another capMods key, so any part, trait, curse, gear, status, flag or `SPECIES_CAPS` entry can set it (`naga: { pliable: 40 }`). `modsOf(c).pliable` carries it. Stretch scenes make you looser for good (the per-step term).

## 21. Stat floor and max HP

- `statOf(c, s)` (src/player.js): base stat plus curses, gear, level picks, body mods, statuses and fight drains, floored at 0. Out of combat it is capped at the cap (`capOf`) shifted by the main species' stat modifier (`SPECIES_STATS`: bull +20 Might lets a mind at 100 reach 120; goblin -10 Might caps at 90). In a fight there is no upper cap, so fight buffs stack freely. The body's own penalties (species, build, traits, `bodyStats`) can weaken a stat but never take it to 0 on their own: if the result is below 1 because of a body penalty, and the mind's own stat plus level picks minus strain (Will only) and fight drains is still at least 1, the stat is held at **1**. So a swap or body copy into a body with big penalties (Trixie: Will -25) cannot leave you at 0 Will and end the run as Hollow. Strain or a fight drain can still take it to 0.
- Max HP (`derive`, src/body.js) is floored at **1**.

## 22. Where TF comes from

See [ITEMS.md](ITEMS.md) section 5 (TF fx and their sources: tonic stall, events, loss scenes, curse ticks). Slots, exploding rolls and size targets: section 8.

- **Displayed weight** (`weightLb`, src/anatomy.js): from height and body fat (`body.weight`), plus breasts and balls. Muscle (`tone`) does not affect it: tone is only the measure of visual muscle.
- **Relieve as a taur:** Relieve is unavailable while `planOf(c)` is `taur` ("You can't reach back there in a taur body."). `relieveWhy` (src/world.js) gives the reason, shown on the disabled button.
- **Beak and oral:** a head with the `beaked` flag (corvid) blocks oral options. Cond `{ notBeak: true }` greys them with "Your beak gets in the way." (`hasBeak`, src/body.js). Gated now: the imp loss "Suck him off" and the seal-man "Let me taste you.". Receiving oral (gloryhole) is not gated.
- **Oni:** species `oni` (content/parts/oni.js, goal `oni`), Tsuzumi swamp. SPECIES_STATS: Might +45, Will +15, Wit -25, Grace -25. The Oni Shaman`s telegraphed Oni Rite pushes twice toward oni and drains Grace and Wit for the fight.
- **Werewolf:** species `werewolf` (content/parts/werewolf.js, goal `werewolf`), night only, as an ambush in the St Angus pastures and meadows. The meadows entry has `evenSafe: true`, so it can ambush at night even while the meadows are safe (before any corruption); see FORMATS.md. Reuses the dog fur, paws and canine organs; its own parts are the wolf head, hunched legs and bushy tail, and dog parts count toward it once you have one of those (`SPECIES_KIN`). SPECIES_STATS: Might +20, Grace +10, Will +5, Wit -10. Savage Bite and the telegraphed Moonlit Howl each push 1 step toward werewolf; a loss pushes 2 (`lossTf`). No new player cards.
