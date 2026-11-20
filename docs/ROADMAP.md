# Roadmap (pinned 2026-11-16, resume Wed 2026-11-18)

## 0. Restructure first
- Split src/engine1.js by system: state/save, prose, combat, world/travel, npc/dialogue, ui.
- Versioned saves with ordered migrations.
- Per-type content folders (npcs/, dialogue/, areas/, items/) with cross-reference lint.
- Dialogue as its own data format (nodes, conditional choices, checks, next).
- CSS theme separate from layout; central UI strings.
- Agree each system's data format with Writer before building (draft: docs/FORMATS.md).

## 1. Foundations
- NPC format: affection, stage, flags, likes/prefs, schedule (builds on fit/prejudice/thief records).
- Sub-areas with danger flags (Perryn: Market Street, Southern Docks, Underdock, Fishery...).
- Dialogue engine (Disco-style, centre panel, inline stat checks with odds, speech filter + hand-written alt lines). Pilot on one NPC.

## 2. Feel
- Combat rework: fewer/bigger cards, shown foe intent, visible lust breakpoints, rule-changing form/curse effects. Keep the pink-card lust flood.
- UI rebrand: PC-98/terminal, boxy; prose in a readable font. New title via Writer.
- Travel: time estimate, pausing progress bar, speed by vessel; box-drawn clickable island chart.

## 3. Content systems
- Always-on quest cards; NPC schedule cards.
- Fenoxo-style character creation (add variables only as Writer uses them).
- Items (after combat).
- Crew: groundwork only (state.crew, fx `recruit`). Tam can join or get coin toward his own ship; the Lantern Guild fixer is a future recruit (`crew: "future"`). Nothing uses the crew yet.
- Faction reputation: groundwork only (state.rep, fx `rep`, FACTIONS). Perryn Freeholders is the first; nothing reads it yet.
- Tsuzumi: later hosts a dragon guest with kobold servants.

## Proposed (scope only, not built; 2026-11-20)

### A. Bounty / Notoriety
- What: a per-faction bounty (coin on your head) next to rep. Crimes add to it; the faction's law hunts you while it's above zero. The Crown Maritime Company is the law at sea and in its ports.
- Needs: `state.bounty[faction]`; fx `{ k: "bounty", faction, n }` and `clearBounty`; conds `bountyGte`, `wanted: faction`; a "Notoriety" line in Look at Yourself (a word, not the number).
- Wanted posters: a fixed card in Crown ports while wanted; prose tags `[bounty]`, `[if wanted]`. The poster names the body they saw, so a swap or a big TF can shake it (their record is keyed to a form, the same way npc form memory is).
- Consequences: Crown patrol encounters weighted up by bounty (encounter tables + cond); pay it off at a harbour office (Krayne), turn yourself in (a jail scene with a timer), or get a pardon from a rep threshold.
- Reuses: rep/FACTIONS, conds, fixed events, encounter tables, npc form memory, the income system (a bounty hunter's cut, or a bribe as a negative stream).
- Size: small-medium. About 150 lines of engine and lint, a few event and enemy stubs.
- Open questions for Brandy: Is it one notoriety for everyone, or per faction (Lantern Guild vs Crown)? Does a body swap clear the bounty, or pass it to whoever wears your old body? Can a high enough bounty end the run (a bad end), or only make life harder?

### B. Crown stocks (Southern Docks; homage to Dormaus Valley's Otterton rat stocks)
- What: a fixed event. A Crown Maritime officer has a prisoner (goblin_f or the fennec pirate, picked at random or by flag) locked in two-hole stocks with a sentence board. The prisoner begs you to touch the sigil. Touching it swaps your bodies: you are in the stocks, serving the rest of the sentence; they walk off as you.
- Needs: a full body-swap fx that uses `swapBodies` / `doSwap` with a new scenario (`scenario: "stocks"`, `by: "goblin_f" | "fennec"`), so the thief walks off with your body to an island and the existing swap-back hunt applies. A sentence timer: `state.stocks = { until: clock + N hours }`, a locked mode where time only passes through stocks cards (a 10-card deck of passers-by: jeers, the officer, the curious, Lust and Mental pressure), then release at the end.
- Bounty tie-in: you now wear a convict's body, so the Crown treats you as them (their bounty becomes yours, and wanted posters show your new face). Serving the sentence clears it; escaping doubles it.
- Reuses: swap.js (swapBodies, doSwap, thieves, doSwapBack), the event/deck system (deckFrom), conds and prose tags (`[thief:stocks]`), Lust/Mental, statuses, the noTheft content setting (which turns off the swap).
- Size: medium. About 100 lines of engine (stocks mode and timer), one event, one 10-card deck, a release scene, and a swap-back scene for when you find them.
- Open questions for Brandy: How long is the sentence (hours, or a day or two), and can you leave early (bribe, break out)? Is the prisoner a fixed character with a name and a comeback, or a random convict each time? Can you refuse and report the prisoner instead (Crown rep), and is the swap ever reversible on the spot?

## Deferred
- Overland long-distance travel; full map.

## Extras
- "Known effects" panel in Look at Yourself.
