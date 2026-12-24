// Perryn Beach Cave: Saline Slime. Foe-only (noTf body), high HP, lust-heavy, plus a sticky stat-drain move. Replaces the goblins here. Placeholder prose for the Writer.
FS.card("Brine Slap", { core: "Physical", replaces: "Strike", fx: [{ k: "dmg", n: 5 }, { k: "lust", n: 6 }], text: "Deal 5 damage. Apply 6 lust." });
FS.card("Salty Engulf", { core: "Trick", replaces: "Flirt", cd: 2, fx: [{ k: "lust", n: 10 }], text: "Apply 10 lust. Cooldown 2." });
FS.card("Sticky Cling", { core: "Trick", fx: [{ k: "lust", n: 4 }, { k: "drain", s: "grace", n: 8 }], text: "Apply 4 lust. The target's Grace -8 for this fight." });
FS.enemy("saline_slime", { drops: [{ id: "trophy_slime_core", chance: 0.55 }], name: "Saline Slime", species: "slime", archetype: "clinging brine blob", hp: 60, level: 1, grace: 20, reason: "none",
    body: { form: "slime", sex: "neuter", pro: "it", height: 120, coin: 8 },
    tags: ["slime", "wet"], kinkTags: ["slick"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 35, resist: 0.1, likes: [], dislikes: [], note: "[placeholder] Slow, patient, and hard to shake off." },
    desc: `[placeholder: a mound of pale, salty gel slides out of a tide pool in the cave floor and reaches for you.]`,
    mental: 30, weak: "lust", goal: "lust", moves: ["Brine Slap", "Salty Engulf", "Sticky Cling"] });
FS.scene("win_saline_slime", { npc: "saline_slime", text: `[placeholder: win scene, Saline Slime. It slumps into a puddle, leaving behind a few coins it had swallowed.]`,
    choices: [{ text: "Fish out the coins", fx: [{ k: "coin", n: 8 }] }, { text: "Leave" }] });
FS.scene("lose_saline_slime", { npc: "saline_slime", text: `[placeholder: loss scene, Saline Slime. It folds over you and holds you in warm brine until you are spent, then slides away.]`,
    fx: [{ k: "lust", n: 20 }, { k: "status", id: "weak_knees" }],
    choices: [{ text: "Leave" }] });
