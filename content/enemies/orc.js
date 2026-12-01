FS.card("Heavy Swing", { replaces: "Strike", fx: [{ k: "dmg", n: 11 }], text: "Deal 11 damage." });
FS.card("Haymaker", { tele: true, cd: 3, fx: [{ k: "dmg", n: 20 }], text: "Deal 20 damage. Wound up a turn ahead. Cooldown 3." });
FS.card("Roar", { replaces: "Flirt", fx: [{ k: "block", n: 6 }, { k: "weaken" }], text: "Gain 6 block. The target's next attack deals half." });
FS.card("Brace", { replaces: "Guard", fx: [{ k: "block", n: 12 }], text: "Gain 12 block." });
FS.enemy("orc", { name: "Orc Brute", species: "human", archetype: "sweaty bruiser", sex: "m", hp: 40, reason: "none",
    body: { form: "human", origin: "orc", sex: "m", pro: "he", height: 205, torso: "stocky", coin: 10, numbers: { cockLen: 9 } },
    tags: ["orc", "muscle", "big"], kinkTags: ["sweaty", "big", "feet"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 40, resist: 0.15, likes: ["small"], dislikes: ["monstrous"], note: "[placeholder] Big, sweaty and plain." },
    desc: `[placeholder: describe the orc brute. A tusked, scarred dockhand the size of a doorway, sweating through his shirt]`,
    mental: 22, weak: "lust", goal: "hp", moves: ["Heavy Swing", "Haymaker", "Roar", "Brace"] });

FS.scene("win_orc", { text: `[placeholder: win scene, Orc Brute]`, choices: [{ text: "Take his purse", fx: [{ k: "coin", n: 8 }] }, { text: "Take the long dagger at his belt", cond: { notItem: "parrying_dagger" }, ifUnmet: "hide", fx: [{ k: "item", id: "parrying_dagger" }] }, { text: "Walk away" }] });

FS.scene("lose_orc", { text: `[placeholder: loss scene, Orc Brute. He takes coin and carries you off like luggage]`, fx: [{ k: "coin", n: -10 }, { k: "mental", n: -2 }] });
