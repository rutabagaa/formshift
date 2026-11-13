FS.enemy("goblin_m", { name: "Goblin Pirate (M)", species: "goblin", archetype: "cutthroat", sex: "m", hp: 52, reason: "none",
    body: { form: "goblin", sex: "m", pro: "he", height: 140, coin: 12 },
    tags: ["goblin", "pirate"], kinkTags: ["sweaty", "feet"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 58, resist: -0.25, likes: ["small"], dislikes: [], note: "[placeholder] Easily toppled. Weak to lust." },
    desc: `[placeholder: describe the goblin pirate. A scrawny cutthroat with a rusty cutlass and a lot of nerve]`,
    pattern: [{ name: "Cutlass Slash", dmg: 17 }, { name: "Dodge", block: 6 }, { name: "Dirty Trick", dmg: 8, lust: 10 }] });

// A loss may change you only if the foe has a reason (ENEMIES[*].reason: contagious or converter). See docs/COMBAT_AUDIT.md.
FS.scene("win_goblin_m", { text: `[placeholder: win scene, Goblin Pirate (M)]`, choices: [{ text: "Take his purse (8 coin)", fx: [{ k: "coin", n: 8 }] }, { text: "Walk away" }] });

FS.scene("lose_goblin_m", { text: `[placeholder: loss scene, Goblin Pirate (M). He takes coin]`, fx: [{ k: "coin", n: -8 }, { k: "mental", n: -3 }] });
