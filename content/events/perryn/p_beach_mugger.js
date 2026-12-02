// Perryn Beach: a polite mugging. Pay him, talk him down (charm), buy him off with a lewd favour (optional, size-aware), or fight (rat_mugger).
FS.event("p_beach_mugger", { r: "local", at: "perryn", area: "beach", time: ["afternoon", "evening"], npc: "rat_mugger", h: 1,
    blurb: "A rat-man steps out from behind a boat.", title: "A Polite Mugging",
    text: `A rat-man steps out from behind an upturned fishing boat with a thin knife in one hand and a cap in the other, and it takes you a moment to notice that the cap is held out for coins. "Good afternoon," he says, and the words come out rather fast. "I am so sorry to trouble you. I am collecting a small donation for the Beach Preservation Society. It is voluntary, in a sense. Ten coin would do."[if smaller_than_npc] He glances up at you and adds, quickly, "Eight, to a person of your standing."[/if]`,
    choices: [
      { text: "Pay him (10 coin)", cond: { coinGte: 10 }, why: "You haven't the coin.", fx: [{ k: "coin", n: -10 }], next: "rat_mugger_paid" },
      { text: "\"I'll make it worth your while instead.\"", cond: { notBlocked: "relieve" }, ifUnmet: "hide", next: "rat_mugger_payoff" },
      { text: "\"Put that away. We both know you won't use it.\"", check: { stat: "charm", dc: 60 },
        pass: { text: `He looks at the knife, then at you, and his shoulders slump. "No, I wouldn't, would I." He tucks it away with a shamefaced smile. "I am not very good at this. Have a pleasant afternoon." He hurries off with his tail low, and you hear him muttering all the way up the beach.`, xp: 5 },
        fail: { text: `He bristles, deeply wounded, and the knife comes back up, shaking a little. "That is quite rude, you know. I have feelings. The price is twenty now."`, next: "rat_mugger_double" } },
      { text: "Fight him", fx: [{ k: "combat", enemy: "rat_mugger" }] }
    ] });

FS.scene("rat_mugger_paid", { npc: "rat_mugger", text: `He counts the coins twice, bobs a little bow, and tips you his cap. "Thank you, thank you. The Society is grateful, and so am I. Do mind the third plank on the quay, it is loose." He is gone around the boat before you can ask whether the Society exists.` });

FS.scene("rat_mugger_double", { npc: "rat_mugger", text: `He holds out the cap again, ears flat, and waits with an expression of great and wounded dignity.`,
    choices: [
      { text: "Pay him (20 coin)", cond: { coinGte: 20 }, why: "You haven't the coin.", fx: [{ k: "coin", n: -20 }], next: "rat_mugger_paid" },
      { text: "Fight him", fx: [{ k: "combat", enemy: "rat_mugger" }] }
    ] });

FS.scene("rat_mugger_payoff", { npc: "rat_mugger", text: `His whiskers go still. "I beg your pardon?" Then he understands, and his ears swing forward, and the knife goes quietly back into his coat. "Well. That is a much better offer than ten coin. I am entirely at your disposal. Tell me how you would like it, and I shall do my best."[if smaller_than_npc] He looks you over from top to bottom, and swallows.[/if]`,
    choices: [
      { text: "Let him use his mouth", fx: [{ k: "lust", n: -40 }], next: "rat_mugger_mouth" },
      { text: "\"Use my rear.\"", cond: { notBlocked: "relieve", fits: "ass" }, ifUnmet: "hide", fx: [{ k: "lust", n: -60 }], next: "rat_mugger_ass" },
      { text: "\"Use my rear. It will be a stretch.\"", cond: { notBlocked: "relieve", fitsStretch: "ass", tooBig: "ass" }, ifUnmet: "hide", fx: [{ k: "stretch", n: 2, hole: "ass" }, { k: "lust", n: -60 }], next: "rat_mugger_ass" },
      { text: "\"I do not think you will fit. Find another way.\"", cond: { notBlocked: "relieve", tooBig: "ass" }, ifUnmet: "hide", fx: [{ k: "lust", n: -30 }], next: "rat_mugger_wontfit" },
      { text: "\"On second thought, here is ten coin.\"", cond: { coinGte: 10 }, ifUnmet: "hide", fx: [{ k: "coin", n: -10 }], next: "rat_mugger_paid" }
    ] });

FS.scene("rat_mugger_mouth", { npc: "rat_mugger", text: `He is on his knees at once, fussy and eager, and his nimble paws work you out of whatever is in the way. His mouth is small and hot and very quick; he works at you with a rat's single-minded attention, tongue darting, nose twitching, tail thumping the shingle behind him in time. [if cock]Your [cockadj] cock fills his mouth, and he takes all he can and pumps the rest with his fist.[else][if pussy]He parts your [pussy] with careful paws and goes at it with enthusiasm, whiskers brushing your thighs.[else]He finds the places you like and works them with unexpected skill.[/if][/if] When you cum, he makes a muffled, delighted noise, and keeps going until you push him gently off. "I will put this down as paid in full," he says, hoarse and glowing.` });

FS.scene("rat_mugger_ass", { npc: "rat_mugger", text: `He is very careful, and very polite about it, and asks twice if you are ready before he does anything at all. His cock is a slim, quick thing, pink and eager, and it slides in with only a little persuasion.[if toobig:ass] He is somewhat more than you were built for after all, and he stops, nose twitching, and then goes on in short, shallow pushes until you open for him, stretched.[else] He fits you comfortably, [aloose], and he lets out a high, delighted squeak.[/if][if tailed] He keeps well clear of your [tail], and apologises to it.[/if] He thrusts in quick little bursts, clutching your hips with both paws, and when he cums it is with a shudder and a stammered apology. "Sorry! So sorry. That was very quick." He pats your back, flushed to the tips of his ears, and tucks his cap under his arm. "We are square."` }); // lint-ok: paws

FS.scene("rat_mugger_wontfit", { npc: "rat_mugger", text: `He looks, and looks again, and winces. "Ah. I see. No, I would not like to be responsible for that." He is not dismayed, only thoughtful, and a moment later his small paws are at your hips and his mouth is on you instead, thorough and enthusiastic, until you cum. Then he sits back, dabs his whiskers, and strokes himself off beside you, quick and apologetic, with a little squeak at the end. "Will that do?"` });
