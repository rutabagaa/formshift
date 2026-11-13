FS.enemy("thief", { name: "Skin-thief", species: "doppelganger", archetype: "body thief", sex: null, hp: 86, reason: "converter", body: null,
    tags: ["supernatural", "doppel"], kinkTags: [], corruptionOnLoss: 0, lossCurse: null, lossTf: null, theft: true,
    lust: { max: 60, resist: 0, likes: ["passing"], dislikes: [], note: "It wants what you are wearing." },
    desc: `[placeholder: describe the skin-thief. A doppelganger wearing a body it has not finished choosing]`,
    pattern: [{ name: "Slip", dmg: 22 }, { name: "Mimic", block: 8 }, { name: "Wear Your Face", dmg: 11, mental: 5 }] });

FS.scene("win_thief", { text: `[placeholder: win scene, Skin-thief]`, choices: [{ text: "Squeeze it for a rumour", fx: [{ k: "flag", f: "thief_hint" }] }, { text: "Take its coin (10 coin)", fx: [{ k: "coin", n: 10 }] }, { text: "Walk away" }] });

FS.scene("lose_thief", { text: `[placeholder: loss scene, Skin-thief. It steals your body and leaves you in its old one]`, fx: [{ k: "swap", by: "thief" }] });
