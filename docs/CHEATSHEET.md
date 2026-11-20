# Adding content by hand

A short guide for adding scenes, events, NPCs, cards, parts, traits and items without an assistant. Fuller templates live in [content/README.md](../content/README.md). Every field is in [FORMATS.md](FORMATS.md). Prose style: [STYLE.md](STYLE.md).

## Build

You need [Node.js](https://nodejs.org/) installed (`node -v` should print a version). In the project folder, run:

```
node scripts/build.js
```

(`./build.sh` does the same thing.) That checks your files, then writes `formshift_prototype.html`. Open that file in a browser. If the check fails, it names the file, the kind and the id; fix that and run the build again.

To try a new scene or event quickly, open the built file, turn on Settings > Developer mode, then Debug > Open dev launcher.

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

### Card — `content/cards/<group>.js`

Cards are grouped in a few files (for example `base.js`). Add yours to a fitting file, or start a new one in that folder. From `content/cards/base.js`:

```js
FS.card("Strike", { fx: [{ k: "dmg", n: 9 }], text: "Deal 9 damage." });
FS.card("Swipe", { replaces: "Strike", fx: [{ k: "dmg", n: 10 }], text: "Deal 10 damage." });
```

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
  form: { name: "Human", species: "human", height: 176, torso: "lean",
    parts: { head: "human", covering: "human", arms: "human", lowerBody: "human", tail: "none", wings: "none" },
    desc: "Baseline human. The default body." } });
```

The lint checks that every part named in the form exists.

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

`use` is the Pack button outside combat. `card` puts one copy in your deck while you carry it. A plain item needs only `name` and `text`.

## Text tags, conds and effects (the usual ones)

**In prose.** `[he]` `[him]` `[his]` `[hers]` `[himself]` (write `[He]` to capitalise). `[name]` is the name people call you; `[truename]` is always yours. `[height]` `[race]`. `[if cock]` `[if pussy]` `[if tailed]` `[if female]` and other body tags, closed with `[/if]`; `[else]` is allowed. `[npcname]` `[npche]` `[npchim]` `[npchis]`. `[pick]one[|]or the other[/pick]`. Time: `[if night]`, `[if day]`.

**On a choice, `cond`.** `coinGte`, `lustGte` / `lustLt`, `mentalGte`, `corrGte`, `libidoGte`, `statGte`. `tag` / `notTag` / `tagAny`, `part`, `item` / `notItem`, `wearing` / `notWearing`, `hasCurse`, `curse`, `hasKink`, `kink`, `flag` / `notFlag`, `status`. Combine with `anyOf` or `allOf`. A skill check: `check: { stat: "charm", dc: 8 }` with `pass` and `fail` blocks.

**Effects, `fx`.** `{ k: "coin", n: -2 }`, and the same shape for `lust`, `mental`, `hp`, `corr`, `libido`, `time`. `{ k: "stat", s: "charm", n: 1 }`. `{ k: "item", id: "grog_bottle" }` (use `n: -1` to spend one). `{ k: "flag", f: "..." }`. `{ k: "unlockNpc", id: "perryn_local" }`. `{ k: "tf", form: "human" }`, `{ k: "tfPart", slot: "head", id: "human" }`. `{ k: "trait", id: "stank" }`. `{ k: "status", id: "drunk" }`.

The rest of the tags, conds and effects are in [FORMATS.md](FORMATS.md).

## Asking an assistant cheaply

You do not need to send the whole project. One feature per ask is enough, and cheaper.

- Name the exact files to open, for example `content/events/perryn/meet_ned.js` and `content/npcs/perryn_local.js`.
- Paste one short example of the thing you want more of, or point at that file.
- Say what should happen in plain language, and where the player finds it (island, area, time of day).
- For new prose, a cheaper writing assistant is enough. Save a stronger coding assistant for new mechanics.

After any change, run `node scripts/build.js` and open the HTML file to check it.
