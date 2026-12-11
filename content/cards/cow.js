// Cow body cards (DECK_RULES in src/constants.js: 2+ bull parts, 4+ bull parts, and a big chest on a cow body). The herd's own moves live in content/enemies/cowgirl.js and herd_bull.js.
FS.card("Hoof Stamp", { core: "Physical", tags: ["Cow"], replaces: "Guard", fx: [{ k: "dmg", n: 8 }, { k: "block", n: 4 }], text: "Deal 8 damage. Gain 4 block." });
FS.card("Titty Squeeze", { core: "Trick", tags: ["Cow", "Milk"], replaces: "Flirt", fx: [{ k: "lust", n: 12 }, { k: "selfLust", n: 3 }, { k: "heal", n: 4 }], text: "Apply 12 lust. Gain 3 lust. Heal 4." });
FS.card("Herd Call", { core: "Trick", tags: ["Cow", "Conditioning"], replaces: "Focus", cd: 2, fx: [{ k: "mental", n: 7 }, { k: "lust", n: 5 }], text: "Erode 7 Mental. Apply 5 lust. Cooldown 2." });
