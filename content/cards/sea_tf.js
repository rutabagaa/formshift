// Sea species cards (seal / eel / walrus). Which decks get them: content/templates/. Placeholder numbers; attack / utility only: no tf flag, no pressure.

FS.card("Rest", { core: "Trick", sp: "seal", fx: [{ k: "heal", n: 14 }, { k: "skip", self: true }], text: "[placeholder] Heal 14. You lose your next move." });
FS.card("Flipper Slap", { core: "Physical", sp: "seal", fx: [{ k: "dmg", n: 8 }, { k: "lust", n: 3 }], text: "[placeholder] Deal 8 damage. Apply 3 lust." });
FS.card("Coil", { core: "Physical", sp: "eel", fx: [{ k: "block", n: 6 }, { k: "weaken" }], text: "[placeholder] Gain 6 block. The target's next attack deals half." });
FS.card("Static Kiss", { core: "Trick", sp: "eel", fx: [{ k: "dmg", n: 5 }, { k: "lust", n: 9 }], text: "[placeholder] Deal 5 damage. Apply 9 lust." });
FS.card("Spark Lash", { core: "Physical", sp: "eel", fx: [{ k: "dmg", n: 9 }, { k: "weaken" }], text: "[placeholder] Deal 9 damage. The target's next attack deals half." });
FS.card("Slip Through", { core: "Trick", sp: "eel", fx: [{ k: "block", n: 6 }, { k: "skip" }], text: "[placeholder] Gain 6 block. The target skips their next move." });
FS.card("Tusk Jab", { core: "Physical", sp: "walrus", fx: [{ k: "dmg", n: 11 }], text: "[placeholder] Deal 11 damage." });
FS.card("Body Slam", { core: "Physical", sp: "walrus", fx: [{ k: "dmg", n: 10 }, { k: "block", n: 5 }, { k: "selfLust", n: 2 }], text: "[placeholder] Deal 10 damage. Gain 5 block. Gain 2 lust." });
