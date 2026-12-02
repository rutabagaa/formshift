// Male goblins fight: cutlass work, a telegraphed lunge, and jeering.
FS.card("Cutlass Slash", { replaces: "Strike", fx: [{ k: "dmg", n: 11 }], text: "Deal 11 damage." });
FS.card("Lunge", { tele: true, cd: 3, fx: [{ k: "dmg", n: 17 }], text: "Deal 17 damage. Wound up a turn ahead. Cooldown 3." });
FS.card("Jeer", { replaces: "Flirt", fx: [{ k: "dmg", n: 4 }, { k: "weaken" }], text: "Deal 4 damage. The target's next attack deals half." });
FS.enemy("goblin_m", { name: "Goblin Pirate (M)", species: "goblin", archetype: "cutthroat", sex: "m", hp: 28, reason: "none",
    body: { form: "goblin", sex: "m", pro: "he", height: 140, coin: 12 },
    tags: ["goblin", "pirate"], kinkTags: ["sweaty", "feet"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 30, resist: -0.25, likes: ["small"], dislikes: [], note: "[placeholder] Easily toppled. Weak to lust." },
    desc: `[placeholder: describe the goblin pirate. A scrawny cutthroat with a rusty cutlass and a lot of nerve]`,
    mental: 22, weak: "lust", goal: "hp", lasting: { chance: 0.45, base: [1, 3], capTemp: { n: -15, hours: 8 } },
    moves: ["Cutlass Slash", "Lunge", "Jeer", "Needle Jibe"] });

// A loss may change you only if the foe has a reason (ENEMIES[*].reason: contagious or converter). See docs/COMBAT_AUDIT.md.
FS.scene("win_goblin_m", { text: `[placeholder: win scene, Goblin Pirate (M)]`, choices: [{ text: "Take his purse", fx: [{ k: "coin", n: 8 }] }, { text: "Walk away" }] });

FS.scene("lose_goblin_m", { text: `[placeholder: loss scene, Goblin Pirate (M). He takes coin]`, fx: [{ k: "coin", n: -8 }, { k: "mental", n: -3 }] });
