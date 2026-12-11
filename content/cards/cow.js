// Cow body cards (content/templates/species.js "bull"). The herd's own moves live in content/enemies/cowgirl.js and herd_bull.js.
FS.card("Titty Squeeze", { core: "Trick", tags: ["Cow", "Milk"], replaces: "Flirt", needs: { anyOf: [{ spGte: ["bull", 4] }, { spGte: ["ram", 4] }], tag: "lactating", measure: { bust: { gt: 10 } } }, fx: [{ k: "lust", n: 12 }, { k: "selfLust", n: 3 }, { k: "heal", n: 4 }], text: "Apply 12 lust. Gain 3 lust. Heal 4." });
FS.card("Herd Call", { core: "Trick", tags: ["Cow", "Conditioning"], replaces: "Focus", cd: 2, fx: [{ k: "mental", n: 7 }, { k: "lust", n: 5 }], text: "Erode 7 Mental. Apply 5 lust. Cooldown 2." });
FS.card("Gore", { core: "Physical", tags: ["Cow"], replaces: "Strike", fx: [{ k: "dmg", n: 11 }], text: "Deal 11 damage." });
