FS.enemy("fennec", { name: "Fennec Pirate", species: "fennec", archetype: "scoundrel", sex: "f", hp: 70, reason: "none",
    body: { form: "fennec", sex: "f", pro: "she", height: 164, coin: 18 },
    tags: ["fennec", "pirate", "furred"], kinkTags: ["feet"], corruptionOnLoss: 0, lossCurse: null, lossTf: null, lossKink: "paws", lossKinkChance: 0.5,
    lust: { max: 72, resist: 0, likes: ["passing"], dislikes: ["rat", "vermin"], note: "[placeholder] A small, quick, flirty scoundrel." },
    desc: `[placeholder: describe the fennec pirate. A small sand-furred fox with huge ears, a tricorn hat, and quick, bare, clever feet]`,
    pattern: [{ name: "Quick Stab", dmg: 15 }, { name: "Skip Away", block: 8 }, { name: "Playful Nip", lust: 12, dmg: 6 }] });

FS.scene("win_fennec", { text: `[placeholder: win scene, Fennec Pirate]`, choices: [{ text: "Take her purse (8 coin)", fx: [{ k: "coin", n: 8 }] }, { text: "Take what she was offering", fx: [{ k: "lust", n: -20 }, { k: "mental", n: 2 }] }, { text: "Walk away" }] });

FS.scene("lose_fennec", { text: `[placeholder: loss scene, Fennec Pirate. She takes coin and sits on you while she counts it]`, fx: [{ k: "coin", n: -8 }, { k: "mental", n: -3 }] });
