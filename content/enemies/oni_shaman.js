// Tsuzumi Swamp: the Oni Shaman. Big and physical, but its signature is a telegraphed charged spell (Oni Rite):
// wound up a turn ahead (tele), then it lands. If it lands it pushes hard toward the oni form and drains Grace and Wit for the fight,
// so the player wants to interrupt it by winning (HP or Lust) before it lands. Placeholder prose for the Writer.
FS.card("Oni Club", { core: "Physical", replaces: "Strike", fx: [{ k: "dmg", n: 10 }], text: "Deal 10 damage." });
FS.card("Oni Rite", { core: "Magical", tele: true, cd: 3, fx: [{ k: "tf", goal: "oni", n: 2 }, { k: "tf", goal: "oni", n: 2 }, { k: "drain", s: "grace", n: 8 }, { k: "drain", s: "wit", n: 8 }, { k: "dmg", n: 6 }],
    text: "Heavy oni transformation (two pushes of 2 steps toward oni). Drain 8 Grace and 8 Wit for the fight. Deal 6 damage. Wound up a turn ahead. Cooldown 3." });
FS.card("Shaman Chant", { core: "Magical", replaces: "Guard", fx: [{ k: "block", n: 8 }], text: "Gain 8 block." });
FS.card("Oni Leer", { core: "Trick", replaces: "Flirt", fx: [{ k: "lust", n: 7 }], text: "Apply 7 lust." });
FS.enemy("oni_shaman", { drops: [{ id: "trophy_oni_horn", chance: 0.65 }], name: "Oni Shaman", species: "oni", archetype: "swamp shaman", hp: 55, level: 3, grace: 25, heightRange: [210, 230], reason: "none",
    body: { form: "oni", sex: "m", pro: "he", height: 220, build: "stocky", organs: { cock: { len: 14, girth: 1.4 }, balls: { size: 5 } }, coin: 14 },
    tags: ["oni", "big"], kinkTags: ["huge", "magic"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 35, resist: 0, likes: [], dislikes: [], note: "[placeholder] Huge, slow, and sure of its magic." },
    desc: `[placeholder: a huge oni shaman stands in the swamp mud, horns hung with beads, raising a staff that begins to glow.]`,
    mental: 26, weak: "lust", goal: "hp", moves: ["Oni Club", "Oni Club", "Oni Rite", "Shaman Chant", "Oni Leer"] });
FS.scene("win_oni_shaman", { npc: "oni_shaman",
    variants: [
      { cond: { flag: "tz_bounty_oni", notFlag: "tz_bounty_oni_done" }, fx: [{ k: "flag", f: "tz_bounty_oni_done" }],
        text: `[placeholder: win scene, Oni Shaman, while its bounty is open. It drops its staff in the mud and lumbers off. You take the beads from the staff as proof, and can collect in the Courtyard.]` }
    ],
    text: `[placeholder: win scene, Oni Shaman. It drops its staff in the mud and lumbers off between the reeds.]`,
    choices: [{ text: "Take its coin", fx: [{ k: "coin", n: 14 }] }, { text: "Leave" }] });
FS.scene("lose_oni_shaman", { npc: "oni_shaman", text: `[placeholder: loss scene, Oni Shaman. Sexual; the rite's changes, if any landed, stay.]`,
    fx: [{ k: "lust", n: 20 }],
    choices: [{ text: "Leave" }] });
