# JRPG and parser-game formatting habits

This file is a convention note, not a quote dump. Early Dragon Quest, Final Fantasy, and similar command-menu games, plus parser staples already sampled in `zork.md` and `nethack.md`, share a few habits worth stealing. Their scripts are copyrighted; the patterns are what we need.

## Encounter and command

A fight starts with a short, typal line and a species-plus-role name:

- "A goblin pirate appears."
- "A slime draws near!"
- "The minotaur blocks the path."

Then a menu of plain verbs: Attack, Item, Magic, Run; or Formshift's existing card names (Strike, Sidestep, Feint, Tempt). The player is choosing a command, not reading a paragraph.

## Result lines

Resolves are one or two short sentences, often with a number:

- "You strike. The goblin staggers."
- "The hero attacks. The slime takes 4 damage!"
- "The wolf's bite misses."
- "You are asleep." / "The poison takes hold."

Status is named, not described at length, until a scene or a Look action starts.

## Town, inn, and NPC one-liners

Overworld talk is brief and typal: a greeting, a price, a rumour, then a stop. "Welcome. Ten coins a night." "The ferry leaves at dawn." Shop and inn menus look like the combat menu: Buy, Sell, Sleep, Leave.

This matches the user's preference for old-school RPG naming ("Goblin Pirate (M)") over vague titles. A Formshift event card can show the typal name and a one-line hook; the longer Dormaus or Poe A prose starts only after the player picks it.

## How this sits with the other sources

Use this register for chrome: sea-chart labels, event-card titles, combat log, skill-check results, docks and inn menus. Use the Dormaus / Poe A register once you are inside a scene. The join should feel like moving from a Zork room description and a NetHack hit line into a proper second-person passage, not like two different games.
