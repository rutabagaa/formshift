// [proposal] The Herd Bull's end (content/enemies/herd_bull.js, the_herd roll). The scene plays in the log first; the continuation (more: "herd_more1") is milking and the bull a season later. Hollis Farm and Ma Hollis are existing canon (the name is still a placeholder in LORE).
// The farmhands and the other cowgirls are text-only and unnamed (the cow-name pool is the player's, so none are reused). No penetration of the player: the bull mounts and rubs. Every player-body detail is a tag or an [if].
FS.badEnd("herd", { title: "Part of the Herd", more: "herd_more1", text: `You stay in the mud. The Herd Bull's weight is still on you, black and hot and heavy, and when he finally shifts, you hear yourself make a long, wet, grateful sound that you'd have been ashamed of a month ago. He rumbles. It's the nearest thing to a laugh he has.

The farmhands come over the fence in a clatter of boots, and nobody's in a hurry. One lifts your chin and buckles a thick leather collar round your throat, with a cowbell hung from the front, and the first *clonk* goes through you like a dinner gong. Another punches a numbered tag through your ear, quick and neat. A third holds up a brass nose ring, still warm from the forge, and you lean into it. [if breasts]The nipple rings come last, a matched pair, pinched through and clicked shut while you gasp and push your [chest] up into their hands. [/if]"Look at that," says one of them. "Not a flicker. Barely needed the pliers."

Ma Hollis comes down off the porch, big and soft and bossy, wiping her hands on her apron. She crouches and cups your face in one huge palm, and tuts like you've tracked mud across her floor. "Look at the state of you, [name]. You came here with nowhere to be, and now look at you. Eat up." A bucket of warm, sweet mash gets set under your nose. You eat it face-first, and the bell clonks every time you swallow. "That's it. That's my sweet thing. You're home now."

The Herd Bull lowers his horned head until his hot breath is in your hair. "Mine," he says, one word, a rumble you feel in your teeth. You push back against his chest, and the bell rings.

You don't remember Pencreak. You don't miss it.` });

(function () {
    const page = (id, text, next) => FS.scene(id, { text: text, choices: [{ text: "Continue", next: next }] });

    page("herd_more1",
        `Dawn on the farm is a clatter of buckets and a long, loud chorus of lowing, and you're on your feet in your stall before anyone calls you, with the bell already ringing. The collar's gone soft round your throat. The ring's stopped itching.

The milking shed is a long low barn with a stall for every cow and a rail down the middle. Ma Hollis goes down the row at a trot with a bucket in each fist, handing out mash and orders. "Eat up, all of you. Hold still. Don't kick the pail, I SAW that."

"It was the other cow," says the big cowgirl in the next stall.

"It's always the other cow, dear."

She gets to you last, the way she always does, and sets down her buckets. "Morning, sweet thing. Let's see how you're doing." She fits the cups with the care of someone who's done it a thousand times. [if breasts]Her warm hands cup your [bustadj] breasts, and the rings clink as she slips a cup over each, one, then the other, and the pump starts up with a sucking, steady hum. The first pulse of milk hits the pail, *tsss*, and then another. [/if][if cock]There's a clear cup for your [cockadj] cock, too, and when the pump catches it pulls at you in slow, deep strokes, and you moan into the straw. [/if]Your knees give, and she props you up with a hip.

"Full pail," she says, when it's over, and scratches behind your ear tag. "You're my best, you know that? Don't tell the others."

"We heard," says the big cowgirl in the next stall.`,
        "herd_more2");

    page("herd_more2",
        `By evening the whole shed knows he's coming. The lowing drops away, the bells go still, and every cow in the row turns to face the rail with her eyes down. You do too. You didn't decide to.[if tailed] Your [tail] lifts without being asked.[/if]

Hooves, slow and heavy, down the aisle. *THUD.* *THUD.* The Herd Bull walks past three cows without looking at them, and stops behind you.

"Stay," he says. It isn't a request. His breath hits the back of your neck, hot as a forge, and the bell starts chiming before he's touched you, because you're shaking.

Then his weight comes down. He mounts you the way he does everything, all at once, a black wall of heat and muscle pressing you into the rail with his chest on your back and his forearms locked over yours. His cock slides up the cleft of your [ass], thick and slick and hot, dragging in long, hard, claiming strokes that leave a wet trail up the small of your back. Every shove rocks the rail, and the bell goes *CLONK-CLONK-CLONK*, loud as a church tower, and from the stalls on either side the other cows start to low along with it, slow and fond. [if cock]Your [cockadj] cock bumps and drags against the rail, leaking. [/if][if pussy]Your pussy drips onto the straw. [/if]You push back into him, begging with your hips, and hear yourself say, "Please... please..."

He cums first, with a snort and a bellow that shakes the roof beams, and the heat of it pours up your back in thick, pumping pulses. That does it. You cum with a long, helpless low of your own[if cock], spurting against the rail[/if][if pussy], clenching on nothing[/if][if breasts], milk running down from your rings into the straw[/if].`,
        "herd_more3");

    FS.scene("herd_more3", {
        text: `Afterwards the shed goes back to being a shed. The bull walks off down the aisle, unhurried, and the bells start up again one by one. Ma Hollis comes round with a warm rag and a fork of clean straw. "There," she says, wiping you down, and tucks the straw in round your legs. "Eat your supper, sweet thing, all of it. Big day tomorrow."

"It's always a big day," says the big cowgirl in the next stall, from the dark.

"Hush, dear."

"Does he ever say anything else?" asks a younger cowgirl across the aisle.

"He said 'stay'," you hear yourself say. "It was nice."

"He says that to everyone."

"Not like that," says somebody down the row, and the whole shed laughs.

The bell goes quiet. Somebody starts to snore. You haven't thought about the ship in weeks.` });
})();
