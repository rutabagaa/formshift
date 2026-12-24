// St Angus pastures and meadows, night only. Werewolf: strong and fast (high HP, hard hits), hunts with lust too.
// Its bite pushes toward the werewolf form; a loss turns you further (lossTf). Enemy moves only; no new player cards. Placeholder prose for the Writer.
FS.card("Wolf Claws", { core: "Physical", replaces: "Strike", fx: [{ k: "dmg", n: 9 }], text: "Deal 9 damage." });
FS.card("Savage Bite", { core: "Physical", cd: 2, fx: [{ k: "dmg", n: 7 }, { k: "tf", goal: "werewolf", n: 1 }], text: "Deal 7 damage. Push 1 step toward the werewolf form. Cooldown 2." });
FS.card("Moonlit Howl", { core: "Trick", tele: true, cd: 3, fx: [{ k: "lust", n: 12 }, { k: "tf", goal: "werewolf", n: 1 }], text: "Apply 12 lust. Push 1 step toward the werewolf form. Wound up a turn ahead. Cooldown 3." });
FS.card("Prowl", { core: "Trick", replaces: "Guard", fx: [{ k: "block", n: 7 }], text: "Gain 7 block." });
FS.card("Wolfish Grin", { core: "Trick", replaces: "Flirt", fx: [{ k: "lust", n: 7 }], text: "Apply 7 lust." });
FS.enemy("werewolf", { drops: [{ id: "trophy_werewolf_fang", chance: 0.6 }], name: "Werewolf", species: "werewolf", archetype: "night hunter", hp: 58, level: 3, grace: 55, heightRange: [195, 215], reason: "converter",
    body: { form: "werewolf", sex: "m", pro: "he", height: 205, build: "muscular", organs: { cock: { len: 11, girth: 1.3 }, balls: { size: 5 } }, coin: 12 },
    tags: ["werewolf", "wolf", "canine", "furred"], kinkTags: ["feral", "hung"], corruptionOnLoss: 0, lossCurse: null, lossTf: { goal: "werewolf", n: 2 },
    lust: { max: 40, resist: 0.1, likes: [], dislikes: [], note: "[placeholder] Hungry, tireless, and pleased with itself." },
    desc: `[placeholder: a tall werewolf pads out of the dark between the hedges, yellow eyes catching the moonlight, and licks its teeth.]`,
    mental: 30, weak: "lust", goal: "hp", moves: ["Wolf Claws", "Savage Bite", "Moonlit Howl", "Prowl", "Wolfish Grin"] });
FS.scene("win_werewolf", { npc: "werewolf", text: `[placeholder: win scene, Werewolf. It yelps, backs away with its tail low, and lopes off into the dark, leaving a few coins and a torn scrap of clothing.]`,
    choices: [{ text: "Take the coins", fx: [{ k: "coin", n: 12 }] }, { text: "Leave" }] });
FS.scene("lose_werewolf", { npc: "werewolf", text: `[placeholder: loss scene, Werewolf. Sexual and rough; it pins you in the grass and has you under the moon, and its bite leaves you a little more wolf than before.]`,
    fx: [{ k: "lust", n: 22 }],
    choices: [{ text: "Leave" }] });
