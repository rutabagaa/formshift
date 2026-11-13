# NetHack: terse objective messages

Short excerpts from [NetHack 3.6.7](https://github.com/NetHack/NetHack/tree/NetHack-3.6.7_Released). NetHack is under the [NetHack General Public License](https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/dat/license). "NetHack may be freely redistributed. See license for details."

## Combat, one line

From `src/uhitm.c`. Verbose hit (the verb is `hit`, `bash`, or `smite`):

> You hit the goblin!

> You miss the goblin.

> You hit it.

> You miss it.

> You miss wildly and stumble forwards.

> You strike the goblin from behind!

> You destroy it!

The monster's name is slotted in; punctuation (`!` vs `.`) depends on how hard the hit was. That is the whole message.

## Happening to you

From `src/hack.c`, `src/eat.c`, `src/trap.c`, `src/uhitm.c`:

> You are hit by a dart!

> You die from starvation.

> You die from hunger and exhaustion.

> Everything suddenly goes dark.

> Suddenly you are frozen in place!

> You are frozen by the goblin!

> You find a trap on the door!

> You find no traps on the door.

> You sink below the surface and die.

> Fortunately, you are wearing a hard helmet.

Occasional sound-words carry tone without lengthening the line: "Splat! You hit ...", "Kerplunk! You no longer feel ..."

## Map names, still typal

From `dat/dungeon.def`:

> The Dungeons of Doom

> The Gnomish Mines

> Gehennom

> Vlad's Tower

> The Quest

Place names are short, slightly on-the-nose, and stable. A Formshift sea chart can steal that register ("Port Perryn", "St. Angus") without dressing it up.

The habit to copy: system and combat text should be one breath long, second person, and exact. If a longer sentence is needed, it is still one fact ("You try to ooze under the door, but can't squeeze your possessions through.").
