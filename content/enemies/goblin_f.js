FS.enemy("goblin_f", { name: "Goblin Pirate (F)", species: "goblin", archetype: "breeder", sex: "f", hp: 74, reason: "none",
    body: { form: "goblin", sex: "f", pro: "she", height: 144, coin: 14, numbers: { breasts: 8, ass: 8 } },
    tags: ["goblin", "pirate"], kinkTags: ["musky", "feet"], corruptionOnLoss: 0, lossCurse: ["Sensitive Spot"], lossCurseChance: 0.5, lossTf: null,
    lust: { max: 85, resist: 0, likes: ["cock", "big"], dislikes: [], note: "[placeholder] Horny and pushy. She wants a breeding partner." },
    desc: `[placeholder: describe the goblin pirate. Busty, green, half-dressed, and entirely focused on getting you under her]`,
    pattern: [{ name: "Grab", dmg: 12, lust: 6 }, { name: "Rub Up", lust: 14, mental: 3 }, { name: "Cutlass Slash", dmg: 17 }, { name: "Dodge", block: 7 }] });

FS.scene("win_goblin_f", { text: `[placeholder: win scene, Goblin Pirate (F)]`, choices: [{ text: "Take her purse (8 coin)", fx: [{ k: "coin", n: 8 }] }, { text: "Take what she was offering", fx: [{ k: "lust", n: -20 }, { k: "mental", n: 2 }] }, { text: "Walk away" }] });

FS.scene("lose_goblin_f", { text: `[placeholder: loss scene, Goblin Pirate (F). She pins you down and uses you to breed on, and takes coin]`, fx: [{ k: "coin", n: -6 }, { k: "mental", n: -4 }] });
