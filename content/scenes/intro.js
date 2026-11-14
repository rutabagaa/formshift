FS.scene("intro_pencreak", { text: `Pencreak is a fishing town on a grey shore, and for three years the corruption has been creeping up the coast toward it. It started on the outlying farms. Livestock fell sick. Farmhands came home with horns, or didn't come home at all. Last spring a fisherman walked out of the marsh with a cock hanging to his knees and a purple shine in his eyes, and the town had to drive him back into the sea with boathooks.

The elders still remember the old way of buying time. Every few years, someone goes out across the water as a tribute, in the hope that whatever is out there takes the offering and leaves Pencreak alone. Nobody has ever come back to say whether it works. This year, the lot fell on you.

[if elf]The elves of the upper town agreed very quickly. You were always a little strange for them, and this way they never have to say so.[else][if orc]The council didn't pretend it was luck. An orc is strong enough to survive the crossing, they said, and nobody would miss one. Your mother punched one of them for that.[else]Your neighbours call it an honour. They don't look you in the eye when they say it.[/if][/if]

At dawn the whole town comes down to the harbour. They give you a small boat, a week of food, a purse of coin and a chart of the near waters with the far edge left blank. The elder squeezes your hand and says, "Pencreak thanks you, [name]." Then everyone steps back from the water.`,
    choices: [{ text: "Board the boat", next: "intro_currents" }] });

FS.scene("intro_currents", { text: `The first day is easy. Pencreak shrinks behind you to a smudge of chimney smoke, and the coast matches the chart exactly.

On the second day the water changes colour. The boat starts moving faster than the wind is pushing it, and the tiller does nothing when you lean on it. The current has you. When you look back, there is no smoke and no coast, only flat sea in every direction.

By the third day the chart is useless. There are islands out here it doesn't show, and the stars are in the wrong places. You can still picture the harbour at home down to the last mooring post. It doesn't help.

You aren't the first. Tributes have gone out from Pencreak for longer than anyone has kept records, and the old songs talk about castaways from places nobody has heard of. Wherever this current goes, some of them must have got there too.

On the fourth morning you wake to gulls and the smell of tar and frying fish. Ahead of you, a town of shacks on stilts and rope bridges sits on the water. A man on a jetty waves a lantern and shouts at you to throw him a rope.`,
    choices: [{ text: "Sail on", fx: [{ k: "time", n: 30 }, { k: "lust", n: -100 }, { k: "moveTo", loc: "perryn" }] }] });
