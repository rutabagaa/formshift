// [proposal] The Lantern Guild's heap (content/events/perryn/p_lost_property.js). The species comes from the flags lackey_goblin / lackey_rat / lackey_otter. Loud furry-fiction register; the crew are unnamed.
// The continuation (more: "lackey_more1") is a payday night a month or two on. No penetration of the player; the crew use the player's mouth, back and lap. The nickname is tied to the species flag, as in the events.
FS.badEnd("guild_lackey", { rescue: "lost_rescued", more: "lackey_more1", title: "Good Lackey", text: `Weeks go by, and nobody counts them. You sleep on a bench by the wall under a stained tarp, with your cap on a nail above you, and you don't need it any more. Everyone knows what you are.

You fetch drinks, haul crates, and let them pinch your [ass] on your way past. The goblin woman spits near your [foot] for the fun of it. The big rat-man uses your back as a footrest without even looking down. The otter-woman tips a bucket of bilge over your head and runs off cackling, and you don't mind; you like the scratches, and the names, and the way the crew's voices go warm when you do something right. [if flag:lackey_goblin]You count broken screws for hours, giggling when they roll, and you've never been so good at sums.[/if][if flag:lackey_rat]You nap in the drains with your ears pricked, twitching at every squeak, and you've never been so useful.[/if][if flag:lackey_otter]You dive into every spill with a happy yelp, and you've never been so popular.[/if]

You stopped thinking about your old name a while ago; these days you answer to [if flag:lackey_rat]Runt[/if][if flag:lackey_goblin]Scraps[/if][if flag:lackey_otter]Scraps[/if], and you come running when they shout it. Nobody here has asked for the old one.` });

(function () {
    const page = (id, text, next) => FS.scene(id, { text: text, choices: [{ text: "Continue", next: next }] });
    const NICK = "[if flag:lackey_rat]Runt[/if][if flag:lackey_goblin]Scraps[/if][if flag:lackey_otter]Scraps[/if]";

    page("lackey_more1",
        `You hear them before you see them: boots on the planks, a shriek of laughter, and the goblin woman's voice like a rusty hinge, coming down the steps ahead of her. Payday.

You're ready. The floor's swept, the cups are out, and you're kneeling by the door with the bucket[if tailed], your [tail] thumping the planks[/if].[if flag:lackey_goblin] You've counted the haul twice by eye before anyone's put it down, and you know which purse is light.[/if][if flag:lackey_rat] Your nose has already told you what's in every purse, and which one the otter-woman's been sitting on.[/if][if flag:lackey_otter] You're bouncing on your toes with a jug in each [hand], and you've spilled most of both.[/if]

"Would you look at that," says the goblin woman, hands on her hips. "Floor's clean, cups are out, and nobody had to tell ${NICK} twice. Told you I'd get something useful out of that heap."

The big rat-man drops onto the bench like a sack of grain and sticks out a boot. "Mm. Foot." You're already unlacing it. He groans when it comes off, long and deep, and puts the bare foot in your lap. "Slow, now. Slow."

"FOUR purses, a hat, and a goose!" The otter-woman slams a sack down on the table, and it hisses. "The goose is alive! It hates everybody! Look, it's looking at you!"

"Don't let it out," says the goblin woman. She turns and straightens the cap on your head, hard enough to rock you. "There. Crooked all day, I bet. Good lackey."

The words land like a warm hand down your spine. [if cock]Your [cockadj] cock gives a hard, hopeful twitch. [/if][if pussy]Your pussy clenches on nothing. [/if]"Aw, look at your face," says the otter-woman. "You're glowing."`,
        "lackey_more2");

    page("lackey_more2",
        `Later, the cups are empty and the crew's loud. "Right," says the goblin woman, dropping onto the pile of cushions with her tunic hiked up. "Pay the earner. Come here, ${NICK}. Knees. Face up."

You get under her before she's finished talking. She settles her weight down on your face, hot and musky and already wet, and takes a fistful of the cap to steer. "Tongue out. Flatter. FLATTER. Mm, there, there, that's it... look at that, a natural."

"Better than the barmaid," the rat-man says from somewhere above, with a yawn. His boot's back on you, a heavy heel planted between your shoulder blades, and he's tipping ale down his throat as if you were a table. "Never spills, neither."

"MY turn after!" The otter-woman drops across your hips, thighs spread, and starts grinding on [if cock]your [cockadj] cock, hot and wet, rocking her rear along it, quick and sloppy and shrieking with every slide[else]your hip, quick and sloppy and shrieking with every roll[/if]. "You're HUMMING! Do it again! Do it again!"

You do. The goblin woman's thighs clamp around your ears. "Don't you dare stop. Don't you... hhh... yes, yes, YES." She cums hard, hot and slick over your mouth and chin, and you swallow it, because she told you to, and because the taste goes straight to your head.

"Good lackey," she pants, and pats the cap. "Good, good lackey."

That does it. There's no hand on you; there's only the words. You cum with a long, helpless clench through the whole of you[if cock], your [cockadj] cock jerking against the otter-woman's thigh and spilling again and again[/if][if pussy], your pussy soaking the cushions under you[/if][if tailed], your [tail] lashing the boards[/if], and the whole crew roars.

"You're CUMMING!" the otter-woman shrieks. "Somebody get a cup!"

"Mop it up after," says the rat-man, and takes a pull of ale. "Lackey's job."`,
        "lackey_more3");

    FS.scene("lackey_more3", {
        text: `The crew sleeps where it drops: the otter-woman face-down in a puddle of ale, the rat-man across two crates with one boot still on, the goblin woman curled into the cushions with the goose's sack for a pillow. The goose watches you from the corner.

You don't sleep yet. You mop the boards, stack the cups, count the purses twice, and put them back exactly how they were. Then you crawl onto the bench under the stained tarp, hang the cap on its nail, and lie there with your [hands] folded and your whole body still humming.

Morning comes in through the slats. A boot nudges your ribs. "Up," says the goblin woman, rough and bleary, one eye open. "Goose needs feeding, floor needs doing, and I want my tea." She pauses. "Good lackey."

You're already on your feet.` });
})();
