// Perryn Beach: a ratfolk mugger. Polite, nervous, and quick. Placeholder numbers; mechanics are Dev's.
FS.card("Rat Cosh Swing", { core: "Physical", replaces: "Strike", fx: [{ k: "dmg", n: 9 }], text: "Deal 9 damage." });
FS.card("Rat Dirty Grin", { core: "Trick", replaces: "Flirt", fx: [{ k: "lust", n: 8 }], text: "Apply 8 lust." });
FS.card("Rat Lunge", { core: "Physical", tele: true, cd: 3, fx: [{ k: "dmg", n: 14 }], text: "Deal 14 damage. Wound up a turn ahead. Cooldown 3." });
FS.enemy("rat_mugger", { name: "Rat Mugger", species: "rat", archetype: "nervous footpad", hp: 30, reason: "none",
    body: { form: "rat", sex: "m", pro: "he", height: 150, coin: 14 },
    tags: ["rat"], kinkTags: ["swallowable", "suggestible", "sweaty"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 30, resist: 0, likes: ["small"], dislikes: [], note: "Likes them small. Quick to lose his head over a kind word." },
    desc: `A wiry, twitchy rat-man in a patched brown coat, with a big pair of ears, a nervous pink nose, and a thin knife he holds very carefully, as though he were afraid of dropping it. He talks fast, and he apologises as he goes, and his tail lashes the shingle behind him in quick little arcs.`,
    mental: 20, weak: "lust", goal: "hp", moves: ["Rat Cosh Swing", "Rat Dirty Grin", "Rat Lunge"] });
FS.scene("win_rat_mugger", { npc: "rat_mugger", text: `The rat-man sits down hard on the shingle with his knife skittering away and his hands up, ears flat. "All right, all right! I was only doing my job, which is a poor one." He holds up a little purse, sweating. "There. It is every coin I have, and it is yours. Please don't hit me again."[if much_smaller_than_npc] He looks up a very long way at you, and visibly swallows.[/if][if bigger_than_npc] You are so much larger than he is that his whiskers are shaking.[/if]`,
    choices: [
      { text: "Take his purse", fx: [{ k: "coin", n: 14 }] },
      { text: "\"You can make it up to me another way.\"", cond: { hasCock: true, notBlocked: "cock" }, ifUnmet: "hide", fx: [{ k: "lust", n: -50 }], next: "win_rat_mugger_mouth" },
      { text: "Walk away" }
    ] });
FS.scene("win_rat_mugger_mouth", { npc: "rat_mugger", text: `He blinks, then understands, and his whole face lights up. "Oh! Yes. Gladly. I am very good at this, I promise." He is on his knees before you can say another word, nimble fingers working you free, and his mouth is warm and eager and quick. He works your [cockadj] cock with a rat's fussy attention, tongue darting, and when you set a hand on his head, his ears flatten and he moans with it.[if balls] He cups your [ballsadj] balls in his other hand, as though weighing them, and rolls them gently.[/if][if much_smaller_than_npc] He has to stretch to manage it, and he does, with a great deal of enthusiasm.[/if] When you cum, he swallows, wipes his mouth on his sleeve, and beams up at you, visibly delighted. "Better than the purse," he says. "Honestly."` });
FS.scene("lose_rat_mugger", { npc: "rat_mugger", text: `You go down on the shingle, and the rat-man is on you, quick and light, with his knee on your wrist and his small paws in your pockets. "Sorry," he says, "sorry, truly, it is only business," and he comes up with your purse and shakes it, apologising to it. [if bare_below]He glances at how little you have on below the waist, and his nose twitches. "Ah. Well. Nothing to take down there, is there. Not that I would be so rude as to look." He looks. His ears go pink, and he leaves in a hurry.[else]Then he hops up, doffs an imaginary cap, and scampers away along the wrack line with your coin jingling in his coat.[/if]`,
    fx: [{ k: "coin", n: -10 }, { k: "mental", n: -2 }] });
