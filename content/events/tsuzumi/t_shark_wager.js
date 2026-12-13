// [proposal] A Friendly Wager (Writer, round 4). A huge, loud, hungry shark-man sailor guest on the veranda offers a dice wager: win for coin or his lucky tooth necklace, lose and he eats you.
// Reached: Tsuzumi courtyard, the veranda (an ordinary local card, evening and night). Nuki isn't involved and isn't reachable; the staff keep out of guests' private wagers. He's a text-only guest (no part files).
// REGISTERS: the check and result lines are plain game text (engine-made); the scene-setting is storybook; the shark and the vore are loud, crude furry fiction. The porter keeps a formal speech habit on purpose.
// ONE check, and the player's only other decision is to sit down at all: the honest game is a Luck check; the cheat is the same single check made with Grace (DC 75, or DC 40 with the pickpocket gloves or a
// light-fingered species; only the version that fits you is shown). Fail, or get caught, and it just happens: no run option, no choices, it runs on page by page into the belly.
// The one allowed exception to "no choices after a fail": a Dormaus-style Struggle / Give in inside the belly. It's flavour (it changes a few lines) and doesn't save you.
// Then the bad end (the engine rescue hook: content/scenes/stranger.js). Pages: each is a scene with one Continue. DCs and coin tuned by Dev (v0.30).
(function () {
    const page = (id, text, next, opts) => FS.scene(id, Object.assign({ text: text, choices: [{ text: "Continue", next: next }] }, opts || {}));

    FS.event("t_shark_wager", { r: "local", w: 3, at: "tsuzumi", area: "veranda", time: ["evening", "night"], blurb: "A huge shark-man is dicing alone.", warn: "badend", title: "A Friendly Wager", h: 1,
        text: `Past the last of the lanterns, where the cushions thin out and the music from the hall is only a rumour, the veranda runs out toward the water, and at the very end of it a shark-man sits at a table built for guests half his size. He's enormous: grey-striped, barrel-bellied, broad as a doorway, with a gold cap on one tooth and a silk resort robe he's torn across the shoulders getting into. There are three sea-glass dice in front of him, a jug of plum wine the size of a bucket, and a necklace of teeth round his neck, one of them yellow with age.

He spots you and slaps the table so hard the jug jumps. "OI! You! Yeah, you, with the legs! Get over here!" The grin takes up half his face. "I've been sat on me own for an hour, and me belly's chewing on me spine! Siddown, squirt, I want a wager."`,
        choices: [
          { text: "Sit down at the table.", next: "shark_terms" },
          { text: "\"Not tonight.\"", decline: true }
        ] });

    FS.scene("shark_terms", {
        text: `The cushion's far too small for him, so he's sitting on two. He sloshes plum wine into a cup, spills half of it, and shoves the rest at you. "Three dice each, highest total wins. Even a squirt can follow that. You win, you get twenty coin out of me purse, or this" - he flicks the yellow tooth on his necklace - "me lucky tooth, off a shark twice your size, I'll have you know. And if I win..." His belly gives a long, wet growl, and he slaps it, grinning. "Hear that? I win, I eat you. Whole. Tonight. House rules, between guests."

The tanuki porter, standing nearby with a lantern pole, gives a small stiff bow. "Private wagers are the guests' own affair, honoured guest. The house provides the wine."

"And the cushions," the shark-man says, "which are shit. So? In or out?"`,
        choices: [
          { text: "\"Fine. Twenty coin or the tooth, and you're on.\"", check: { stat: "luck", dc: 80 }, // about 41% at a base Luck of 20
            pass: { text: "The dice click and tumble across the table.", next: "shark_win" },
            fail: { text: "The dice click and tumble across the table.", next: "shark_lose" } },
          // THE CHEAT, the same single check with Grace. Only the version that fits you is shown: the easy one for gloves or a light-fingered species (existing conds), else the hard one.
          { text: "Palm a spare die, and play.", cond: { not: { anyOf: [{ wearing: "pickpocket_gloves" }, { tagAny: ["fox", "fennec", "rat", "goblin"] }, { hasCard: ["Dirty Trick", "Trinket Snatch", "Scurry"] }] } }, ifUnmet: "hide",
            check: { stat: "grace", dc: 75 }, // hard way (about 45%)
            pass: { text: "The cups clink, and a third die isn't quite where it was.", next: "shark_cheat_win" },
            fail: { text: "The cups clink, and your hand isn't quite quick enough.", next: "shark_caught" } },
          { text: "Palm a spare die, the way you always do, and play.", cond: { anyOf: [{ wearing: "pickpocket_gloves" }, { tagAny: ["fox", "fennec", "rat", "goblin"] }, { hasCard: ["Dirty Trick", "Trinket Snatch", "Scurry"] }] }, ifUnmet: "hide",
            check: { stat: "grace", dc: 40 }, // easy way (about 80%)
            pass: { text: "The cups clink, and a third die isn't quite where it was.", next: "shark_cheat_win" },
            fail: { text: "The cups clink, and for once your hand's a fraction slow.", next: "shark_caught" } },
          { text: "\"Think I'll pass.\"", next: "shark_decline" }
        ] });

    FS.scene("shark_decline", {
        text: `"PASS?!" The shark-man looks at you the way he'd look at an empty plate. "Go on, then, piss off, coward. Come back when you've got a spine! I'll still be hungry!" His belly agrees, loudly.` });

    FS.scene("shark_win", {
        text: `He leans over the dice and counts with one fat finger, and then he stares, and keeps staring. Then he throws his head back and howls, a laugh that rattles the beams and the lanterns and your cup. "BWAHAHAHA! You little bastard! You did it!" He thumps the table, sloshing wine everywhere. "Fair's fair, even if me gut's crying treason. Coin, or the tooth? Pick quick, before I decide you'd make a better starter."`,
        choices: [
          { text: "Take the twenty coin.", fx: [{ k: "coin", n: 20 }], next: "shark_paid" },
          { text: "Take the necklace.", fx: [{ k: "item", id: "shark_tooth_necklace" }], next: "shark_paid_tooth" }
        ] });

    FS.scene("shark_cheat_win", {
        text: `He doesn't even look at the dice; he's too busy bellowing at the porter. "Oi! More wine, you leaf-eared statue, this jug's drier than a nun's..." Then he glances down at the totals, and his jaw tightens. "Huh." He grumbles, a low thunder in his chest, and his eyes rest on you a moment too long before the fresh jug arrives and drags them away. "Lucky toss. Coin, or the tooth? Don't take all night."`,
        choices: [
          { text: "Take the twenty coin.", fx: [{ k: "coin", n: 20 }], next: "shark_paid" },
          { text: "Take the necklace.", fx: [{ k: "item", id: "shark_tooth_necklace" }], next: "shark_paid_tooth" }
        ] });

    FS.scene("shark_paid", {
        text: `He counts the coin out loud, slapping each piece down. "Twenty! And I won that fair and square off a bloke who said he could piss further than me, but he forgot about the wind." He pushes the stack at you with a finger like a rolling pin, and goes back to the wine.` });

    FS.scene("shark_paid_tooth", {
        text: `He lifts the necklace off over his head with both hands and holds it a moment before he drops it in your [hand], gruff and careful. "Had that since me first proper hunt. Ugly bugger nearly took me leg." The gold tooth flashes. "Don't you lose it, squirt. I'll eat you to get it back."` });

    // A caught cheat and an honest loss both run on, page by page, into the belly.
    page("shark_caught",
        `His hand comes down on your wrist like a dropped anchor and the whole table jumps. The dice skitter off across the boards; the jug rocks and spills. The laughing stops, which is worse than the laughing.

"You... little... CHEAT." His lips peel back off every tooth he owns. He ought to be furious, and he is, but there's something else in his face that looks an awful lot like joy. "At MY table. With MY wine in your hand. I was gonna chew nice and slow for a winner, y'know. Be a gent about it. Not for you, you worm!"

He hauls you up off the cushion by the wrist and holds you in front of his face, and his jaws open... and open...`,
        "shark_gulp");

    page("shark_lose",
        `He leans over the dice, counts with one fat finger, and the whole veranda finds out about it. "HAAAH! TOLD you! Told you, squirt!" He's on his feet before you can speak, table skidding, jug swinging, and he does a stomping, bellowing victory dance that rattles the lanterns on their poles, his gut slapping from side to side like a sack of water. "DINNER! Porter! I'm eating! Don't let nobody in!"

One huge hand closes round you and lifts you off the cushion like a bread roll. He brings you up to his face and grins, and the grin goes on a very long way.`,
        "shark_gulp");

    page("shark_gulp",
        `He licks you first. The tongue comes out thick and hot and slow, wide as a dinner plate, and drags up your whole front from [foot] to [face]... *SCHLLLP*... and he smacks his lips. "Mmm. Salty. A bit gamey. I like gamey." [if naked]"No clothes? Saves me the trouble!"[else]He plucks whatever you're wearing off you in three rough tugs and flicks it over his shoulder, like the shell off a prawn. "Don't wanna choke on a button."[/if]

His jaws come open, and open, and a hot gale of plum wine and fish rolls out over you, past row after row of teeth, and the tongue curls up like a ramp. "Say bye to the sky, tiny!"

He feeds you in [feet] first. The teeth slide by in a ring; the tongue pins you and drags you back; the throat takes hold with a clench... *GLLK*... and again... *GLLK*... each swallow squeezing you deeper, ridged muscle gripping you and milking you down in pulses, the slick walls sliding over your [legs]. He groans, a long, shameless, rumbling groan that you feel the whole way down. "AAAH... that's the stuff... go on, go down, go DOWN..."

The last swallow drops you into heat and dark, with a wet *SPLORCH*.`,
        "shark_inside");

    FS.scene("shark_inside", {
        text: `It's hot. It's close and wet and rolling, a curve of slick muscle all round you and a lot of warm, sweet plum wine sloshing up to your [chest]. The walls close in with a slow, greedy squeeze, and let go, and squeeze, kneading you in time with a heartbeat that booms through everything: *THUD*... *THUD*... *THUD*.

Outside, two huge hands slap and rub the swell of him, and you feel every one come through the walls like the skin of a drum. "HAH! That's a good one!" His voice comes down through the flesh, enormous, muffled, delighted. "You're a right tasty little thing, squirt, you know that? Best dinner I've had in a week!" A belch rolls through the dark and the wine slops round you.

The walls aren't only holding you. [if cock]A soft ridge of muscle slides up the length of your cock, slow and wet, and rolls away, and comes back. [/if][if pussy]A thick, warm fold presses against your pussy and rubs, in circles, in time with his heartbeat. [/if][if balls]The walls roll over your balls, hot and heavy. [/if]You're not sure he's even doing it on purpose.

"Whassamatter?" the shark-man rumbles, patting his belly right over you. "Cat got your tongue? Or have you got something to say to your dinner?"`,
        choices: [
          { text: "Struggle.", next: "shark_struggle" },
          { text: "Give in.", next: "shark_giveup" }
        ] });

    // Flavour only: neither beat saves you. Both end in the bad end (the Stranger may rescue you: the bad end's rescue scene).
    FS.scene("shark_struggle", {
        text: `You kick. You punch. You shove at the walls with everything you've got, and for a second it feels like it's working... then the gut clamps down, hard, *SCHLORP*, a crushing wet squeeze from every side that knocks the breath out of you and pins you in place.

"Oi! Oi, ticklish, are we?" He's roaring with laughter, and every heave of it sloshes you round like a pea in a drum. A fat slap lands on the outside, *THUMP*, and the whole chamber jolts. "Go on, squirm! Do it again! That's better than the wine!"

A belch like a thunderclap rattles through the dark, the wine rises, the walls ripple and roll. Every thrash only rubs you harder against them. [if cock]Your cock gets dragged through a clasp of hot slick muscle with every kick, and it's swelling before you can tell it not to. [/if][if pussy]The walls grind against your pussy every time you shove, rolling and wet and shameless. [/if][if balls]Your balls get pressed and rolled and squeezed with every heave. [/if]He can feel it. "Heh... hehehe... there's a good wriggler. Keep it up, I'm getting a bit of a thing about this."

You can't get any leverage. The walls just keep squeezing.`,
        fx: [{ k: "flag", f: "shark_struggled" }],
        choices: [{ text: "Continue", fx: [{ k: "badEnd", id: "shark_belly" }] }] });

    FS.scene("shark_giveup", {
        text: `You stop. The kick goes out of you, and the shoving, and you let yourself go limp in the wine and the heat... and the gut goes soft round you, quick as that, like a hand closing gently over something it doesn't want to break.

"Aaah... there ya go." His voice drops to a low, pleased rumble, almost a purr. "Good squirt. Good dinner. That's what I like to hear... nothing." Two huge hands rub slow, wide circles over his belly, and you feel every stroke press you into the soft walls from the other side.

The kneading turns slow and deep. [if cock]Your cock throbs in a warm clasp that never lets go, eased along in long, lazy ripples. [/if][if pussy]A soft fold cups your pussy and rocks against it, in no hurry at all. [/if][if balls]Your balls sit heavy and cradled in the heat. [/if]The wine laps at you, your breath comes slow, and you can feel yourself getting soft all over, the edges going out of you...

"That's it," the shark-man sighs. "Let it happen."`,
        choices: [{ text: "Continue", fx: [{ k: "badEnd", id: "shark_belly" }] }] });

    FS.strangerLine("shark_belly_rescued",
        `Light. A thin, sharp slash of it, from above, in the dark. A long pale wing-tip hooks between the shark-man's jaws and props them wide with a wet *creak*, and cool air pours down the throat. A slender, feathered hand reaches in, finds yours, and pulls; you slide up through the tight wet squeeze of the throat, past his teeth, and out, slick and gasping, into the lantern light.

The shark-man rears back, mouth still hanging open, and stares down at his own lap. "OI! Where's me dinner gone? I had it! I had it RIGHT HERE!" He pats himself down. He looks under the table. He rounds on the porter. "You! Did you take it?"

"I wouldn't dream of it, honoured guest," says the porter.`,
        null, [{ k: "unflag", f: "shark_struggled" }]);
})();
