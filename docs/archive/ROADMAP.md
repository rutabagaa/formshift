# Roadmap (pinned 2026-11-16, resume Wed 2026-11-18)

Archived schedule (pinned 16 Nov 2026). Live queue: [WRITER_MAP.md](../WRITER_MAP.md). North star: [DESIGN.md](../DESIGN.md).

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

## Built 2026-11-20
- Bounty / Notoriety: per faction, carried by the body (it goes with a swap). Crown patrols scale with it in Crown ports and at sea; losing or turning yourself in means prison (a locked sentence; a big bounty impounds the ship until you pay at the harbour office). You can pay it off or get a pardon at the harbour office. A wanted poster only flags you while you still look like it. Not a run-ender.
- Crown stocks (Southern Docks; homage to Dormaus Valley's Otterton rat stocks): two named convicts take turns in the stocks. Touch the sigil and you swap bodies with her: you serve her 12 hours with her bounty, and she walks off in yours. Or report her for Crown rep. The stocks are a locked sentence with their own cards; you can break out, which doubles the bounty.

- Playtest fixes (Brandy): stocks stints from day 5 (random, decline sticks); convict bodies with their own stats, decks and natures (Trixie breeder, Alyssa heat/paws, Mudge slob/Wit-for-Might); clothing slots; NPCs use the body's name and can be corrected; vague sidebar names until met.
- Main menu, save slots (autosave + 6), load from file, export to file. Fix: stocks and prison cards no longer show up outside a sentence.
- Convict bodies mutate toward their own cards, and the log says why. Retro full-window main menu. Ship theft by convicts; chartering passage.
- Event-based NPC unlocks: meet events for Tam, Krayne, Marrow and Ned. Only Krayne can be lost (insult him at the first meeting); his clerk keeps the harbour office open. The Crown officer and Pell need no meeting.
- Conversations get their own central screen (like combat): big header and its own log (choices inline).

## Deferred
- (Pinned, Brandy) Pell: talkable, and sometimes she is the Goblin Pirate F you run into (not every goblin pirate is her). Reject her or beat her up 4+ times and she stops being an NPC you can interact with.
- (Pinned, Brandy) NPCs who don't understand you when your speech is altered.
- (Pinned, Brandy) High lust overriding your dialogue options.
- Overland long-distance travel; full map.

## Extras
- "Known effects" panel in Look at Yourself.
