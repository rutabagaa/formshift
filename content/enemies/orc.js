FS.enemy("orc", { name: "Orc Brute", species: "human", archetype: "sweaty bruiser", sex: "m", hp: 108, reason: "none",
    body: { form: "human", origin: "orc", sex: "m", pro: "he", height: 205, torso: "stocky", coin: 10, numbers: { cockLen: 9 } },
    tags: ["orc", "muscle", "big"], kinkTags: ["sweaty", "big"], corruptionOnLoss: 0, lossCurse: null, lossTf: null, lossKink: "size", lossKinkChance: 0.5,
    lust: { max: 70, resist: 0.15, likes: ["small"], dislikes: ["monstrous"], note: "[placeholder] Big, sweaty and plain." },
    desc: `[placeholder: describe the orc brute. A tusked, scarred dockhand the size of a doorway, sweating through his shirt]`,
    pattern: [{ name: "Heavy Swing", dmg: 22 }, { name: "Brace", block: 10 }, { name: "Shove", dmg: 12, mental: 4 }] });

FS.scene("win_orc", { text: `[placeholder: win scene, Orc Brute]`, choices: [{ text: "Take his purse (8 coin)", fx: [{ k: "coin", n: 8 }] }, { text: "Walk away" }] });

FS.scene("lose_orc", { text: `[placeholder: loss scene, Orc Brute. He takes coin and carries you off like luggage]`, fx: [{ k: "coin", n: -10 }, { k: "mental", n: -2 }] });
