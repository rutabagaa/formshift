// Species attack and utility sets (about 4–6 themed cards each). Unlocked by part count (DECK_RULES / pools), not only when the species is your main one.
// These are NOT TF cards: no tf flag, no pressure. Rare form-progress cards live in content/cards/form_tf.js.
// Surges replace Guard at 4 parts. Placeholder text on new cards; Strike / Surge numbers match the restored sets.

// ---- rat
FS.card("Rat Strike", { sp: "rat", replaces: "Strike", fx: [{ k: "dmg", n: 10, scale: { sp: "rat", n: 1 } }], text: "Deal 10 damage, +1 per rat part (up to +4)." });
FS.card("Rat Tease", { sp: "rat", replaces: "Flirt", fx: [{ k: "lust", n: 8, scale: { sp: "rat", n: 1 } }, { k: "selfLust", n: 3 }], text: "Apply 8 lust, +1 per rat part (up to +4). Gain 3 lust." });
FS.card("Gutter Bite", { sp: "rat", fx: [{ k: "dmg", n: 8 }, { k: "draw", n: 1 }], text: "[placeholder] Deal 8 damage. Draw 1." });
FS.card("Swarm Scurry", { sp: "rat", fx: [{ k: "block", n: 4 }, { k: "draw", n: 2 }], text: "[placeholder] Gain 4 block. Draw 2." });
FS.card("Rat Surge", { sp: "rat", replaces: "Guard", cd: 2, fx: [{ k: "dmg", n: 14, scale: { sp: "rat", n: 1 } }, { k: "lust", n: 6 }], text: "Deal 14 damage, +1 per rat part (up to +4). Apply 6 lust. Cooldown 2." });

// ---- demon
FS.card("Demon Strike", { sp: "demon", replaces: "Strike", fx: [{ k: "dmg", n: 9, scale: { sp: "demon", n: 1 } }, { k: "block", n: 3 }], text: "Deal 9 damage, +1 per demon part (up to +4). Gain 3 block." });
FS.card("Demon Tease", { tags: ["Hex"], sp: "demon", replaces: "Flirt", fx: [{ k: "lust", n: 12, scale: { sp: "demon", n: 1 } }, { k: "selfLust", n: 4 }], text: "Apply 12 lust, +1 per demon part (up to +4). Gain 4 lust." });
FS.card("Spade Lash", { tags: ["Hex"], sp: "demon", fx: [{ k: "dmg", n: 8 }, { k: "weaken" }], text: "[placeholder] Deal 8 damage. The target's next attack deals half." });
FS.card("Soul Hook", { tags: ["Hex", "Mental"], sp: "demon", fx: [{ k: "mental", n: 6 }, { k: "lust", n: 5 }, { k: "selfLust", n: 3 }], text: "[placeholder] Erode 6 Mental. Apply 5 lust. Gain 3 lust." });
FS.card("Demon Surge", { tags: ["Hex"], sp: "demon", replaces: "Guard", cd: 2, fx: [{ k: "lust", n: 14, scale: { sp: "demon", n: 1 } }, { k: "selfLust", n: 5 }], text: "Apply 14 lust, +1 per demon part (up to +4). Gain 5 lust. Cooldown 2." });

// ---- stag
FS.card("Stag Strike", { sp: "stag", replaces: "Strike", fx: [{ k: "dmg", n: 12, scale: { sp: "stag", n: 1 } }], text: "Deal 12 damage, +1 per stag part (up to +4)." });
FS.card("Rut Display", { sp: "stag", replaces: "Flirt", fx: [{ k: "lust", n: 8, scale: { sp: "stag", n: 1 } }, { k: "block", n: 4 }], text: "[placeholder] Apply 8 lust, +1 per stag part (up to +4). Gain 4 block." });
FS.card("Antler Catch", { sp: "stag", fx: [{ k: "dmg", n: 10 }, { k: "weaken" }], text: "[placeholder] Deal 10 damage. The target's next attack deals half." });
FS.card("Stag Surge", { sp: "stag", replaces: "Guard", cd: 2, fx: [{ k: "dmg", n: 16, scale: { sp: "stag", n: 1 } }, { k: "block", n: 5 }], text: "Deal 16 damage, +1 per stag part (up to +4). Gain 5 block. Cooldown 2." });

// ---- corvid
FS.card("Corvid Strike", { sp: "corvid", replaces: "Strike", fx: [{ k: "dmg", n: 7, scale: { sp: "corvid", n: 1 } }, { k: "draw", n: 1 }], text: "Deal 7 damage, +1 per corvid part (up to +4). Draw 1." });
FS.card("Beak Pick", { sp: "corvid", fx: [{ k: "dmg", n: 6 }, { k: "draw", n: 1 }], text: "[placeholder] Deal 6 damage. Draw 1." });
FS.card("Mocking Call", { tags: ["Mental"], sp: "corvid", fx: [{ k: "mental", n: 6 }, { k: "lust", n: 4 }], text: "[placeholder] Erode 6 Mental. Apply 4 lust." });
FS.card("Wing Buffet", { sp: "corvid", fx: [{ k: "block", n: 8 }, { k: "weaken" }], text: "[placeholder] Gain 8 block. The target's next attack deals half." });
FS.card("Corvid Surge", { sp: "corvid", replaces: "Guard", cd: 2, fx: [{ k: "dmg", n: 8, scale: { sp: "corvid", n: 1 } }, { k: "draw", n: 2 }], text: "Deal 8 damage, +1 per corvid part (up to +4). Draw 2. Cooldown 2." });

// ---- goblin (swarm and dirty tricks)
FS.card("Goblin Strike", { sp: "goblin", replaces: "Strike", fx: [{ k: "dmg", n: 9, scale: { sp: "goblin", n: 1 } }, { k: "draw", n: 1 }], text: "Deal 9 damage, +1 per goblin part (up to +4). Draw 1." });
FS.card("Dirty Trick", { sp: "goblin", fx: [{ k: "dmg", n: 6 }, { k: "weaken" }, { k: "draw", n: 1 }], text: "[placeholder] Deal 6 damage. The target's next attack deals half. Draw 1." });
FS.card("Nasty Flask", { tags: ["Potion"], sp: "goblin", fx: [{ k: "dmg", n: 9 }, { k: "lust", n: 3 }], text: "[placeholder] Deal 9 damage. Apply 3 lust." });
FS.card("Swarm Poke", { sp: "goblin", fx: [{ k: "dmg", n: 7, scale: { sp: "goblin", n: 1 } }, { k: "draw", n: 1 }], text: "[placeholder] Deal 7 damage, +1 per goblin part (up to +4). Draw 1." });
FS.card("Goblin Surge", { sp: "goblin", replaces: "Guard", cd: 2, fx: [{ k: "dmg", n: 12, scale: { sp: "goblin", n: 1 } }, { k: "block", n: 4 }], text: "Deal 12 damage, +1 per goblin part (up to +4). Gain 4 block. Cooldown 2." });

// ---- fennec (hypnosis and cunning)
FS.card("Fennec Strike", { sp: "fennec", replaces: "Strike", fx: [{ k: "dmg", n: 7, scale: { sp: "fennec", n: 1 } }, { k: "lust", n: 4 }], text: "Deal 7 damage, +1 per fennec part (up to +4). Apply 4 lust." });
FS.card("Fox Stare", { tags: ["Hypnosis", "Mental"], sp: "fennec", fx: [{ k: "mental", n: 7 }, { k: "lust", n: 5 }], text: "[placeholder] Erode 7 Mental. Apply 5 lust." });
FS.card("Ear Flick", { sp: "fennec", fx: [{ k: "block", n: 5 }, { k: "draw", n: 1 }], text: "[placeholder] Gain 5 block. Draw 1." });
FS.card("Dust Charm", { tags: ["Hypnosis"], sp: "fennec", fx: [{ k: "lust", n: 8 }, { k: "skip" }], text: "[placeholder] Apply 8 lust. The target skips their next move." });
FS.card("Fennec Surge", { sp: "fennec", replaces: "Guard", cd: 2, fx: [{ k: "lust", n: 14, scale: { sp: "fennec", n: 1 } }, { k: "selfLust", n: 4 }], text: "Apply 14 lust, +1 per fennec part (up to +4). Gain 4 lust. Cooldown 2." });

// ---- gnoll (hyena laugh and pack bite)
FS.card("Gnoll Strike", { sp: "gnoll", replaces: "Strike", fx: [{ k: "dmg", n: 12, scale: { sp: "gnoll", n: 1 } }, { k: "selfLust", n: 2 }], text: "Deal 12 damage, +1 per gnoll part (up to +4). Gain 2 lust." });
FS.card("Hyena Laugh", { tags: ["Mental"], sp: "gnoll", fx: [{ k: "mental", n: 7 }, { k: "weaken" }, { k: "selfLust", n: 2 }], text: "[placeholder] Erode 7 Mental. The target's next attack deals half. Gain 2 lust." });
FS.card("Pack Bite", { sp: "gnoll", fx: [{ k: "dmg", n: 11 }, { k: "lust", n: 4 }], text: "[placeholder] Deal 11 damage. Apply 4 lust." });
FS.card("Carrion Grin", { sp: "gnoll", fx: [{ k: "heal", n: 5 }, { k: "lust", n: 6 }], text: "[placeholder] Heal 5. Apply 6 lust." });
FS.card("Gnoll Surge", { sp: "gnoll", replaces: "Guard", cd: 2, fx: [{ k: "dmg", n: 17, scale: { sp: "gnoll", n: 1 } }, { k: "selfLust", n: 4 }], text: "Deal 17 damage, +1 per gnoll part (up to +4). Gain 4 lust. Cooldown 2." });

// ---- otter
FS.card("Otter Strike", { sp: "otter", replaces: "Strike", fx: [{ k: "dmg", n: 8, scale: { sp: "otter", n: 1 } }, { k: "block", n: 3 }], text: "Deal 8 damage, +1 per otter part (up to +4). Gain 3 block." });
FS.card("River Twist", { sp: "otter", fx: [{ k: "block", n: 6 }, { k: "draw", n: 1 }], text: "[placeholder] Gain 6 block. Draw 1." });
FS.card("Playful Tumble", { sp: "otter", replaces: "Flirt", fx: [{ k: "lust", n: 8 }, { k: "block", n: 4 }], text: "[placeholder] Apply 8 lust. Gain 4 block." });
FS.card("Otter Slide", { sp: "otter", fx: [{ k: "block", n: 7 }, { k: "weaken" }], text: "[placeholder] Gain 7 block. The target's next attack deals half." });
FS.card("Otter Surge", { sp: "otter", replaces: "Guard", cd: 2, fx: [{ k: "dmg", n: 11, scale: { sp: "otter", n: 1 } }, { k: "block", n: 6 }], text: "Deal 11 damage, +1 per otter part (up to +4). Gain 6 block. Cooldown 2." });

// ---- pig
FS.card("Pig Strike", { sp: "pig", replaces: "Strike", fx: [{ k: "dmg", n: 10, scale: { sp: "pig", n: 1 } }, { k: "lust", n: 3 }], text: "Deal 10 damage, +1 per pig part (up to +4). Apply 3 lust." });
FS.card("Mud Wallow", { sp: "pig", fx: [{ k: "block", n: 8 }, { k: "heal", n: 3 }, { k: "selfLust", n: 2 }], text: "[placeholder] Gain 8 block. Heal 3. Gain 2 lust." });
FS.card("Truffle Snuff", { sp: "pig", fx: [{ k: "draw", n: 2 }, { k: "lust", n: 4 }], text: "[placeholder] Draw 2. Apply 4 lust." });
FS.card("Hog Slam", { sp: "pig", fx: [{ k: "dmg", n: 12 }, { k: "weaken" }], text: "[placeholder] Deal 12 damage. The target's next attack deals half." });
FS.card("Pig Surge", { sp: "pig", replaces: "Guard", cd: 2, fx: [{ k: "dmg", n: 13, scale: { sp: "pig", n: 1 } }, { k: "lust", n: 7 }], text: "Deal 13 damage, +1 per pig part (up to +4). Apply 7 lust. Cooldown 2." });

// ---- bull / cow (Horn Sweep is new; Hoof Stamp, Titty Squeeze, Herd Call stay in content/cards/cow.js)
FS.card("Horn Sweep", { tags: ["Cow"], sp: "bull", fx: [{ k: "dmg", n: 10 }, { k: "weaken" }], text: "[placeholder] Deal 10 damage. The target's next attack deals half." });

// ---- sea strikes and surges (pool utilities stay in content/cards/sea_tf.js)
FS.card("Seal Strike", { sp: "seal", replaces: "Strike", fx: [{ k: "dmg", n: 6, scale: { sp: "seal", n: 1 } }, { k: "block", n: 5 }], text: "Deal 6 damage, +1 per seal part (up to +4). Gain 5 block." });
FS.card("Seal Surge", { sp: "seal", replaces: "Guard", cd: 2, fx: [{ k: "dmg", n: 9, scale: { sp: "seal", n: 1 } }, { k: "block", n: 9 }], text: "Deal 9 damage, +1 per seal part (up to +4). Gain 9 block. Cooldown 2." });
FS.card("Eel Strike", { sp: "eel", replaces: "Strike", fx: [{ k: "dmg", n: 8, scale: { sp: "eel", n: 1 } }, { k: "lust", n: 3 }], text: "Deal 8 damage, +1 per eel part (up to +4). Apply 3 lust." });
FS.card("Eel Surge", { sp: "eel", replaces: "Guard", cd: 2, fx: [{ k: "dmg", n: 10, scale: { sp: "eel", n: 1 } }, { k: "block", n: 5 }, { k: "weaken" }], text: "Deal 10 damage, +1 per eel part (up to +4). Gain 5 block. The target's next attack deals half. Cooldown 2." });
FS.card("Walrus Strike", { sp: "walrus", replaces: "Strike", fx: [{ k: "dmg", n: 9, scale: { sp: "walrus", n: 1 } }, { k: "block", n: 4 }], text: "Deal 9 damage, +1 per walrus part (up to +4). Gain 4 block." });
FS.card("Walrus Surge", { sp: "walrus", replaces: "Guard", cd: 2, fx: [{ k: "dmg", n: 13, scale: { sp: "walrus", n: 1 } }, { k: "block", n: 7 }], text: "Deal 13 damage, +1 per walrus part (up to +4). Gain 7 block. Cooldown 2." });

// Fight-scoped stat drain / buff (cleared when the fight ends). Placeholder names and text.
FS.card("Needle Jibe", { sp: "goblin", tags: ["Goblin"], fx: [{ k: "drain", s: "wit", n: 8, lasting: { chance: 0.45, base: [1, 3], capTemp: { n: -15, hours: 8 } } }, { k: "dmg", n: 4 }],
    text: "[placeholder] Deal 4 damage. The target's Wit -8 for this fight." });
FS.card("Bull Pump", { sp: "bull", tags: ["Cow"], fx: [{ k: "buff", s: "might", n: 10 }, { k: "block", n: 4 }],
    text: "[placeholder] Might +10 for this fight. Gain 4 block." });
FS.card("Will Sap", { sp: "demon", tags: ["Hex", "Demon"], fx: [{ k: "drain", s: "will", n: 8 }, { k: "lust", n: 5 }],
    text: "[placeholder] The target's Will -8 for this fight. Apply 5 lust." });
FS.card("Cunning Flutter", { sp: "fennec", tags: ["Fennec"], fx: [{ k: "buff", s: "wit", n: 10 }, { k: "block", n: 3 }],
    text: "[placeholder] Wit +10 for this fight. Gain 3 block." });
FS.card("River Poise", { sp: "otter", tags: ["Otter"], fx: [{ k: "buff", s: "grace", n: 10 }, { k: "block", n: 5 }],
    text: "[placeholder] Grace +10 for this fight. Gain 5 block." });
