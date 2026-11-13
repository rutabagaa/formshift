# Dormaus Valley: the caverns

Short excerpts only. Full events: the [viewer](https://ignis99fa.github.io/dormaus-valley/viewer/viewer_areas.html) and [source JSON](https://github.com/BlluebeagleFA/dormaus-valley/tree/master/data/area). Property of Blueballs.

## Area headers (room texture)

These already work like Zork: a title, then a present-tense sensory paragraph.

From `cavernentrance.json`, area "Entry to a Dark Cavern":

> The light from outside barely reaches into the darkness of these caverns. From deep within, the sound of water echoes, and the air is as cold as ice.

From `darkcavern.json`, "Dark Cavern":

> The caverns are pitch-black here. It's impossible to see even inches in front of yourself. Even with artificial light, it seems to sputter and die barely feet from your body. The air is so cold that it hurts.

From `wetcavern.json`, "Wet Cavern":

> This part of the cavern is lower than the rest, following a path down into the earth. It stops at a black, inky pool of water, the rest of the cavern flooded and inaccessible. The water is still as death.

## Event hook: slime

`cavernentrance.json`, event `slime_m` / `slime_f`, "Mysterious Slime?"

> Something drips from the ceiling, making a quiet plop sound. You turn to look, and for a moment see the shine of something green. There is another drip, and you look for the source. You find a strange sight – a patch of glistening, thick green slime, clinging to the ceiling. It shines in the dim light, and smells very odd. A sort of musky, sexual scent, like very thick cum. Do you get closer?

The close-up TF (full text in the viewer) stays on drip, smell, stickiness, and a "dumb, happy smile" as the mind goes, rather than on metaphor.

## Event hook: naga

`cavernentrance.json`, `naga_m` / `naga_f`, "A Serpentine Treasure..." (guest event from CJMPinger)

> As you explore the cold caverns, you notice a dark crevice not visible from the entrance. When you try to focus your eyes to look inside, you see a flash of something almost golden and feel an intense desire to walk into the darkness. Do you follow your instincts and walk into the dark?

## Zork homage

`darkcavern.json`, `wetcavern.json`, `quartzcavern.json`, event `grue_vore`, titled "It is dark", subtitle "You are likely to be eaten by a grue."

The body text (full in the viewer) treats grues as real cavern fauna and then goes explicit. The joke is the title and subtitle; the narrator does not explain it.

## Crystal prison (partial swap)

`quartzcavern.json`, `crystal_prison`, "A Trick of the Light":

> You seem to almost collapse forward, out of your own flesh and down. You tumble through a shimmering, dizzying labyrinth of crystal reflections, and find yourself trapped, unable to move, and staring out into the very cave you were just standing in.

> ...your body is still there... Then it blinks, and steps back... "Woah! Fuck, it feels so good to be able to move again! But hey, I used to be a dog! What gives?"

> "Oops! Guess you're stuck in my place, friend. Oh well, I'm sure some other idiot will be along eventually to swap with you!"

## Wolf Swap (hard bodyswap / identity fade)

`quartzcavern.json`, `wolf_swap`. Warning in the subtitle: you lose the current character. After the grab:

> You burst out from the crystal like coming up for air from the ocean, and stumble backwards. You feel so heavy and strange. Your mouth tastes ashy and nasty from the cigarette you're smoking, but you can't seem to stop. ... You have taken the wolf's body!

The scene then lets the new brain win:

> You rub your head and sigh as the strange sensation that you used to be someone else fades. Must have been a weird side effect of these crystals. ... Back to work, Borus, then you can return to town and have some of your favourite ale, find a hot guy or gal to lick your pits the way you like.

That last fade, including inheriting tastes and kinks, is the useful pattern for a permanent swap.
