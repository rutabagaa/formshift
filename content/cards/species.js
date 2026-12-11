// Species cards: each species' unique cards. Which deck gets them: content/templates/ (species templates and shared pools).
// These are NOT TF cards: no tf flag, no pressure. Cards a species or an archetype uses are listed in content/templates/ (species) and in an enemy's moves (kit).

// ---- rat
FS.card("Scurry", { core: "Trick", sp: "rat", fx: [{ k: "block", n: 6 }, { k: "weaken" }], text: "[placeholder] Gain 6 block. The target's next attack deals half." });
FS.card("Gnaw", { core: "Physical", sp: "rat", fx: [{ k: "dmg", n: 8 }], text: "[placeholder] Deal 8 damage." });

// ---- demon
FS.card("Infernal Invitation", { core: "Magical", tags: ["Hex"], sp: "demon", replaces: "Flirt", fx: [{ k: "lust", n: 12, scale: { sp: "demon", n: 1 } }, { k: "selfLust", n: 4 }], text: "Apply 12 lust, +1 per demon part (up to +4). Gain 4 lust." });
FS.card("Spade Lash", { core: "Magical", tags: ["Hex"], sp: "demon", fx: [{ k: "dmg", n: 8 }, { k: "weaken" }], text: "[placeholder] Deal 8 damage. The target's next attack deals half." });
FS.card("Soul Hook", { core: "Magical", tags: ["Hex", "Mental"], sp: "demon", fx: [{ k: "mental", n: 6 }, { k: "lust", n: 5 }, { k: "selfLust", n: 3 }], text: "[placeholder] Erode 6 Mental. Apply 5 lust. Gain 3 lust." });

// ---- stag

// ---- corvid
FS.card("Peck", { core: "Physical", sp: "corvid", fx: [{ k: "dmg", n: 3 }, { k: "dmg", n: 3 }, { k: "dmg", n: 3 }], text: "[placeholder] Deal 3 damage three times." });
FS.card("Trinket Snatch", { core: "Trick", sp: "corvid", next: { addItems: 1 }, fx: [{ k: "block", n: 3 }], text: "[placeholder] Gain 3 block. Next turn, a random item card joins your hand." });
FS.card("CAW!", { core: "Strategy", sp: "corvid", exhaust: true, fx: [{ k: "buff", s: "might", n: 20 }], text: "[placeholder] Your attacks hit harder for the rest of the fight. Exhaust." });
FS.card("Mocking Call", { core: "Trick", tags: ["Mental"], sp: "corvid", fx: [{ k: "mental", n: 6 }, { k: "lust", n: 4 }], text: "[placeholder] Erode 6 Mental. Apply 4 lust." });
FS.card("Wing Buffet", { core: "Physical", sp: "corvid", fx: [{ k: "block", n: 8 }, { k: "weaken" }], text: "[placeholder] Gain 8 block. The target's next attack deals half." });

// ---- goblin (swarm and dirty tricks)
FS.card("Dirty Trick", { core: "Trick", fx: [{ k: "dmg", n: 6 }, { k: "weaken" }, { k: "draw", n: 1 }], text: "[placeholder] Deal 6 damage. The target's next attack deals half. Draw 1." });
FS.card("Swarm Poke", { core: "Physical", sp: "goblin", fx: [{ k: "dmg", n: 7, scale: { sp: "goblin", n: 1 } }, { k: "draw", n: 1 }], text: "[placeholder] Deal 7 damage, +1 per goblin part (up to +4). Draw 1." });

// ---- fennec (hypnosis and cunning)
FS.card("Fox Stare", { core: "Magical", tags: ["Hypnosis", "Mental"], sp: "fennec", fx: [{ k: "mental", n: 7 }, { k: "lust", n: 5 }], text: "[placeholder] Erode 7 Mental. Apply 5 lust." });
FS.card("Dust Charm", { core: "Magical", tags: ["Hypnosis"], sp: "fennec", fx: [{ k: "lust", n: 8 }, { k: "skip" }], text: "[placeholder] Apply 8 lust. The target skips their next move." });

// ---- gnoll (hyena laugh and pack bite)
FS.card("Cackle", { core: "Trick", tags: ["Mental"], sp: "gnoll", fx: [{ k: "mental", n: 7 }, { k: "weaken" }, { k: "selfLust", n: 2 }], text: "[placeholder] Erode 7 Mental. The target's next attack deals half. Gain 2 lust." });
FS.card("Pack Bite", { core: "Physical", sp: "gnoll", fx: [{ k: "dmg", n: 11 }, { k: "lust", n: 4 }], text: "[placeholder] Deal 11 damage. Apply 4 lust." });

// ---- otter
FS.card("Tail Slap", { core: "Physical", sp: "otter", needs: { tag: "tailed" }, fx: [{ k: "dmg", n: 9 }], text: "[placeholder] Deal 9 damage. Needs a tail." });
FS.card("Playful Tumble", { core: "Trick", sp: "otter", replaces: "Flirt", fx: [{ k: "lust", n: 8 }, { k: "block", n: 4 }], text: "[placeholder] Apply 8 lust. Gain 4 block." });

// ---- pig
FS.card("Wallow", { core: "Physical", sp: "pig", fx: [{ k: "block", n: 8 }, { k: "heal", n: 3 }, { k: "selfLust", n: 2 }], text: "[placeholder] Gain 8 block. Heal 3. Gain 2 lust." });

// ---- bull / cow (Horn Sweep is new; Hoof Stamp, Titty Squeeze, Herd Call stay in content/cards/cow.js)
FS.card("Horn Sweep", { core: "Physical", tags: ["Cow"], sp: "bull", fx: [{ k: "dmg", n: 10 }, { k: "weaken" }], text: "[placeholder] Deal 10 damage. The target's next attack deals half." });

// ---- sea strikes and surges (pool utilities stay in content/cards/sea_tf.js)

// Fight-scoped stat drain / buff (cleared when the fight ends). Placeholder names and text.
FS.card("Needle Jibe", { core: "Trick", sp: "goblin", tags: ["Goblin"], fx: [{ k: "drain", s: "wit", n: 8, lasting: { chance: 0.45, base: [1, 3], capTemp: { n: -15, hours: 8 } } }, { k: "dmg", n: 4 }],
    text: "[placeholder] Deal 4 damage. The target's Wit -8 for this fight." });
FS.card("Drain Will", { core: "Magical", sp: "demon", tags: ["Hex", "Demon"], fx: [{ k: "drain", s: "will", n: 8 }, { k: "lust", n: 5 }],
    text: "[placeholder] The target's Will -8 for this fight. Apply 5 lust." });
