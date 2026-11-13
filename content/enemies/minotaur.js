FS.enemy("minotaur", { name: "Minotaur", species: "bull", archetype: "rutting bull", sex: "m", hp: 118, reason: "contagious",
    body: { form: "bull", sex: "m", pro: "he", height: 204, coin: 8, numbers: { cockLen: 15 } },
    tags: ["bull", "horned", "big"], kinkTags: ["rutting", "huge", "big"], corruptionOnLoss: 0, lossCurse: ["Rut"], lossCurseChance: 0.5, lossTf: { form: "bull", n: 1 },
    lossKink: "musk", lossKinkChance: 0.5,
    lust: { max: 95, resist: 0.1, likes: ["small", "passing"], dislikes: [], note: "[placeholder] Contagious musk. A roving, horny bull. Charges for big damage." },
    desc: `[placeholder: describe the minotaur. A huge horned bull-man, always in rut, with a musk you can smell from across the field]`,
    pattern: [{ name: "Snort", block: 8, lust: 6 }, { name: "Gore", dmg: 16 }, { name: "Charge", dmg: 26 }, { name: "Pin Down", dmg: 10, lust: 12 }] });

FS.scene("win_minotaur", { text: `[placeholder: win scene, Minotaur]`, choices: [{ text: "Take his coin (8 coin)", fx: [{ k: "coin", n: 8 }] }, { text: "Spend time with him", fx: [{ k: "lust", n: -20 }, { k: "mental", n: 2 }] }, { text: "Walk away" }] });

FS.scene("lose_minotaur", { text: `[placeholder: loss scene, Minotaur. He rolls you over and his musk soaks into you]`, fx: [{ k: "mental", n: -4 }] });
