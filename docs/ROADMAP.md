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

## Deferred
- Overland long-distance travel; full map.

## Extras
- "Known effects" panel in Look at Yourself.
