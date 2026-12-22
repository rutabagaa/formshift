// St Angus Meadows: the Horse-man. Physically strong (HP 50, hard hits), easy to beat with lust (lust max 25, negative lust resist).
// A loss is sexual but changes nothing: reason "none", no lossTf. Placeholder prose for the Writer.
FS.card("Horse Rear", { core: "Physical", tele: true, cd: 3, fx: [{ k: "dmg", n: 16 }], text: "Deal 16 damage. Wound up a turn ahead. Cooldown 3." });
FS.card("Flared Show", { core: "Trick", replaces: "Flirt", fx: [{ k: "lust", n: 7 }], text: "Apply 7 lust." });
FS.enemy("horse_man", { drops: [{ id: "stud_tonic", chance: 0.35 }], name: "Horse-man", species: "horse", archetype: "heavy stallion", hp: 50, level: 2, grace: 35, heightRange: [200, 220], reason: "none",
    body: { form: "horse", sex: "m", pro: "he", height: 210, build: "stocky", organs: { cock: { len: 16, girth: 1.35 }, balls: { size: 5 } }, coin: 10 },
    tags: ["horse", "equine", "big"], kinkTags: ["huge", "hung"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 25, resist: -0.25, likes: [], dislikes: [], note: "[placeholder] All muscle, and very easily worked up." },
    desc: `[placeholder: a huge horse-man blocks the meadow path, over two metres of muscle, and looks you over slowly. His sheath hangs heavy.]`,
    mental: 24, weak: "lust", goal: "hp", moves: ["Charge", "Kick", "Horse Rear", "Flared Show"] });
FS.scene("win_horse_man", { npc: "horse_man", text: `[placeholder: win scene, Horse-man. He snorts, stamps, and backs off into the long grass, leaving his purse behind.]`,
    choices: [{ text: "Take his coin", fx: [{ k: "coin", n: 10 }] }, { text: "Leave" }] });
FS.scene("lose_horse_man", { npc: "horse_man", text: `[placeholder: loss scene, Horse-man. Sexual, no TF: he pins you in the grass and takes what he wants, then lets you up.]`,
    fx: [{ k: "lust", n: 20 }],
    choices: [{ text: "Leave" }] });
