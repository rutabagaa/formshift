// [proposal] The shark-man's wager (content/events/tsuzumi/t_shark_wager.js). A loud, explicit vore bad end; the swallow, the belly and the Struggle / Give in beat are in the pages before it. No penetration, so no capacity tags.
// The flag shark_struggled is set if you struggled (it adds a line). Loud furry-fiction register; the shark has his own voice; the porter stays formal.
FS.badEnd("shark_belly", { title: "A Deal Is a Deal", rescue: "shark_belly_rescued", more: "shark_more1", text: `Hours go by, and you lose count of them. The gut doesn't let go of you, and you stop wanting it to.

He's in no hurry at all. You hear him through the walls, bellowing for more wine, roaring through a story about the one that got away, hammering the table until the whole dark jolts, and every laugh squeezes you tighter. You cum on the next one, hard[if cock], pumped out into the slosh by a fist of hot slick muscle[/if][if pussy], grinding against that thick warm fold[/if], and again on the one after, and the walls take every drop and keep kneading. The edges of you go soft. Warm. Slow. You quit reaching for the way out, and quit listening for it.[if flag:shark_struggled] All that kicking only made it better for him; you hear him tell the porter so, slapping his belly. "Squirmers are the best, I'm telling you, they get the juices going!"[/if]

Somewhere past midnight he lets out a belch, long and happy and rolling, that shakes you from end to end. "AAAH... that," says the shark-man, "was the best meal I've had in weeks." The porter says something dry and polite. The shark-man laughs, and the laugh is the last thing you notice.

By morning he's asleep at the end of the veranda with one hand resting on the swell of his belly, and you're part of him now.` });

// The continuation (more: "shark_more1"): days later, pages. [proposal] No new names: he stays "the shark-man"; the porter keeps one formal line. No penetration of the player; the player's body comes only through tags and [if]s.
(function () {
    const page = (id, text, next) => FS.scene(id, { text: text, choices: [{ text: "Continue", next: next }] });

    page("shark_more1",
        `You stopped counting a while ago. The wine comes down in warm sloshes whenever he remembers to drink, and the walls take it in, and take you in with it. The chewing is gone. What's left is a slow, wet, constant squeeze, like being held in a fist that has nowhere better to be.

Today he's got company. Voices come through the flesh, muffled and slurred: three or four sailors off the evening boat, by the sound of it. "Go on," says one. "Give it a knock."

"Gently," says the shark-man, and doesn't mean it. *THUMP.* The wall slams into your [chest] and the whole dark rings like a bell. "HAH! Hear that? Still in there. Still wriggling, the little sod."

"Get off. You ate somebody?"

"Won the bet fair, ate the prize fair. Ask the porter. PORTER!"

"It is as the honoured guest says," comes a small, dry voice from very far away. "The lanterns are due to be lit."

"Bugger the lanterns! Watch this." *BLORP.* He pounds out a rhythm on his gut, and the wine heaves, and you heave with it, pressed against hot slick muscle on one side and squashed down into it on the other. [if cock]Your [cockadj] cock gets dragged through a clasp of wall with every slap, and it's stiff before you've noticed. [/if][if pussy]A thick fold grinds against your pussy with every slap. [/if]The sailors howl and start betting on how long you'll keep it up.

"Not much fight left, mind," the shark-man says, and pats the dome, almost fond. "Gone soft on me. Best way."`,
        "shark_more2");

    page("shark_more2",
        `The sailors leave. You know it from the quiet, and from the creak of the cushions as the shark-man shoves himself back and spreads his legs. "Right, you," he says, low and gravelly. "I know you're awake. I can feel you doing the thing."

You don't know what thing. The walls do. They roll on their own, top to bottom, slow, and you roll with them.

"THAT thing! Fuck me, that's good." A hand slaps the swell right over you. The other goes somewhere out of sight, and a rhythm starts up outside, wet and quick, *shk-shk-shk-shk*, and the walls clench in time with it: a tight pulse that grips, and drags, and lets go. "Squeeze. Squeeze, you greedy little shit. Tell me you like it in there."

You can't tell him anything. He doesn't need you to. His breath goes ragged and his voice goes up, and every stroke jolts through the chamber until you're thrown from wall to wall. "I'm gonna... I'm gonna... fuck, you BEAUTY..."

He cums with a roar that rolls round the dark like a cannon, and the whole gut slams in around you at once, *SCHLORP*, pinning you flat and milking you through every pulse of his. You cum with him, hard, with nowhere to put it. [if cock]Your [cockadj] cock empties into the slosh in long, helpless spurts. [/if][if pussy]Your pussy clamps on nothing and flutters, soaked, while the wall grinds it through to the end. [/if][if balls]The walls roll over your [ballsadj] [ballobj] until they're wrung dry. [/if]When it's over, you hang there, limp.

"FUCK," says the shark-man, to the sky. He's laughing, out of breath. "Best. Dinner. Ever."`,
        "shark_more3");

    FS.scene("shark_more3", {
        text: `Afterwards the belly goes slow and soft. The squeeze eases to a long, even pulse, in time with the heartbeat that booms through everything: *THUD*... *THUD*... You've been counting it for days. At some point your own stopped, or it matches his now, and you can't tell the difference.

You try to think of your name. It's there, but it won't hold still; it slides off into the warm like everything else. When you press a [hand] to the wall, you can't tell which of you is pushing. The wine laps at your [chest]. The dark is warm and full and the same everywhere, and there's no edge to you in it any more.

"Mmm." The shark-man pats his belly, once, twice, a big lazy slap right over you. "Night, squirt. Same again tomorrow, yeah?"

You'd say yes if you had a mouth that wasn't his. He belches, long and happy, and starts to snore. The swell rises and falls. You rise and fall with it.` });
})();
