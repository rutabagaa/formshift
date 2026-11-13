FS.enemy("otter", { name: "Otter Pirate", species: "otter", archetype: "salty sailor", sex: "m", hp: 76, reason: "none",
    body: { form: "otter", sex: "m", pro: "he", height: 176, coin: 16 },
    tags: ["otter", "pirate"], kinkTags: ["salty", "musky", "paws"], corruptionOnLoss: 0, lossCurse: null, lossTf: null, lossKink: "musk", lossKinkChance: 0.5,
    lust: { max: 75, resist: 0, likes: ["furred"], dislikes: [], note: "[placeholder] Salty, musky and flirty." },
    desc: `[placeholder: describe the otter pirate. A sleek brown otter in a stained sailor's vest, smelling of brine and old sweat]`,
    pattern: [{ name: "Boarding Axe", dmg: 18 }, { name: "Roll With It", block: 8 }, { name: "Wink and Grin", lust: 12, mental: 2 }] });

FS.scene("win_otter", { text: `[placeholder: win scene, Otter Pirate]`, choices: [{ text: "Take his purse (8 coin)", fx: [{ k: "coin", n: 8 }] }, { text: "Take what he was offering", fx: [{ k: "lust", n: -20 }, { k: "mental", n: 2 }] }, { text: "Walk away" }] });

FS.scene("lose_otter", { text: `[placeholder: loss scene, Otter Pirate. He takes coin and leaves you smelling of him]`, fx: [{ k: "coin", n: -8 }, { k: "mental", n: -3 }] });
