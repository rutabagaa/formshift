// Sea species utility cards (seal / eel / walrus pools). Strikes, Surges and TF cards live in content/cards/species.js and form_tf.js.
// Placeholder numbers. These are attack / utility: no tf flag, no pressure.

FS.card("Flipper Slap", { core: "Physical", sp: "seal", fx: [{ k: "dmg", n: 8 }, { k: "lust", n: 3 }], text: "[placeholder] Deal 8 damage. Apply 3 lust." });
FS.card("Blubber Wall", { core: "Physical", sp: "seal", fx: [{ k: "block", n: 11 }], text: "[placeholder] Gain 11 block." });
FS.card("Slick Slide", { core: "Trick", sp: "seal", fx: [{ k: "block", n: 5 }, { k: "draw", n: 1 }], text: "[placeholder] Gain 5 block. Draw 1." });
FS.card("Seal Bark", { core: "Trick", tags: ["Mental"], sp: "seal", fx: [{ k: "mental", n: 6 }, { k: "block", n: 5 }], text: "[placeholder] Erode 6 Mental. Gain 5 block." });
FS.card("Coil", { core: "Physical", sp: "eel", fx: [{ k: "block", n: 6 }, { k: "weaken" }], text: "[placeholder] Gain 6 block. The target's next attack deals half." });
FS.card("Static Kiss", { core: "Trick", sp: "eel", fx: [{ k: "dmg", n: 5 }, { k: "lust", n: 9 }], text: "[placeholder] Deal 5 damage. Apply 9 lust." });
FS.card("Spark Lash", { core: "Physical", sp: "eel", fx: [{ k: "dmg", n: 9 }, { k: "weaken" }], text: "[placeholder] Deal 9 damage. The target's next attack deals half." });
FS.card("Slip Through", { core: "Trick", sp: "eel", fx: [{ k: "block", n: 6 }, { k: "skip" }], text: "[placeholder] Gain 6 block. The target skips their next move." });
FS.card("Tusk Jab", { core: "Physical", sp: "walrus", fx: [{ k: "dmg", n: 11 }], text: "[placeholder] Deal 11 damage." });
FS.card("Tusk Bellow", { core: "Trick", sp: "walrus", fx: [{ k: "block", n: 5 }, { k: "weaken" }], text: "[placeholder] Gain 5 block. The target's next attack deals half." });
FS.card("Haul Out", { core: "Physical", sp: "walrus", cd: 2, fx: [{ k: "block", n: 12 }, { k: "heal", n: 3 }], text: "[placeholder] Gain 12 block. Heal 3. Cooldown 2." });
FS.card("Body Slam", { core: "Physical", sp: "walrus", fx: [{ k: "dmg", n: 10 }, { k: "block", n: 5 }, { k: "selfLust", n: 2 }], text: "[placeholder] Deal 10 damage. Gain 5 block. Gain 2 lust." });
