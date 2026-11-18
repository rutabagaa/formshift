# Data formats: DRAFT for Writer (nothing here is built yet)

Three proposals: NPC files, sub-areas and dialogue. They use the same style as today's content: one file per thing, `FS.<kind>("id", { ... })`, prose in backticks with the usual tags (`[if ...]`, `[pick]`, `[x]`, `[thief]` ...), and conds written like choice conds today. Please mark up what you want changed. Once agreed, the engine and the lint get built to match.

Open questions are marked **Q:**.

## (a) NPC file: `content/npcs/<id>.js`

This builds on today's `FS.npc` (name, fit, prefer, prejudice). New, optional fields:

| Field | What you write | Meaning |
|---|---|---|
| `pro` | `"he"` | default pronouns. `[npche]`, `[npchim]`, `[npchis]` would read them in the NPC's scenes |
| `affection` | `{ start: 0, max: 100 }` | a number the game tracks per save. Fx `{ k: "affection", n: 5 }` changes it (the scene's NPC, or `npc: "id"`) |
| `stages` | `[{ id: "stranger" }, { id: "friendly", at: 20 }, { id: "lover", at: 60, cond: { flag: "otter_kissed" } }]` | named relationship steps. The highest stage whose `at` and `cond` are both met wins. Cond `{ stage: "friendly" }` and prose `[if stage:friendly]` check it (that stage or above) |
| `flags` | `["kissed", "owes_you"]` | per-NPC flags you set with fx `{ k: "npcFlag", f: "kissed" }`. Cond `{ npcFlag: "kissed" }` and prose `[if npcflag:kissed]` read them |
| `likes` / `dislikes` | `{ furred: 3, corrupt: -5 }` | body tags that nudge affection gains (+3 or -5 on every gain) and can be read in prose with `[if likes]` / `[if dislikes]` |
| `fit`, `prefer`, `prejudice` | as today | unchanged |
| `schedule` | `[{ at: "perryn:docks", tod: ["morning", "afternoon"] }, { at: "perryn:underdock", tod: ["night"] }]` | where they are. An event with `npc: "id"` only fires where and when the schedule puts them. Later this drives the schedule cards |

Thieves (body-swap NPCs) already have a record with `rel: { affection, stage, flags }`. The same fields would apply to them, so one system covers both.

Example (what you type):

```js
FS.npc("otter_deckhand", { name: "Otter Deckhand", pro: "he",
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "drinking_buddy", at: 15 }, { id: "regular", at: 40, cond: { npcFlag: "loft" } }],
    likes: { furred: 2, otter: 3 }, dislikes: { corrupt: -2 },
    fit: { min: 6, max: 45 }, prejudice: { monstrous: "wary" },
    schedule: [{ at: "perryn:southern_docks", tod: ["morning", "afternoon"] }, { at: "perryn:market_street", tod: ["evening"] }] });
```

**Q:** should affection be one number, or two (affection and lust/attraction)? **Q:** should stages be able to go down again?

## (b) Sub-areas: `content/areas/<island>.js`

An island is split into named sub-areas. They would replace today's `areas` block inside `content/islands/<id>.js` (that file keeps the island's name, description and services).

| Field | Meaning |
|---|---|
| `name`, `desc` | as today's areas (`desc` is prose; `[if night]` etc. work) |
| `danger` | `"safe"` / `"rough"` / `"dangerous"`. Shown on the map and the walk buttons. It sets the default ambush chance (0 / 0.25 / 0.45) unless `encounters.chance` says otherwise |
| `encounters` | `{ chance, list: [{ enemy, w, cond, escape }] }`: today's ambush list, unchanged |
| `links` | `{ market_street: 1, underdock: 1 }`: where you can walk from here and how many hours it takes. Links are two-way unless you write `oneway: true` |
| `events` | optional list of event ids that are local to this sub-area (events can still say `area:` themselves) |
| `dock: true` | the sub-area your ship ties up at (exactly one per island) |
| `lock` | `{ cond, why }`: like island locks, for places you have to discover |

Example (what you type), Port Perryn:

```js
FS.areas("perryn", {
  southern_docks: { name: "Southern Docks", dock: true, danger: "safe",
    desc: `[placeholder: jetties, boats painted like sweets, crews ashore at night]`,
    links: { market_street: 1, fishery: 1 } },
  market_street: { name: "Market Street", danger: "safe",
    desc: `[placeholder: stalls on rafts, the tonic seller, the healer's awning]`,
    links: { underdock: 1 } },
  underdock: { name: "Underdock", danger: "dangerous",
    desc: `[placeholder: narrow slick walkways under the bridges; the gloryhole is here]`,
    encounters: { chance: 0.4, list: [{ enemy: "goblin_m", w: 2 }, { enemy: "imp", w: 2, cond: { tod: ["evening", "night"] } }] },
    events: ["p_gloryhole"] },
  fishery: { name: "Fishery", danger: "rough",
    desc: `[placeholder: gutting tables, gulls, the smell]`,
    lock: { cond: { flag: "found_fishery" }, why: "You have not found the way there yet." } }
});
```

**Q:** do sub-areas need their own services (bunk, healer), or do services stay per island? **Q:** are walking hours per link fine, or a fixed 1h everywhere?

## (c) Dialogue: `content/dialogue/<id>.js`

Disco Elysium style. A conversation is a set of **nodes**. Each node is an NPC line (prose) and a list of player **choices**. A choice can be hidden or greyed by a cond, can carry an inline **stat check** whose odds are shown on the button, and goes to the `next` node (or ends the talk with `next: "end"`). Fx work on choices as they do in scenes.

| Node field | Meaning |
|---|---|
| `say` | the NPC's line: prose, all tags work |
| `alt` | hand-written replacement lines, first match wins: `[{ cond: { curse: "Hair Trigger" }, say: ... }, { cond: { tag: "taur" }, say: ... }]` |
| `choices` | list of choices (below) |
| `fx` | runs when the node is shown |

| Choice field | Meaning |
|---|---|
| `text` | what the player says, shown on the button |
| `cond` / `show` / `why` | as scene choices: greyed with `why`, or hidden |
| `check` | `{ stat: "charm", dc: 8 }`: the button shows "Charm 8: 60%". Then `pass: "node"` and `fail: "node"` |
| `next` | the node it leads to, `"end"`, or a branch list as today |
| `alt` | hand-written alternatives for the player's own line, keyed by cond, as for `say` |

**Speech filter.** Separately from hand-written `alt` lines, a form or curse can register a filter that rewrites the player's lines automatically, e.g. a bimbo or feral curse dropping words or adding a verbal tic: `FS.speechFilter("hair_trigger", { cond: { curse: "Hair Trigger" }, rule: "stammer" })`. Writers do nothing per line. A hand-written `alt` always wins over the filter. **Q:** which filters do you want first, and should the player see the original line too (struck through, Disco style)?

Example (what you type):

```js
FS.dialogue("otter_deckhand_bar", { npc: "otter_deckhand", start: "hello", nodes: {
  hello: { say: `[placeholder: the otter slides a grog over and asks where you sailed in from]`,
    alt: [{ cond: { flag: "pig_hexed" }, say: `[placeholder: he sniffs, recognises the pig pirate's smell, and laughs before he says anything]` }],
    choices: [
      { text: "[placeholder: tell him the truth]", next: "truth" },
      { text: "[placeholder: spin a story]", check: { stat: "charm", dc: 8 }, pass: "story_ok", fail: "story_bad" },
      { text: "[placeholder: ask about the loft]", cond: { stage: "drinking_buddy" }, why: "He does not know you well enough.", next: "loft" },
      { text: "[placeholder: leave]", next: "end" } ] },
  truth: { say: `[placeholder: he nods along]`, fx: [{ k: "affection", n: 3 }], choices: [{ text: "[placeholder: drink up]", next: "end" }] },
  story_ok: { say: `[placeholder: he buys it, and the next round]`, choices: [{ text: "[placeholder: drink up]", next: "end" }] },
  story_bad: { say: `[placeholder: he grins; he does not buy a word of it]`, choices: [{ text: "[placeholder: drink up]", next: "end" }] },
  loft: { say: `[placeholder: he nods at the ladder]`, choices: [{ text: "[placeholder: follow him]", next: "end", fx: [{ k: "npcFlag", f: "loft" }] }] }
} });
```

An event or service starts a talk with fx `{ k: "talk", id: "otter_deckhand_bar" }`. The talk shows in the centre panel, and the node's line and the choices replace the scene card row.

**Q:** one file per conversation (as above), or one file per NPC holding all of their conversations? **Q:** should a failed check be retryable later (Disco's white checks) or final (red checks)? Both could exist: `check: { ..., retry: true }`.
