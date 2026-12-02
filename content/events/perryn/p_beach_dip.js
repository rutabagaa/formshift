// Perryn Beach: a quiet swim. Small Mental recovery and XP.
FS.event("p_beach_dip", { r: "local", at: "perryn", area: "beach", weather: ["clear", "overcast"], h: 2,
    blurb: "The water is clear and quiet today.", title: "A Calming Dip",
    text: `The sea is [pick]glass-calm[|]clear and green and barely moving[/pick] this morning, and the foam at the edge of the shingle is hardly more than a lace of bubbles. There is nobody else on the beach at all.[if slow] You were never built for the shore, and you feel the water calling you.[/if][if winged] Your [wings] lift a little at the thought of it, and settle again.[/if]`,
    choices: [
      { text: "Wade in and float", fx: [{ k: "mental", n: 12 }, { k: "lust", n: -10 }, { k: "xp", n: 4, key: "beach_dip", why: "a quiet moment in the sea" }],
        next: "beach_dip_float" },
      { text: "Paddle about in the shallows", fx: [{ k: "mental", n: 6 }] , next: "beach_dip_paddle" },
      { text: "Leave" }
    ] });
FS.scene("beach_dip_float", { text: `You wade out until the water takes your weight, and lie back, and let it hold you.[if naked] The cool of it moves over every part of you, and nothing at all is in the way.[/if][if furred] Your [covering] sleeks flat and heavy, and drifts about you like weed.[/if][if tailed] Your [tail] trails behind you, loose and weightless.[/if] Overhead, a gull turns lazily on the wind. You stay there, with your head tipped back and the world gone muffled and slow, until the knots in your head have all quietly come undone.` });
FS.scene("beach_dip_paddle", { text: `You paddle about in the shallows with the water to your knees, turning over pebbles and watching small crabs scurry sideways out of your way. It is not much, but it is warm, and nobody wants anything from you, and by the time you wade back out your shoulders have come down from around your ears.` });
