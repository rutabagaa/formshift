// Phase C species cards: Strike (one card per species, DECK_RULES cond mainSpecies; Surges were dropped) and the pool cards (content/pools/seal.js, eel.js, walrus.js). Placeholder numbers.
FS.card("Seal Strike", { tf: true, sp: "seal", replaces: "Strike", fx: [{ k: "dmg", n: 6, scale: { sp: "seal", n: 1 } }, { k: "block", n: 5 }, { k: "pressure", form: "seal", n: 1 }], text: "Deal 6 damage, +1 per seal part (up to +4). Gain 5 block. +1 seal pressure." });
FS.card("Eel Strike", { tf: true, sp: "eel", replaces: "Strike", fx: [{ k: "dmg", n: 8, scale: { sp: "eel", n: 1 } }, { k: "lust", n: 3 }, { k: "pressure", form: "eel", n: 1 }], text: "Deal 8 damage, +1 per eel part (up to +4). Apply 3 lust. +1 eel pressure." });
FS.card("Walrus Strike", { tf: true, sp: "walrus", replaces: "Strike", fx: [{ k: "dmg", n: 9, scale: { sp: "walrus", n: 1 } }, { k: "block", n: 4 }, { k: "pressure", form: "walrus", n: 1 }], text: "Deal 9 damage, +1 per walrus part (up to +4). Gain 4 block. +1 walrus pressure." });
// pool cards (mutations a seal / eel / walrus body turns your cards into)
FS.card("Flipper Slap", { fx: [{ k: "dmg", n: 8 }, { k: "lust", n: 3 }], text: "[placeholder] Deal 8 damage. Apply 3 lust." });
FS.card("Blubber Wall", { fx: [{ k: "block", n: 11 }], text: "[placeholder] Gain 11 block." });
FS.card("Slick Slide", { fx: [{ k: "block", n: 5 }, { k: "draw", n: 1 }], text: "[placeholder] Gain 5 block. Draw 1." });
FS.card("Coil", { fx: [{ k: "block", n: 6 }, { k: "weaken" }], text: "[placeholder] Gain 6 block. The target's next attack deals half." });
FS.card("Static Kiss", { fx: [{ k: "dmg", n: 5 }, { k: "lust", n: 9 }], text: "[placeholder] Deal 5 damage. Apply 9 lust." });
FS.card("Tusk Jab", { fx: [{ k: "dmg", n: 11 }], text: "[placeholder] Deal 11 damage." });
FS.card("Tusk Bellow", { fx: [{ k: "block", n: 5 }, { k: "weaken" }], text: "[placeholder] Gain 5 block. The target's next attack deals half." });
FS.card("Haul Out", { cd: 2, fx: [{ k: "block", n: 12 }, { k: "heal", n: 3 }], text: "[placeholder] Gain 12 block. Heal 3. Cooldown 2." });
