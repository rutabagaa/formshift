// The voyage from Pencreak. Played after character creation confirms (src/create.js), or immediately when skipIntro is set.
FS.scene("intro_pencreak", { text: `The town of Pencreak sits nestled amongst high, rocky cliffs on an isolated coast. Thatched and tile-roofed houses surround the bustling harbor, home to sailors and merchants alike; for your quiet corner of the world, it is as close to a metropolis as most will know. But every few years, strong winds rise from the south, and grave whispers circle amongst the elders. The waves grow tall, and within days, the town is consumed by an unending storm - the kind that threatens to destroy everything in its path.

Many of the elders, the superstitious type, and the odd magically-adept folk who pass through say it is a curse, or a deliberate act by some distant power seeking to destroy this safe haven. Whatever the cause, though, your people have found only one solution - a tribute, desperately sent out into the violent tide, never to return. Kieran Rosen was the first; now, you will be the twenty-eighth.

[if elf]The elves of the upper town agreed very quickly. You always were a bit strange to them, and this way, nobody had to say so.[else][if orc]The council didn't pretend it was luck. Orcs are hardy and fit, they said, and nobody'd miss one.[else]Your neighbours called it an honour. They didn't look at you when they said it.[/if][/if]

It was a quiet affair. An older man you barely knew hurried you onto a weathered mana-fueled skiff, rain flattening his damp hood to his head. They gave you some meagre supplies - a little coin pouch, a few days of food - and bid you on your way. As soon as you set out of the narrow harbor, the waves knocked you about every which way, and the current seemed intent on drawing you far from view of the land. You struggled to stay afloat.`,
    choices: [{ text: "Hold on", next: "intro_currents" }] });

FS.scene("intro_currents", { text: `The storm swallows the cliffs of Pencreak within the hour, and then there is nothing but black water and rain coming in sideways. The skiff groans with every wave; its little mana-engine coughs, whines, and catches again, the propeller spinning uselessly whenever the stern lifts clear of the water, and the tiller is no use at all against a current this strong. You lash yourself to the bench and hold on, and for a long while, that is all you can do.

You don't know how long it lasts. A night, perhaps, or several - long enough that you stop expecting to see morning. Then, all at once, the wind drops away, and the roar of the sea goes quiet.

When you finally lift your head, the world has changed. The water is a clear, bright blue, so calm you can see shoals of glittering fish darting far below the hull, and the sun is warm on your soaked back. The clouds drift past fat and white, almost too perfect, the way a child might paint them. Something large and pale glides beneath the skiff, turns a curious eye up at you, and slips away into the deep. Your chart, what's left of it, shows nothing of the kind.

By evening, the smell of tar and frying fish drifts over the water. Ahead, a town of stilt houses and rope bridges rises out of a shallow lagoon, painted in every colour imaginable, and an otter-person on the nearest jetty waves a lantern over his head and shouts at you to throw him a rope.`,
    choices: [{ text: "Sail on", fx: [{ k: "time", n: 30 }, { k: "lust", n: -100 }, { k: "moveTo", loc: "perryn" }] }] });
