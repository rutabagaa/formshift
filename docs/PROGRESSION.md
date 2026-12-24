# Progression: reputation, affection, flags, jobs

How the progression systems work **as built**. Field-by-field formats stay in [FORMATS.md](FORMATS.md) (Income streams, Tam's fund, Bounty, NPC file); contracts in world terms are in [WORLD.md](WORLD.md) "Bounties". Code: `src/bounty.js`, `src/npc.js`, `src/scenes.js` (fx), `src/body.js` (`checkCond`).

**Rule (brandy1093, 2026-12-14):** rep and NPC affection go up by doing quests, tasks or bounties that an NPC explicitly asks for and that the player is told about, not by silent bumps on ambient events. Conversation choices that visibly warm someone up in the scene are fine.

**Rule (brandy1093, 2026-12-23):** the route to progress something (relationship, affinity, story, or similar) must never be in the same location as the thing itself, unless it is a self-contained event.

## 1. Words that sound alike

| Word | What it is | Where |
|---|---|---|
| **rep** | Your standing with a faction, -100 to +100. | `state.rep[faction]` |
| **notoriety / bounty on you** | Coin on the head of your BODY. Moves with a swap. | `player.bounty[faction]`, fx `bounty` |
| **contract / bounty (job)** | A posted or asked-for job. | `state.bounties[id]` |
| **affection / stage** | How one NPC feels about you, a number with named stages. | `state.npcs[id].affection` |
| **flag** | A story fact, true or a stored value. | `state.flags[name]` |
| **counter** | A named number (night counters). | `state.nights[id]` |

## 2. Factions and rep

- `FACTIONS` (src/constants.js) is id to display name: `freeholders` ("Perryn Freeholders"), `crown` ("Crown Maritime Company"), and the Tsuzumi factions `nuki` ("Nuki's House"), `madame_ren` ("Madame Ren") and `oni` ("The Oni"). Each has a one-line `FACTION_DESC` shown in Standing. A new faction is one data entry and shows in Standing by itself.
- fx `{ k: "rep", f: "crown", n: 3 }` adds and clamps to -100..100. It prints nothing. A contract payout prints "*<Faction>: +N reputation.*" itself (`US.bountyRepLine`); anywhere else the scene needs its own line.
- Cond `{ repGte: { crown: 25 } }`. There is no `repLt`.
- The word: `repWord` (src/ui.js): -10 or lower hated, below 0 distrusted, under 5 unknown, under 15 known, under 30 respected, 30+ honoured.
- An NPC can name a `faction:`; the talk panel shows "Faction, rep word".
- Conds: `repGte: { faction: N }` and `repLt: { faction: N }`. Readers: the Crown pardon (`repGte: { crown: PARDON_REP }`), the Underdock Shady Deal (`freeholders` >= 1), and the Tsuzumi gates below.
- Contracts pay rep through `issuerRep` / `sideRep` (section 6). Default turn-in is +5 issuer rep.

## 3. NPC affection and stages

- NPC fields: `affection: { start, min, max }`, `stages: [{ id, at, cond, sticky }]`, optional `lust` and `lustStages`, `likes` / `dislikes` (tag to number), `attracted` (a cond on YOUR body), `faction`.
- fx `{ k: "affection", npc: "marrow", n: 4 }` (`npc` omitted or `true` = the scene's NPC). Lust: `{ k: "lust", npc, n }`.
- Inside `npcChange` (src/npc.js): if the NPC's `attracted` cond fails for your body, a positive gain becomes 0 (Pell / lantern_fixer needs a cock; Tam / otter_deckhand needs a masc presentation). An affection gain is shifted by the sum of `likes` / `dislikes` for tags you carry (Tam: otter +3, furred +2, corrupt -2; a gain can drop to 0). Clamped to min/max.
- Stages: `STAGE_RATCHET = true`: a stage at or above 0 is kept once reached. A stage with a negative `at` (Tam's `cold` at -20) takes over while the value is at or below it, unless a kept stage is `sticky`. Reaching a new stage gives `XP_NPC_STAGE` (10 XP), with no log line.
- Read it: prose `[if stage:known]` (that stage or higher, scene NPC), `[if stage:<npc>:<stage>]` for another NPC, `[if lust:<stage>]`; conds `{ stage: "known" }`, `affectionGte`, `affectionLt`, `npcFlag` / `notNpcFlag`, `seen`.
- Shown: Look > Records > Standing lists NPCs you've talked to or named, with a word from `relWord`.

## 4. Flags and counters

- fx `{ k: "flag", f }` sets true, `{ k: "flag", f, v }` stores a value, `{ k: "unflag", f }` clears. Read: `{ flag: "n" }`, `{ notFlag: ["a", "b"] }`, prose `[if flag:n]`, `[if flag:n:v]`. Flags are not namespaced; prefix them (`bounty_<id>_done`, `tam_*`).
- The names in `PLAN_FLAG_SET` are body-plan flags, not story flags; `{ flag }` / `{ notFlag }` read them as plan flags.
- Counters: fx `{ k: "nights", id, add }` (or `to`), `{ k: "nightsRoll", id, min, max }` rolls a hidden goal. Conds `{ nights: { id, gte | gt | lt | eq } }`, `{ nightsDone: id }`. Stored as `state.nights[id] = { n, goal }`.
- Any fx can carry a `cond` and is skipped when it fails. Counting progress only while a job is active: `{ k: "nights", id: "x", add: 1, cond: { bounty: { id: "job_x", state: "active" } } }`.
- Prose reads fewer things than conds: `[if]` knows flags, stages, seen nodes, NPC flags, body tags and sizes, time of day and weather, but not rep, counters, coin or Tam's fund. For those, set a mirror flag with a `cond`'d fx.
- Tam's fund: `npcRec("otter_deckhand").fund`, goal `TAM_FUND_GOAL` 180. fx `{ k: "tamFund", n }` or `"rest"`; conds `tamFundGte`, `tamFundLt`, `tamFundAfford`; prose `[tamfund] [tamgoal] [tamleft]`. Filling it sets `tam_funded`.
- Other useful conds: `coinGte`, `debtLt`, `notWanted`, `tod` / `notTod`, `dayGte`, `item`, `found`, `rumour`, `npcHere` / `npcAway`. Full list: `checkCond` in src/body.js.

## 5. FS.note (lasting marks)

`FS.note("well_cleared", { at: "stangus", text: "..." })` (content/islands/*.js). Once flag `well_cleared` is true, the text is listed under the island's description in the location panel (`islandNotes`, src/world.js). It is a permanent "this changed" mark with no number and no cond. It is not a job log. The text is escaped, so prose tags in it do not run.

## 6. Bounties and contracts (the job system)

One system, two sources: `FS.bounty(id, def)` (hand-made) and `FS.bountyPool(id, def)` (rolled by the board). Fields, board, pools and hunters: [WORLD.md](WORLD.md) "Bounties".

- **Leads** are checked in order when you move or time passes (`bountyProgress`). A lead with `cond` and no `at` advances as soon as its cond holds, which is how progress lines are made. The last lead's place gets the Confront button.
- **Outcomes** `turnin`, `bribe`, `release`: `{ coin?, issuerRep?, sideRep?, text?, fx? }`, or `false` to remove one. Defaults (`BOUNTY_OUTCOMES`): turn-in full reward + 5 issuer rep; bribe half reward, -3 issuer, +2 side; release no coin, -2 issuer, +3 side. `fx` runs after the payout.
- **State:** `state.bounties[id] = { state, lead, ... }`. Cond `{ bounty: { id, state: "open" | "active" | "done" | "turnin" | ... } }`. Flags `bounty_<id>_accepted`, `bounty_<id>_<outcome>`, `bounty_<id>_done`. At most `BOUNTY_MAX_ACTIVE` (3) active.
- **fx:** `bountyAccept {id}` works only while the contract is open, on the board (`bountyOnBoard`: every hand-made contract counts), and its `cond` holds. Also `bountyComplete { outcome, id? }`, `bountyAbandon`, `bountyFight`, `bountyCur`.
- **Scenes:** `bounty_win_<id>` / `bounty_talk_<id>` override by id; the generic ones are `bounty_win`, `bounty_talk`, `bounty_offer`.
- **Asked-for job:** `cond: { flag: "ask_<id>" }` keeps it off the board while the flag is unset. The NPC's accept choice does `[{ k: "flag", f: "ask_<id>" }, { k: "bountyAccept", id }]`. If the flag is set earlier than the accept (when the ask is offered, say), the contract is listed on the board in between. A contract needs no `target` and no leads to be a plain tracked ask.
- **Not listed anywhere:** active contracts do not appear on the Map "Leads" list (rumour `lead` lines only) or in Records. Only the log and the Confront button remind the player.

## 7. Standing / Records

Look > Records (`recordsHtml`, src/ui.js): your record, then Standing: each faction as "name: word (+N)", with a notoriety line if you have a bounty on you; then each NPC you've met as "name: relation word". Read-only, no jobs list.

## 8. Milestones

There is no milestone system. A milestone is an event or scene whose `cond` checks the state a job leaves behind (`{ bounty: { id, state: "turnin" } }`, or a flag) and sets its own flag so it fires once. That flag can then drive ambient text with `[if flag:...]`. Rule: a milestone follows a finished job, not a rep threshold.

## 9. Income

fx `{ k: "income", id, perDay, src }` sets a named coin-a-day stream (`setIncome`, src/player.js); it pays per day with a log line (`payIncome`). `stopIncome` ends it. Conds `incomeActive: id`, `notIncome: id`. Used for Tam's loan (`tam_ship`, `TAM_LOAN_INCOME` 5).

## 10. Known issues

- Flags nothing sets (in normal play): `hollis_angered` (read by St Angus Pastures danger and encounters). The Nuki flags `nuki_task_1`, `nuki_task_2` and `nuki_direct` are still unset in normal play, but no longer block anything: the Tsuzumi gates now read Nuki's House rep (they still open on the old flags).
- Flags nothing reads: `perryn_wall_read`, `tam_owes_favour`.
- Tam's `regular` stage needs `npcFlag: "loft"`, and nothing sets it.
- `madame_ren` and `oni` rep have no readers or sources yet.
- Most NPCs have only the `stranger` stage. Of the later stages, only Marrow `known`, Ned `friendly` and Tam `drinking_buddy` are read anywhere.
- Silent bumps that the rule above retires: `p_nets` pass (+3 Marrow, +2 freeholders); the once-only talk choices Marrow "How does the Fishery run" (+2), Pell "What's the Lantern Guild" (+2), Tam "So what do you do for work?" (+3). Roux report choices (+2 crown) are also silent bumps.
- Pell's affection never rises for a player without a cock; her jobs would need to pay coin and rep too.
- No faction for St Angus.
- Active contracts are not listed (section 6), and `bounty_offer` is Harbour Office wording.
- Stage crossings are silent.

## 11. Tsuzumi gates

- Nuki's House rep (`NUKI_DIRECT_REP` 0, `NUKI_HALLS_REP` 5, `NUKI_SUITES_REP` 20 in src/constants.js): Nuki is in person while rep is 0 or more, so `t_greet` / `t_ledger` deal; negative rep keeps him away. Gilded Halls opens at 5. Executive Suites opens at 20 (TODO: maybe Madame Ren rep instead, once she has content).
- Source of Nuki rep so far: the courtyard game `t_game` (big fair win on medium +1, on bold +2; a caught cheat -2), and the courtyard swamp bounty `t_swamp_bounty` (occasional, w 1.5, cooldown 12h): take a contract on the Kitsune Rogue or the Oni Shaman, beat it in the swamp, then settle on the same card. Pay scales with the target level read from its enemy definition: coin = 20 x level^2, Nuki rep = 2 x level (Kitsune Rogue, level 2: 80 coin, +4; Oni Shaman, level 3: 180 coin, +6). Haggle first (Charm): success x1.25 coin, failure x0.8. Handing a finished contract to a kitsune runner instead pays x1.4 coin (x1 if the runner pays short) and +2 Madame Ren rep, but -2 Nuki rep. Abandoning an open contract costs 1 Nuki rep.
- Nuki in the Courtyard is a chance encounter: `t_greet` (cooldown 24h) and `t_ledger` have weight 0.5 (a local card is 3).
- Ren's House (`tsuzumi:rens_house`, linked from the swamp) is Madame Ren's kitsune house; En's Gift of Tails events `t_en_gift` / `t_en_night` are there (moved from the Gilded Halls). Locked (`hidden: true`) behind `rens_house_found`. Unlock paths: (1) take sexual post-combat options with kitsune enemies (`kitsune_rogue`) 3 times (`nights.kitsune_sex >= 3`) to get invited; (2) intercept the delayed Kitsune Courier event (`t_kitsune_courier`) in `tsuzumi:swamp`, which appears only after visiting the swamp once and 4+ days (96h, `visitedHoursGte`) elapsing without finding the house. Late-game Nuki unlock is pinned/not built.
- Maren (`centauress_hunter`, St. Angus roaming dawn–dusk in `meadows`, `pastures`, `angus_town` via `s_centauress_hunter`): relationship & story beats (`maren_story_1/2/3` at 1/3/5 trophies) progress by turning in monster trophies dropped by monstrous foes in other locations/times (night Werewolf, Tsuzumi Oni Shaman, Beach Cave Giant Bat & Saline Slime, Ocean Stormcaller Skua & Moray).
- Tam (`otter_deckhand`, Port Perryn): rare-item ship story (`tam_relic_quest` → `t_tam_sextant` on Tsuzumi Swamp → return `tam_runed_sextant` for coin + ship fund + affection) and otter frotting (`frotter` node in loft).
- Pinned (brandy, 2026-12-21): Counterspell and Parry combat cards, see COMBAT.md "Not built yet".
- Zone depth (delve): Cave, Pyramid, Labyrinth and the Tsuzumi Swamp track depth 0..3. Each finished event or ambush there moves you one deeper (logged); with `retreat` you leave by stepping back one level at a time (1h each, ambush risk). Depth conds (`depthGte`, `depthLt`, `depth`) can gate deeper content, and fx `{ k: "depth" }` can move it. Keep quest and bounty targets reachable at every depth unless the design says otherwise. Fields: FORMATS.md "Delve / zone depth".
