# Body system

The one body model for **every** creature: you, swap records, foes, and every NPC. A body is a plain object made by `makeCreature(spec)` (`src/anatomy.js`). Every helper, fx, cond and prose tag reads the same fields, so whatever works on you also works on an NPC.

Engine files: `src/anatomy.js` (model, organs, frame, growth, colours, variants), `src/goals.js` (TF goals), `src/body.js` (`derive` tags, `checkCond`, capacity, measurements), `src/prose.js` (`bodyWords`, `describeBody`). Data: `content/parts/` (parts, organ types, species, forms), `content/variants/` (named bodies), `content/goals/` (TF goals). Constants: `src/constants.js` (`BUILD_RULES`, `BUILD_PRESETS`, `CHEST_RULES`, `ENDOW_FLOORS`, `ENDOW_TOPS`, `GOAL_CHANCE`, `GOAL_FAILSAFE`, `TF_STEP_MAX`).

## 1. The model

```js
c.parts   = { head, covering, arms, lowerBody, tail, wings, horns }   // VISIBLE parts only (part ids in PARTS[slot])
c.body    = { weight, tone, belly, hips, ass,                         // frame (weight / tone 0-100+, the rest 0-10ish)
              stretchV, stretchA, stretchM, gapeV, gapeVT }           // hole stretch (permanent) and pussy gape (recovers)
c.organs  = {
  cocks:      [{ type, len, girth, color? }],     // 0..n; cocks[0] is the PRIMARY ([cock], [cockadj], fit, relief)
  balls:      null | { count, size, type? },      // only with a cock (balls need a cock)
  pussy:      null | { type, depth, loose, color? },
  breastRows: [{ size, type? }],                  // row 0 always exists (size 0 = flat); size is cups 0-19
  anus:       { loose, t }                         // looseness 1-5, t = clock of the last stretch
}
c.colors  = { skin, fur, hair, eyes, cock }       // each optional; colorOf(c, what) falls back to the part / species / DEFAULT_COLORS
c.variant, c.race, c.label                        // the variant it was built from; a race word (placeholder species); a display label
c.capMods, c.bodyStats, c.traits, c.height        // per-body cap mods, stat mods, traits, base height (cm)
c.goalOnce, c.foeVariant                          // once-per-body goal steps done; a foe's variants-entry id
```

**Derived, never stored:** the build word (`buildOf(c)`: weight + tone through `BUILD_RULES`), the chest display part (`chestOf`: biggest row through `CHEST_RULES`), the rump display part (`rumpOf`: taur or biped from lowerBody), gender (`genderOf`: male / female / herm / neuter), size category (`sizeOf`: height). `partOf(c, slot)` reads a stored or derived part, so `partOf(c, "torso")` is the build part.

**Limits.** No caps and no warnings: only floors (`ENDOW_FLOORS`) and two tops that are scales (`ENDOW_TOPS`: loose 5, tone 100). `clampEndow(key, v)`.

**Organ types.** `ORGANS[kind][id]` for kind `cock`, `pussy`, `balls`, `breasts`: `{ name, noun, species, tags, desc, tf, color?, shape?, cards, passives }`. A type change keeps the numbers (no species rebase). Each species registers `cock` and `pussy` types under its own id (`FS.genitals`); extra types use `FS.organ` (in content: `canine`, `equine`, `pigpirate`, `fennec_vulpine`). The engine adds the `cock` / `pussy` / gender tags itself.

### Helpers (read)

`cocksOf(c)` `cockOf(c, i=0)` `hasCock(c)` `biggestCock(c)` `pussyOf(c)` `ballsOf(c)` `rowsOf(c)` `bustSize(c)` (biggest row) `analLoose(c)` `organDef(kind, type)` `organName(kind, type)` `primaryOrganRef(c)` / `organRefName("cock:equine")` `genderOf(c)` `sexOf(c)` (legacy m/f; a herm reads "f") `sexWords(c)` `girthOf` `ballOf` `flareOf` `buildOf` `buildName` `chestOf` `partOf` `bellyOf` `colorOf` `growValue(c, what, which)` `measurements(c)` `derive(c)` (tags, species counts, height) `hasTag(c, tag)`.

### Helpers (change)

`organFx(c, f)` (all organ ops), `addCock` `removeCock` `setCockType` `addPussy` `removePussy` `setPussyType` `addBalls` `removeBalls` `addBreastRow` `removeBreastRow` `setBreastType`, `growBody(c, what, n, quiet, which)`, `setColor(c, what, value)`, `setPart(c, slot, id)` / `transformPart` (slot `torso` applies a build preset), `runGoal(c, id, opts)`. All return true when the body changed, log only for you, and respect locks (a hex pins all genitals; a curse with `locks: ["genitals"]` and optional `lockSp` pins organs of that species).

`which` (cocks / rows): `"first"` (default) `"all"` `"smallest"` `"largest"` `"random"` `"last"` or an index. A type change with no `which` changes the first cock not already of that type.

## 2. Effects (fx)

| fx | shape | notes |
|---|---|---|
| organ | `{ k: "organ", op: "add" \| "remove" \| "type", what: "cock" \| "pussy" \| "balls" \| "breasts", type, which, len, girth, depth, loose, size, count }` | add a cock also adds balls if it is the first (`balls: false` to skip, `ballsSize`). Removing the last cock removes the balls. |
| grow | `{ k: "grow", what, n, which, max, min }` | what: `cock` (len) `girth` `balls` `bust` `ass` `hips` `belly` `weight` `tone` `pussy` (depth) `loose` `height`. `n` is steps; `max` / `min` only in lasting-effect `daily` fx (read `growValue`). |
| color | `{ k: "color", what: "skin" \| "fur" \| "hair" \| "eyes" \| "cock", value \| pick: [..] }` | |
| tf | `{ k: "tf", form: "<form / variant / goal>", n }` | pick mode: n changes toward it. `{ k: "tf", goal: "<id>" }` runs item mode (CoC-style). |
| pressure | `{ k: "pressure", form: "<form / variant / goal>", n }` | builds pressure; at `TF_PRESSURE_THRESHOLD` one pick-mode change. |
| tfPart | `{ k: "tfPart", slot, id }` | one visible part (slot `torso` = a build). |
| setGenitals | `{ k: "setGenitals", set, sex? }` | every cock / the pussy to type `set`; a forced `sex` removes the other organ. |
| hexGenitals | `{ k: "hexGenitals", id, cock: { type, len, girth }, balls: { size }, pussy: null \| {..}, curse, orient }` | pinned until `dispelHex`; your own organs are kept on `c.hex.prev`. |
| cowgirl | `{ k: "cowgirl", n }` | legacy alias of `{ k: "tf", form: "cowgirl", n }`. |

Cards take the same `organ`, `color`, `grow` (with `which`) and `tf` (`goal` too); enemy `lossTf` takes `{ form | goal, n }`.

## 3. Conditions

Choice `cond` keys (`checkCond`, `src/body.js`); the same work in goal step `if`.

- `part: [slot, id]` / `notPart: [slot, id]` (any slot, derived ones too: `["torso", "fat"]`)
- `gender: "herm"` or a list; `hasCock` `hasPussy` `hasBalls` (true / false)
- `cockType: "equine"` (any cock of it) / `notCockType`; `pussyType` / `notPussyType`
- `build: "chubby"` or a list; `variant: "<variant id>"`
- `measure: { <what>: { gte, gt, lte, lt } }`: any `growValue` (`cock`, `girth`, `balls`, `bust`, `rows`, `cocks`, `pussy`, `loose`, `anal`, `ass`, `hips`, `belly`, `weight`, `tone`, `height`)
- `color: [what, value]` / `notColor`
- `tag` / `notTag` / `tagAny` (any tag below); `spGte: [species, n]` (parts of that species)
- `npcTag: [npc id | null, tag(s)]`: the NPC's body has the tag(s) (null = the scene's NPC)

## 4. Tags

`derive(c).tags`, used by `[if tag]`, `tag` conds, NPC likes / prejudice, curses and gear `fit`:

- gender and organs: `male` (cock, no pussy) `female` (pussy, no cock) `herm` `neuter` `cock` `pussy` `balls` `multicock` / `multi` (2+ cocks) `multirow` (2+ breast rows) `breasts` / `flat`
- sizes: `bigcock` / `tinycock` (the biggest cock) `bigbust` (biggest row) `bigass` `tiny` `small` `large` ...; `slow` (a taur with weight 50+ or very tall)
- every tag on a visible part, on the derived torso / chest / rump parts (e.g. `fat` `obese` `soft`), and on each organ type (e.g. a species id)
- species ids, `passing` `mixed` `monstrous` `supernatural` `corrupt`, traits, worn gear and lasting-effect tags
- `hasTag(c, "cock:equine")` / `"pussy:human"`: an organ of that type

## 5. Prose tags

`bodyWords(c)` builds one word map; the player reads it as `[word]`, the scene's NPC as `[npc<word>]` (same words, their body). Never numbers.

`[cock]` (primary type name) `[cocks]` ("two equine cocks" / the one name) `[cockcount]` `[cockadj]` `[girthadj]` `[flare]` `[ballsadj]` `[ballobj]` `[pussy]` `[sex]` (primary genital noun) `[cup]` (row 0) `[bustadj]` (biggest row) `[rowcount]` `[assadj]` `[hipsadj]` `[bellyadj]` `[build]` `[depthadj]` / `[vdepth]` `[vloose]` `[aloose]` `[mouthadj]` `[size]` `[gender]` `[skincolor]` `[furcolor]` `[haircolor]` `[eyecolor]` `[cockcolor]`. Old aliases still print words: `[cocklen]` `[cockgirth]` `[balls]`.

NPC versions: `[npccock]` `[npccockadj]` `[npccup]` `[npcbuild]` `[npcgender]` ... Conditions: `[if npctag:cock]`, `[if npctag:<npc id>:herm]`. Multi-organ: `[if multicock]...[/if]`, `[if multirow]...[/if]`.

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
- **Modes**: item (`{ k: "tf", goal }`, items, CoC-style: steps in order, each rolls its chance, up to the limit) and pick (`{ k: "tf", form, n }`, pressure, cards: exactly n changes, each among the first `pickFrom` open steps, default 3). Both are capped at `TF_STEP_MAX`.
- `runGoal(c, id, { mode, n, bonus, quiet })` returns the changed step ids; `goalComplete(c, id)`.

## 9. NPCs

Every NPC and foe body is a full creature in this model (`npcBody(id)` caches `makeCreature(def.body)`; foes use `makeFoeBody`). There are no NPC-only body fields: no top-level `sex`, `size`, `nums`, `height`, `build` or `species` on an NPC; it all lives in `body` (usually `{ variant: "<id>" }`). Fit (`fit` / `prefer`) reads the primary cock; `npcMods` reads the same holes as yours; `[npc*]` words and `npcTag` read their body like yours.

## 10. Recipes

**A species.** `content/parts/<species>.js`: `FS.part` for each visible slot, `FS.genitals("<sp>", { m: [...], f: [...] })` (the cock and pussy types), `FS.species("<sp>", { label, endow: { cockLen, vagDepth, vagLoose }, shape: { girth, ball, flare, flareName }, tfPriority, form: { name, species, height, build, parts, bustF? }, relieve })`. The form is the species' TF goal and variant base.

**A variant.** Add `FS.variant("<id>", { base: "<form or variant>", ...overrides })` to `content/variants/npcs.js` or `foes.js` (or a new file there). Point an NPC at it with `body: { variant: "<id>" }`, or an enemy variants entry with `variant: "<id>"`.

**An extra organ type.** `FS.organ("cock", "<id>", { name, noun, species, tags, desc, tf, color?, shape?, cards })` next to its species.

**A TF source.** A scene / card fx `{ k: "tf", form: "<form, variant or goal>", n: 1 }`, `{ k: "pressure", form, n }`, an item `use: [{ k: "tf", goal: "<id>" }]`, an enemy `lossTf: { goal | form, n }`, or a direct `{ k: "organ", ... }` / `{ k: "grow", ... }`. For a custom path, write `FS.goal` with steps.

**Save shape changes.** Bump `SAVE_VERSION` and add a step to `MIGRATIONS` (`src/state.js`); v38 converted every old body with `upgradeLegacyBody`. `fixOrgans` (validate) repairs any body on load.

## 11. Lint

`scripts/lint_content.js` checks organ types, variants (base chain), goals (step kinds, part / build / organ ids, grow whats, hook conds), body specs on NPCs, enemies and variants (keys, ids, the old `torso` / `nums` / `genitals` shape), organ / colour / tf fx and the cond keys above.
