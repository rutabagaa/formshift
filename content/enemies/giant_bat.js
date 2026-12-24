// Perryn Beach Cave: Giant Bat. Foe-only (noTf body), low HP, high Grace, lust-leaning moves. Replaces the goblins here. Placeholder prose for the Writer.
FS.card("Bat Buffet", { core: "Physical", replaces: "Strike", fx: [{ k: "dmg", n: 4 }, { k: "lust", n: 5 }], text: "Deal 4 damage. Apply 5 lust." });
FS.card("Swooping Nip", { core: "Trick", replaces: "Flirt", fx: [{ k: "lust", n: 8 }], text: "Apply 8 lust." });
FS.enemy("giant_bat", { drops: [{ id: "trophy_bat_wing", chance: 0.55 }], name: "Giant Bat", species: "bat", archetype: "fluttering cave hunter", hp: 20, level: 1, grace: 75, luck: 40, reason: "none",
    body: { form: "bat", sex: "neuter", pro: "it", height: 60, size: "small", coin: 5 },
    tags: ["bat", "winged"], kinkTags: [], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 30, resist: 0, likes: [], dislikes: [], note: "[placeholder] Curious and clingy." },
    desc: `[placeholder: a bat the size of a dog drops from the cave roof and circles you, wings brushing close.]`,
    mental: 14, weak: "hp", goal: "lust", moves: ["Bat Buffet", "Swooping Nip", "Bat Buffet"] });
FS.scene("win_giant_bat", { npc: "giant_bat", text: `[placeholder: win scene, Giant Bat. It flutters off into the dark, dropping a few coins it had been roosting on.]`,
    choices: [{ text: "Pick up the coins", fx: [{ k: "coin", n: 5 }] }, { text: "Leave" }] });
FS.scene("lose_giant_bat", { npc: "giant_bat", text: `[placeholder: loss scene, Giant Bat. It pins you under its wings and paws at you until you stop struggling, then flaps away.]`,
    fx: [{ k: "lust", n: 12 }],
    choices: [{ text: "Leave" }] });
