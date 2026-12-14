# Writer map

The one page for writing Formshift content. The repo [README](../README.md) is the doc index. **Start here for how-to: [CHEATSHEET.md](CHEATSHEET.md)** (how to add a scene, event, NPC, card, part; templates; tags, conds, fx). This map is where things live, what is still open, and what is Dev's.

Folded from the old body brief: balls are always mentioned, wrapped `[if balls]...[/if]`; presentation is a score (`[presentation]`, `[presentationadj]`, `[if masc]` / `[if femme]` / `[if andro]`); herms are not female; a forced single sex removes the other organ; never put a number in prose; do not edit engine tables (`FEM_*`, swell rates) — ask Brandy. `FS.genitals` cock/pussy entries may take an optional `tf` string (5th array slot or `{ tf }`; omit it and the generic default is used, run through `prose()`); use `[a:phrase]` (or `[A:phrase]`) for "a"/"an" (`[a:ice bear cock]` → "an ice bear cock").

## Reference docs (one line each)

- **[CHEATSHEET.md](CHEATSHEET.md)** — the entry point: where files live, build, how to ask.
- **[BODY_SYSTEM.md](BODY_SYSTEM.md)** — the body model, organs, tags, the no-hardcoding rule and paste-ready briefing (section 5), goals, femininity, swell, part flags and voices (section 15), body plans (section 17).
- **[COMBAT.md](COMBAT.md)** — decks, pools, fight-only grants; stuck cards, lean, next-hand overwrite (built, placeholder cards).
- **[FORMATS.md](FORMATS.md)** — the paste-ready brief for outside models (top block), templates for every content type, valid conds / fx / tags / ids, and field-by-field formats.
- **[WORLD.md](WORLD.md)** — island / zone skeleton, range tiers, what the player can influence. Await Brandy before writing zone prose.
- **[STYLE.md](STYLE.md)** — prose rules; banned list is `docs/banned_phrases.txt`.
- **[DESIGN.md](DESIGN.md)** — design north star (tone, TF, collection log, later Dedications).
- **[LORE.md](LORE.md)** — lore skeleton. Hover glossary: `{{Name}}` / `{{Name|shown words}}`, entries in `content/lore/lore.js` (use sparingly).
- **[COMBAT_AUDIT.md](COMBAT_AUDIT.md)** — enemy table (loss TF, kinks); mark changes here when you change an enemy.
- **[archive/ROADMAP.md](archive/ROADMAP.md)** / **[archive/RESEARCH.md](archive/RESEARCH.md)** — archived schedule and research notes; not needed for daily writing.

## Content, by purpose

| What | Path |
|---|---|
| Species parts, organs, form, **relieve** lines | `content/parts/<species>.js` (`FS.part`, `FS.genitals`, `FS.species`) |
| Part flags (which flags a part has) | `content/parts/_flags.js` (`FS.partFlags`), or `flags: [...]` on the part |
| Flag word pools (one file, Writer fills once) | `content/parts/_flag_words.js` (`FS.flag`) |
| Species voices (`speech` / `climax`; `[sound]`) | `content/parts/_voices.js` (`FS.voice`) |
| Body traits (manes, stank, slob…) | `content/parts/traits.js` |
| Build / torso descs | `content/parts/body.js` |
| Named bodies | `content/variants/` |
| TF goals (cowgirl, horse, lion…) | `content/goals/` |
| Creation (sex, shape, origins, prompts) | `content/creation/presets.js` |
| Islands (meta, arrive, lock, range) | `content/islands/<id>.js` |
| Zones (the live map, links, danger, desc) | `content/zones/<island>.js` (`FS.zone`) |
| Perryn leftover areas (still live: flavour / services for docks, market, fishery, underdock; `port_town` absorbs the first three) | `content/areas/perryn.js` |
| NPCs | `content/npcs/<id>.js` |
| Dialogue | `content/dialogue/<npc>.js` |
| Events | `content/events/<island>/<id>.js` (common / sentence too) |
| Sea events | `content/sea_events/<id>.js` |
| Cards | `content/cards/*.js` |
| Fight-only grants | `content/cards/grants.js` (`FS.grant`) |
| Lore glossary | `content/lore/lore.js` (`FS.lore`, mark with `{{Name}}`) |
| UI / body-change / look strings (`US`) | `src/strings.js` (including default swell stages, `US.swellStages`) |
| Shared relieve extras, after-lines, where you go | `RELIEVE` in `src/constants.js`; per-species lines stay on `FS.species` |

Default swell stage lines are shared (`US.swellStages`). Tanuki only carries the trait's numbers (`content/parts/tanuki.js`); do not put stage prose back on the cock type unless that type needs its own.

## Tools

```
node scripts/build.js          # lint_content, then writes formshift_prototype.html
node scripts/lint_content.js   # fields, ids, conds (also run by the build)
node scripts/lint_body.js      # hardcoded body words in scene / event prose (does not fail the build)
node scripts/lint_relieve.js   # hardcoded part words in relief text (does not fail the build)
./build.sh                     # same as the build
scripts/ai.sh "<instruction>" file1 file2...   # cheap bulk drafting (OpenRouter; only the named files are editable)
```

Open `formshift_prototype.html` in a browser to play. If lint_content fails, it names the file, the kind and the id.

## New species scaffolds (placeholder prose)

Writer fills, in each new `content/parts/<id>.js`: every part `desc`/`tf`, organ `desc`/`tf`, the form `desc`, and the relieve/climax lines (keep body parts as tags). Voices in `content/parts/_voices.js` (the `[placeholder]` climax/speech words). Flag pools are existing flags; only add words to `_flag_words.js` if a line needs them.

| Species id | Form ids | Files |
|---|---|---|
| `kobold` | `kobold` | `content/parts/kobold.js`, `content/goals/kobold.js` |
| `ram` | `ram`, `sheep` | `content/parts/ram.js`, `content/goals/ram.js` (sheep goal pushes female, like cowgirl) |
| `fox` | `fox`, `kitsune` | `content/parts/fox.js`, `content/goals/fox.js` (kitsune reuses fox parts + `kitsune_tails`) |
| `ice_bear` | `ice_bear` | `content/parts/ice_bear.js`, `content/goals/ice_bear.js` |
| `cat` | `cat`; variants `panther`, `leopard`, `cougar` | `content/parts/cat.js`, `content/goals/cat.js`, `content/variants/felines.js` (lion is unchanged) |
| `skunk` | `skunk` | `content/parts/skunk.js`, `content/goals/skunk.js` |
| `panda` | `panda` | `content/parts/panda.js`, `content/goals/panda.js` (parts tagged `tsuzumi`; the form turns on the panda speech filter) |

Rats and the generic feline default to three breast rows (`form.organs.breastRows` and `form.gender.breastRows: 3`).

## Body plans and panda speech

Lower-body plans: `biped`, `taur`, `naga`, `feral` (`BODY_PLANS` in `src/constants.js`; docs/BODY_SYSTEM.md section 17). A part sets `plan`; content enters or leaves with `{ k: "plan", to: "feral" }` or `{ k: "plan", to: "biped" }` (optional `hours`; nothing depends on a timer). Conds: `{ plan: "naga" }`, `{ planFlag: "noHands" }`, `{ flag: "noHands" }` (reserved names), `{ understands: "panda" }`. Prose: `[if plan:naga]`, `[if naga]`, `[if noHands]`, `[if grip]`, `[if quadruped]`, `[if slither]`. NPC field `understands: ["panda"]`.

| Id | What | Writer fills |
|---|---|---|
| part `lowerBody.horse_taur`, form `horse_taur` | Horse-taur (big, bulky, equine, sex at the rear) | `desc` / `tf`, form `desc` |
| species `naga`, parts `naga` / `naga_tip`, form `naga` | Snake lower body, no feet (`[feet]` → coils) | part and organ `desc` / `tf`, form `desc`, relieve, voice `naga` |
| organ `cock.hemipenes`, `pussy.slit` | Optional hemipenes type; genital slit | organ `desc` / `tf` |
| form `feral_monkey` (species `monkey`) | Feral monkey; keeps `grip`, can climb | monkey + feral part/form/relieve/voice (placeholder) |
| form `feral_cow` (species `bull`) | Quadruped, noHands, udder-accurate | `cow_feral` parts, `breasts.udder` `desc` / `tf`, form `desc` |
| form `feral_skunk` | Quadruped, noHands | `skunk_feral` parts and form `desc` |
| display `ass.naga`, `ass.feral` | Rump lines for those plans | `desc` |
| cards `Pounce`, `Maul`, `Buck` | Feral fight grants (placeholder) | card `text` |
| speech rule `panda` | Quoted player speech becomes short unreadable syllables | leave the generator; write NPC reactions with `{ understands: "panda" }` / `[if !understands]` once those checks are in a line's cond |

`[feet]` on a naga must stay as the tag (it prints "coils"). Do not write "feet" or "hooves" into naga or feral-cow lines; use `[feet]` / `[foot]`. Feral-cow and feral-skunk relieve should not assume free hands.

## NPC swaps, night counters, pregnancy (engine hooks; Writer wires the drafts)

| Syntax | What |
|---|---|
| `{ k: "swap", npc, scenario: "en_gift" \| "merrin_trick" \| "kind_wreck", named: true }` | Swap into that NPC's body; names do not swap. Use `[truename]` for your own name, `[name]` is the NPC's, `[thief]` your old name, `[thiefreal]` the NPC's |
| `{ k: "swapBack", scenario, text? }` | Swap back, optional prose line |
| `{ k: "nights", id, add }`, `{ k: "nightsRoll", id, min, max }`; conds `{ nights: { id, gte } }`, `{ nightsDone: id }` | Night counter (hidden roll for En 3 to 5) |
| `FS.sceneChoice("svc_uncurse", { text, cond: { coinGte: 120, thief: "en_gift" }, why, fx, next: "svc_en_cleanse" })` | En's cleanse option (add it when `svc_en_cleanse` exists; the healer already shows the curse menu while it is available) |
| `{ k: "pregnant", kind: "live" \| "eggs" \| "none", by }`; conds `{ pregnant: true }`, `{ eggs: true }`; prose `[if pregnant]`, `[if eggs]`, `[belly]` | Pregnancy on the body you wear (do it after the swap for Rhess) |
| PLACEHOLDER events `preg_birth`, `preg_lay` (`content/scenes/pregnancy.js`) | Writer fills; flags `preg_kind`, `preg_by` |
| `PREGNANCY` stage `belly` / `look` / `log` strings (`src/constants.js`) | Placeholder prose per stage |

## Bounties and open ocean (engine done; Writer fills text)

| Syntax | What |
|---|---|
| `FS.bounty("id", { target, reward, issuer: "crown", side?, title?, poster, accept?, here?, leads: [..], confront: "fight" \| "talk", outcomes? })` in `content/bounties/` | A contract on the board (`svc_bounty_board`). Writer fills `poster`, `accept`, each lead's `hint` / `found`, `here`, outcome `text` |
| `FS.bountyPool(id, { targets, rewards: { min, max }, issuers, leadZones, poster, hint, found, accept, title, open, refresh })` | A random pool the board rolls from (`crown_notices` is the placeholder). Writer fills `poster` / `hint` / `found` / `accept` / `here` / `title` and any `names` lists. Tokens `{name}` `{title}` `{reward}` `{issuer}` `{place}` are filled at roll and frozen |
| lead: `"perryn"`, `"perryn:underdock"`, `{ at, cond, hint, found }` | Last lead = the target's place. `hint` points to it; `found` logs when reached |
| scenes `bounty_offer`, `bounty_win`, `bounty_talk`; per bounty `bounty_win_<id>`, `bounty_talk_<id>` (content/scenes/bounty.js) | Placeholder text. Use `[btitle] [btarget] [breward] [bissuer] [bposter] [blead]`; end choices with `{ k: "bountyComplete", outcome: "turnin" \| "bribe" \| "release" }` |
| fx `bountyAccept`, `bountyComplete`, `bountyAbandon`, `bountyCur`, `bountyFight`; conds `{ bounty: { id, state } }`, `{ bountyOutcome }` | State: open / active / done / turnin / bribe / release |
| strings `US.bounty*`, `US.sea*` (src/strings.js) | Board lines, accept / abandon / outcome defaults |
| `{ waters: "inner" \| "outer" \| "distant" }` on an `at: "sea"` event (also `area: "<zone>"`) | Deals in that tier's sea zone and on voyages of that tier |
| zones `inner_waters`, `outer_reaches`, `distant_tides` (content/zones/sea.js), island `sea` | Writer fills `desc`, `brief`, flavour, the lock `why` lines, `arrive` |
| `WATERS` (src/constants.js) | The one tier / zone / island mapping |

## Writer work queue (open and deferred), ranked

1. **Relieve lint (120 hits).** `node scripts/lint_relieve.js` — rewrite species relieve / climax lines (and the shared extras in `src/constants.js`) so body parts are only tags / `[if]`. Flavour comes from the dominant species; use `[sound]`, `[hand]`, `[foot]`. Highest counts: human, demon, rat, then the rest of `content/parts/*.js`.
2. **Flag word pools.** Placeholder adjectives and nouns in `content/parts/_flag_words.js`. Fill this file once; every flagged part draws from it. No new flag without a line that needs it.
3. **Voice climax lists.** Placeholder climax noises in `content/parts/_voices.js` (and add species that still fall back to `_`).
4. **`feet` on remaining lowerBody parts.** Set today: horse (`hooves`), lion / dog / fennec (`paws`). Still missing: gnoll, tanuki, otter, rat, bull, stag, human, goblin, pig/pigpirate, seal, walrus, eel, corvid, demon, imp_goat, imp_clawed. The engine already falls back from flags (`pawed` / `hoofed` / `taloned`), so this is for parts that need a specific noun.
5. **Creation preset copy.** `content/creation/presets.js` (22 placeholder hits).
6. **Zone descriptions — await Brandy.** Skeleton only (`docs/WORLD.md`). Write in `content/zones/` and `content/islands/`; for Perryn docks / market / fishery flavour, the live text is still `content/areas/perryn.js`.
7. **Wait-flavour leftovers.** Perryn docks and fishery rain / evening lines are filled. Other islands' `flavour` arrays and new zone descs are still placeholders (see counts below).
8. **Name intros.** Batch 2 put `learnName` on the line that says Pell, Ned and Nuki. Finish any NPC whose first scene still leaks the personal name, or still reveals it only as a fallback.
9. **Dangerous-area services.** Ideas only so far; wait for Brandy, then add Here entries on the zone.
10. **Krayne / heron.** Still a human-shaped placeholder (`race: "heron"`). Needs a heron form (Dev) and then prose (Writer).
11. **From the body brief, still open:** part `desc` / `tf` and form descs for horse, lion, tanuki, dog (high placeholder counts); six build descs in `content/parts/body.js`; fennec vulpine pussy desc; cowgirl `cowpro` line (`content/goals/cowgirl.js`); pig-pirate grunt variant desc (`content/enemies/pig_pirate.js`); remaining `(placeholder)` strings in `src/strings.js` (hole stretch, gear, curses, naked, etc.). Mane `desc` / `tf` / `untf` and the `describeBody` / organ-change strings are done.
12. **New systems (placeholders):** bounty hunter (`content/enemies/bounty_hunter.js` meet / desc / win / lose, event `bounty_hunter`, scene `bounty_hunter_paid`); Seal Witch (`content/enemies/seal_witch.js` + event `p_seal_witch`); crab parts (`content/parts/crab.js`); stuck / overwrite cards and tags (`content/cards/combat_extra.js`, `content/tags/combat_extra.js`); selling (`content/scenes/selling.js` `svc_sell` / `svc_pawn`, item `party_jewellery`); Beppo / the cursed idol (`content/npcs/beppo.js`, `content/events/jungle/j_monkey_idol.js`).
13. **Everything else marked placeholder.** 725 hits across 187 content/src files (run `rg -c -i placeholder content src` to refresh). By folder: parts 187, cards 72, src 62, enemies 58, islands 46, zones 44, events (stangus 32, scalefall 31, tsuzumi 29), sea events 24, creation 22, curses 21, scenes 20, plus dialogue, games, NPCs, items, sentence events, lore. Files with the most: `content/cards/species.js` (29), `src/strings.js` (28), `content/parts/{dog,horse}.js` (24), `content/creation/presets.js` (22), `content/parts/{lion,tanuki,walrus,demon,eel,pig,seal}.js`, `src/constants.js` (16), `content/cards/{form_tf,sea_tf}.js`. Many events have a single `[placeholder: ...]` body. Docs mentioning the word are not a writing queue.

## Engine-deferred (Dev-owned, not Writer)

- Open ocean: navigation, weather effects, boat damage, interrupts while sailing.
- Pregnancy extras: offspring, fertility / virility stats, birth counts, belly size from a stage, NPC pregnancy reactions.
- Lean line on the deck sheet (optional). Relieve extras dedupe (shared `RELIEVE.extras` can repeat a beat already in a species line; leave as-is for now).
- SSTDs / `beach_sickness` (currently a flag plus lust and mental; look at TiTS SSTDs: status with duration, symptoms, a cure).
- Rat-mugger foe numbers (the crab has its feral body and placeholder numbers now).
- Selki's trade system (`seal_man_trade` is flavour plus a placeholder).
- Beach encounters / ambushes (the zone is still `danger: "safe"`; crab and mugger are event cards). Sea-plane, trek, and core-upgrade sources; Nuki courier; repointing old area ids onto the zone map; femininity weight tuning; swell *effects* (mobility / lust by size, a pressure UI — stage text is already shared); Look-screen femininity row; Port Keene on `CROWN_PORTS` (still `["perryn"]`); species cards / passives / `SPECIES_STATS` for horse, lion, dog, tanuki; Krayne's heron form.
- Pell: talkable, and sometimes she is the Goblin Pirate F you run into (not every goblin pirate is her). Reject her or beat her up 4+ times and she stops being an NPC you can interact with.
- NPCs who don't understand you when your speech is altered (beyond the panda filter).
- High lust overriding your dialogue options.
- Overland long-distance travel and a full map.
- "Known effects" panel in Look at Yourself.
- Construction, automation, hirelings, and player industry (crew / `recruit` is groundwork only).
- Ship upgrades.
- Branching relationships.
- Dedications (Flexible Survival style; a flexible tanuki form comes from one).
- Look / Smell sense options.
- Bad ends and the rescue: write a bad end as `FS.badEnd(id, { title, text, rescue: "<lead-in scene id>", more: "<continuation scene id>" })` (rescue and more optional) and reach it with fx `{ k: "badEnd", id }`. The text plays out first; then the end screen offers Load a save, Continue (only with `more`) and "Save me, someone!" (the Stranger; free the first time, then 50, 100, 200... coin, decaying a step per day). Content never gates the rescue. The lead-in scene is the peril line (FS.strangerLine), her scene is content/scenes/stranger.js.
- High-stakes body gambling: the tanuki servant form as a true loss or bad end; Nuki's high table stays coin-only until then (model: Ace in Dormaus Valley).
- Tsuzumi later hosts a dragon guest with kobold servants.

Done after batch approval, so you can use them now: default swell stages live on `US.swellStages` (tanuki no longer owns the lines); `colorNow`, the `grow*` lines, `organLocked` and the other organ-change strings go through `prose()`, so tags work.
