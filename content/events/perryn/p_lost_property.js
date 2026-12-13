// [proposal] Lost Property (Writer, round 4). A pile of Lantern Guild castoffs in the Underdock: dig through it for chance finds, and keep digging at your own risk.
// No trance and no lantern. Every dig past the second pulls you on (the urge to keep digging), and your mind and body drift toward one lackey species, goblin, rat or otter-person, picked at random
// when the event starts (flags lackey_goblin / lackey_rat / lackey_otter). Each find gives a conditioned warm rush. The first body change lands on dig 3 and the second on dig 4
// (plain tfPart: head, then arms for a goblin or tail for a rat or otter-person). Reached: Perryn, the Underdock (an ordinary local card, warn: badend).
// THE ONLY DECISIONS: to dig at all, and, between digs, "Keep digging" or "That's enough". There are no checks. From dig 3 each dig has a hidden chance of the urge taking you (the warding charm halves it);
// dig 4's "Keep digging" is certain. When it takes you it just happens, page by page: the crew finds you, you live three days as their lackey, then the rescuer gate (any bad end, free the first time).
// If she comes you KEEP the TF steps already applied. Weights and coin tuned by Dev (v0.30).
// REGISTERS: the dig lines are storybook-light, the drift and the crew are loud furry fiction. The crew are text-only and unnamed, each with their own voice: a goblin woman who runs them, a big lazy
// rat-man, an otter-woman runner. The crew call the player by a nickname a few times, Scraps (goblin and otter-person drift) or Runt (rat drift), tied to the species flag so it stays the same across pages; otherwise they say lackey or nothing. The Lantern Guild itself is existing canon (content/npcs/lantern_fixer.js). The Guild's lackey speech is NOT a catchphrase:
// "ey, baws" is used once, at the end of lost_taken.
(function () {
    const page = (id, text, next) => FS.scene(id, { text: text, choices: [{ text: "Continue", next: next }] });
    const nothing = ["Your fingers turn up only a broken button and a drift of damp lint.", "You find a tangle of frayed cord and a smooth grey stone, and nothing else.", "Your hands come out empty, and smellier than they went in.", "A worn leather strap, a pebble, a bent nail; nothing anyone would want.", "You come up with a sleeve full of cold water, and nothing else."];
    const coins = ["Your fingers close on a handful of dull little coins, sticky with dock grime.", "A clink, and a few bent bits of coin roll out of a boot into your palm.", "You uncover a small cache of mixed coin, tucked into the fold of a coat.", "A few coins, some of them green with age, come loose and drop into your hand."];
    const rush = " A hot little rush goes through you, like a pat on the head from somebody you wanted to impress.";
    // dig(tag, n, c, g, u, amounts): the hidden find roll for one dig. n / c / g = the weight of each nothing / coin / good line; u = the weight of the urge (0 = none).
    const dig = (tag, n, c, g, u, amounts) => {
        const out = [];
        nothing.forEach((t, i) => out.push({ id: "dig_nothing_" + i + "_" + tag, w: n, text: t }));
        coins.forEach((t, i) => out.push({ id: "dig_coin_" + i + "_" + tag, w: c, text: t + (tag > "1" ? rush : ""), fx: [{ k: "coin", n: amounts[i], exact: true }] }));
        out.push({ id: "dig_purse_" + tag, w: g, text: "Wrapped in a sock at the toe of a boot is a small purse, and it's heavy: a couple of dozen coin, with somebody's name inked inside, mostly rubbed away." + (tag > "1" ? rush : ""), fx: [{ k: "coin", n: 24, exact: true }] });
        out.push({ id: "dig_ration_" + tag, w: g, text: "Under the crate lid, sealed in waxed cloth, is a salt-fish ration, somebody's dinner. The cloth's dry, and the fish is only slightly alarming." + (tag > "1" ? rush : ""), fx: [{ k: "item", id: "healing_ration" }] });
        out.push({ id: "dig_charm", w: g, unique: true, text: "A knot of red thread wound tight round a chip of bone slides out of a coat pocket and into your hand. It hums faintly, like a held breath. Some runner's lucky charm, left behind, or lost." + (tag > "1" ? rush : ""), fx: [{ k: "item", id: "ward_charm" }] });
        if (u) {
            const urge = "There's always one more corner of something further down, and your hand's already reaching for it.";
            out.push({ id: "dig_urge_" + tag, w: u, cond: { notItem: "ward_charm" }, text: urge, next: "lost_taken" });
            out.push({ id: "dig_urge_charm_" + tag, w: Math.max(1, Math.floor(u / 2)), cond: { item: "ward_charm" }, text: urge, next: "lost_taken" });
        }
        return out;
    };
    // The body drift: one TF step per dig, from dig 3. Exactly one outcome is eligible (by species flag).
    const drift = which => [{ k: "roll", list: [
        { id: "drift_goblin_" + which, w: 1, cond: { flag: "lackey_goblin" }, fx: [{ k: "tfPart", slot: which === 3 ? "head" : "arms", id: "goblin" }] },
        { id: "drift_rat_" + which, w: 1, cond: { flag: "lackey_rat" }, fx: [{ k: "tfPart", slot: which === 3 ? "head" : "tail", id: "rat" }] },
        { id: "drift_otter_" + which, w: 1, cond: { flag: "lackey_otter" }, fx: [{ k: "tfPart", slot: which === 3 ? "head" : "tail", id: "otter" }] }
    ] }];

    FS.event("p_lost_property", { r: "local", w: 3, at: "perryn", area: "underdock", blurb: "A heap of Lantern Guild castoffs.", warn: "badend", title: "Lost Property", h: 1,
        text: `Under the bridges of the Underdock, where the water laps at the planks and the light comes down in slats from the road above, somebody has shoved a heap of belongings against a wet piling: patched coats, a single boot, a crate lid full of loose buttons, and a dozen caps with a little lamp stitched on the front in crude red thread. It's lost property, of a sort; the Lantern Guild's runners drop things when they're sent off in a hurry, or get relieved of them, and nobody ever comes back for what's been dropped. Some say nobody wants it. Some say the heap's never quite empty. A corner of oilcloth is showing near the bottom.`,
        fx: [{ k: "unflag", f: "lackey_goblin" }, { k: "unflag", f: "lackey_rat" }, { k: "unflag", f: "lackey_otter" },
             { k: "roll", list: [{ id: "sp_goblin", w: 1, fx: [{ k: "flag", f: "lackey_goblin" }] }, { id: "sp_rat", w: 1, fx: [{ k: "flag", f: "lackey_rat" }] }, { id: "sp_otter", w: 1, fx: [{ k: "flag", f: "lackey_otter" }] }] }],
        choices: [
            { text: "Dig through the heap.", h: 1, next: "lost_dig1" },
            { text: "Leave it be.", decline: true }
        ] });

    FS.scene("lost_dig1", { text: `You crouch at the heap and start pulling things out of it: a patched coat, a boot with no mate, a fistful of loose buttons, a cap with a lamp stitched on the front. It all smells of wet wool and old wood and a long time spent under a bridge. Your hand finds the next layer down, and the next.`,
        fx: [{ k: "roll", list: dig("1", 2, 2, 1, 0, [3, 4, 5, 6]) }],
        choices: [{ text: "Keep digging.", h: 1, next: "lost_dig2" }, { text: "That's enough.", decline: true }] });

    FS.scene("lost_dig2", { text: `You've been at it a while when you notice your [hands] have started sorting the buttons into little piles by size, all on their own, neat as a shop counter. You stop them. They start again. "Bollocks," you hear yourself mutter, in a voice a bit rougher than yours. You could stop any time. It's just that there's that corner of oilcloth, and it's right there, and whatever's under it is going to feel so good to find...`,
        fx: [{ k: "roll", list: dig("2", 2, 2, 1, 0, [4, 5, 6, 8]) }],
        choices: [{ text: "Keep digging.", h: 1, next: "lost_dig3" }, { text: "That's enough.", decline: true }] });

    FS.scene("lost_dig3", { text: `[if flag:lackey_goblin]You're weighing everything. Each coat's heft, each button's shine, a price in your head before it's out of the pile: that's two coppers, that's scrap, that's worth a stabbing. Your mouth keeps twitching as if it's counting coins. [/if][if flag:lackey_rat]Your nose won't keep still. Every drip, every creak, every skitter in the pilings has a bright edge to it, and you want to shove your face in every gap and find out what's in there. You're sniffing the coats. You're sniffing the boot. You can't remember deciding to. [/if][if flag:lackey_otter]You can't keep quiet. You're chattering at the heap under your breath, flipping boots and rolling coats, bouncing on the planks, dying to fetch something to somebody, to be told you're good. [/if]Every find sets off that hot little throb[if cock] at the base of your cock[/if][if pussy] deep in your pussy[/if], and you want the next one so badly your hands are shaking. The digging doesn't feel like something you're choosing any more.`,
        fx: drift(3).concat([{ k: "roll", list: dig("3", 2, 2, 1, 4, [6, 8, 9, 11]) }]),
        choices: [{ text: "Keep digging.", h: 1, next: "lost_dig4" }, { text: "That's enough.", decline: true }] });

    FS.scene("lost_dig4", { text: `[if flag:lackey_goblin]Your [face] has set into a squint and a sneer you've never worn, and a little growl of satisfaction rattles in your throat every time something shiny comes out of the muck. Your [hands] are quick, quicker than they've ever been, picking and weighing and flicking; you couldn't say what you've pulled out in the last hour, only that it's all in your pockets. [/if][if flag:lackey_rat]Your [face] is pressed into the pile, snuffling, and every few seconds a little pleased squeak comes out of you that you didn't make. Every rustle is a message and every smell a story, and you sort the heap by sound and scent, and you're not sure when the sorting stopped being yours. [/if][if flag:lackey_otter]Your [face] is split in a wet, goofy grin, and you're making happy little chirps without noticing. You're sliding on the planks, rolling, flopping from one end of the heap to the other; everything you touch has to be fetched and stacked and brought to somebody who'll say good lackey. [/if]Your hips are rocking against the wood as you dig[if cock], your cock dragging a wet line along a plank[/if][if pussy], your pussy clenching on nothing every time you reach[/if]. Your thoughts have gone short. More. Next one. More. You're not sure you could stop a fifth time.`,
        fx: drift(4).concat([{ k: "roll", list: dig("4", 1, 2, 1, 8, [8, 10, 12, 14]) }]),
        choices: [{ text: "Keep digging.", h: 1, next: "lost_taken" }, { text: "That's enough.", decline: true }] });

    // The urge has you. No choice from here, page by page: the crew finds you, three days as their lackey, then the rescuer gate (free the first time; the TF steps you have stay either way).
    page("lost_taken",
        `You reach for one more thing, and then another, and then you're not reaching for anything; your hands are just going. You dig past the bottom of the heap and into the planks themselves, nails splitting, splinters under the skin, drool swinging off your chin, panting like a dog that's found the best bone in the world. Something low and warm in you keeps pulling the string, and you've never wanted anything as much as you want to keep digging.

A pair of boots stops in front of you. "Look what the tide dragged up," says a voice like a rusty hinge, and a goblin woman crouches down, grinning with every one of her yellow teeth. "Dug yourself right down to the good bit, didn't you? Aw, look at that face. Nobody home. That's all right, love, we'll find you something to do."

She slaps a cap on your head, oily and sour and a size too small, with a little lamp stitched on the front, and a hot rush goes through you from the scalp down[if cock], straight to your cock, which stiffens against the planks[/if][if pussy], straight to your pussy, which goes slick and tight[/if].

"Say it, then. Say you're ours."

"Yes, boss," you hear yourself say, in a voice that isn't quite yours, and then, because it's the next thing your mouth has ready: "Ey, baws... whatever you want."

"Good." She pats the cap down on your head, hard enough to rock you. "You're [if flag:lackey_rat]Runt[/if][if flag:lackey_goblin]Scraps[/if][if flag:lackey_otter]Scraps[/if] now. Don't you forget it."`,
        "lost_days1");

    page("lost_days1",
        `[if flag:lackey_goblin]The first two days you're the crew's counter and sneak. "FOUR crates, you useless sod, I said four!" The goblin woman cuffs you round the ear when you come back with three, then pats your cheek and tells you you can do better, can't you? You can. You count crates, coins, who's got what in which pocket, and you squeeze under doors and through gaps to lift ledgers off the sleeping, and each time there's the little jolt of reward. The other goons shove you around for fun. A big rat-man uses your shoulders as a step to reach a shelf. An otter-woman pinches your [ass] as you pass. "Look, he's gone pink!" "Back to work, [if flag:lackey_rat]Runt[/if][if flag:lackey_goblin]Scraps[/if][if flag:lackey_otter]Scraps[/if]," the goblin woman laughs. "And wipe that drool, you look happy." You do.[/if][if flag:lackey_rat]The first two days you're the crew's ears. The big rat-man shoves you flat under a doorframe. "Ears up, mouth shut." You lie there for hours, quivering, hearing everything, and when you crawl out and babble it all back, he scratches the back of your head and you nearly melt. Then you're the mule. "Up the stairs, lackey, come on, I ain't carrying that." He puts a boot on your back and a crate on top of that, and you haul it up forty steps with the otter-woman skipping alongside, poking you with a stick and shrieking "Giddy-up!" Somebody slaps your [ass]. Everybody laughs. You're laughing too.[/if][if flag:lackey_otter]The first two days you're the runner who can't sit still. The otter-woman tosses you three greasy spanners to juggle and laughs herself sick when you drop two. "Use your face, slippery!" You run parcels, get lost, get found, dive headfirst into a fish barrel on a dare and come up spluttering and beaming while the crew cheer. The goblin woman sends you out with a list, you lose it, you fetch the right things anyway, and every time you get a "good lackey" and a hand ruffling your [face] that nearly makes you squeal. "Next time bring the lid too," the big rat-man grumbles, cuffing you. You'd bring the whole pier.[/if]`,
        "lost_days2");

    FS.scene("lost_days2", {
        text: `[if flag:lackey_goblin]On the third night the crew's drunk, loud, and in a mood. "Come on, [if flag:lackey_rat]Runt[/if][if flag:lackey_goblin]Scraps[/if][if flag:lackey_otter]Scraps[/if], do your trick!" The goblin woman flicks a coin at your [face] and you catch it in your mouth, to a roar, and then you're up on the table doing the dance they taught you, hips jerking, grinning like an idiot, while they bang their mugs. "Lick the big lad's boot!" somebody yells, and you do, down on your knees, eager, because the cheering makes your head swim. The goblin woman wraps a fist in the cap and tips your face up. "Who's a good lackey?" You are. She scratches under your chin, and you cum right there on the boards[if cock], jerking and spilling over the floor[/if][if pussy], shuddering, clenched and soaked[/if], to a storm of whoops and jeers. "Look at [him]! Spent!" "Mop it up, lackey!" You do, with the cap.[/if][if flag:lackey_rat]On the third night the big rat-man puts his feet up on you like a bench and the whole crew eats off the table above, dropping scraps down for you to nose out of the dirt. "Good mule," he says, grinding a heel into the small of your back, and the otter-woman crouches down and scratches the back of your head with a fish-greasy hand, over and over, until your [legs] give out and you cum against the floor[if cock], soaking the boards[/if][if pussy], clenching and gushing[/if]. "HAH! Look at Runt!" The whole table roars, and bangs cups, and somebody throws you a fish head. You grin, and eat it. Best night ever.[/if][if flag:lackey_otter]On the third night the otter-woman tips a whole bucket of eels out across the floor and dares you to catch one with your mouth. You dive, splash, squeal, the crew screaming with laughter as the eels writhe over you, and you come up with one thrashing in your mouth. She pours the rest of the bucket over your head and everybody cheers. "Our star!" The goblin woman hauls you up by the cap. "Good lackey." She doesn't have to do anything else; the words are enough, and you cum, shaking, in front of everyone[if cock], spurting across the wet boards[/if][if pussy], soaking yourself through[/if]. They toss eel-guts at you and chant your name, which is [if flag:lackey_rat]Runt[/if][if flag:lackey_goblin]Scraps[/if][if flag:lackey_otter]Scraps[/if] now.[/if]`,
        choices: [{ text: "Continue", fx: [{ k: "badEnd", id: "guild_lackey" }] }] });

    FS.strangerLine("lost_rescued",
        `On the fourth morning you're flat on the planks under a cart, cap pulled low, fishing for a dropped cog, when a long white shadow slides across the boards and a hand lifts the cap off your head.`,
        "stranger_lost");
    FS.strangerScene("stranger_lost", {
        tail: `The cap's gone, and the crew's voices went with it, and your head's your own again. The digging left its marks, though; you'll be sorting things by size in your sleep for a week.`,
        fx: [{ k: "unflag", f: "lackey_goblin" }, { k: "unflag", f: "lackey_rat" }, { k: "unflag", f: "lackey_otter" }] });
})();
