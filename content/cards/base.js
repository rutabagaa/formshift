// Ordinary cards: the 8-slot baseline (Strike x4, Guard x2, Flirt, Focus) and the part / rule signature cards that replace slots in it.
// One card is played per turn, so each card is worth a whole turn. Fields: text, fx, replaces (card id or list: the slot it takes; else a spare Strike or Guard),
// tags (keywords, content/tags/; most are read off the fx), cd, tele (a foe winds it up one turn ahead), keepOnSwap, exhaust, unplayable, trig, clear. See docs/FORMATS.md.

// ---- baseline (everyone has these until signature cards replace them)
FS.card("Strike", { fx: [{ k: "dmg", n: 9 }], text: "Deal 9 damage." });
FS.card("Guard", { fx: [{ k: "block", n: 8 }], text: "Gain 8 block." });
FS.card("Flirt", { fx: [{ k: "lust", n: 7 }], text: "Apply 7 lust." });
FS.card("Focus", { fx: [{ k: "selfLust", n: -12 }, { k: "selfMental", n: 8 }], clear: true, text: "Lose 12 lust. Win back up to 8 Mental lost this fight. Clear your head: 2 swapped cards turn back." });
// ---- unwanted cards (only curses and TF put these in: see Needy, the herd's lock accessories)
FS.card("Throb", { junk: true, replaces: "Guard", fx: [{ k: "selfLust", n: 4 }], text: "Gain 4 lust. That's all it does." });
FS.card("Moo", { junk: true, replaces: "Focus", tags: ["Bovine", "Herd"], fx: [{ k: "selfLust", n: 3 }, { k: "selfMental", n: -2 }], text: "You moo. Gain 3 lust. Lose 2 Mental." });

// ---- generic part cards (DECK_RULES in src/constants.js: any body with the tag)
FS.card("Swipe", { replaces: "Strike", fx: [{ k: "dmg", n: 10 }, { k: "dmg", n: 4, vs: { noBlock: true } }], text: "Deal 10 damage. +4 if the target has no block." });
FS.card("Stomp", { replaces: "Strike", fx: [{ k: "dmg", n: 8 }, { k: "block", n: 3 }], text: "Deal 8 damage. Gain 3 block." });

// ---- human baseline
FS.card("Analyze", { tags: ["Human"], cd: 2, fx: [{ k: "expose" }, { k: "block", n: 4 }], text: "Find the target's weak spot (HP, Lust, or Mental if you have Mental cards): your next hit on it lands x1.5. Gain 4 block. Cooldown 2." });
FS.card("Perfect Shot", { tags: ["Human"], replaces: "Strike", fx: [{ k: "dmg", n: 11, pierce: true }], text: "Deal 11 damage. Ignores block." });

// ---- part cards (the part lists them; see content/parts/)
FS.card("Light Strike", { replaces: "Strike", fx: [{ k: "dmg", n: 7 }, { k: "draw", n: 1 }], text: "Deal 7 damage. Draw 1." });
FS.card("Quick Strike", { replaces: "Strike", fx: [{ k: "dmg", n: 7 }, { k: "block", n: 3 }], text: "Deal 7 damage. Gain 3 block." });
FS.card("Hard Strike", { replaces: "Strike", fx: [{ k: "dmg", n: 12 }], text: "Deal 12 damage." });
FS.card("Heavy Strike", { replaces: "Strike", cd: 2, fx: [{ k: "dmg", n: 16 }], text: "Deal 16 damage. Cooldown 2." });
FS.card("Wild Strike", { replaces: "Strike", fx: [{ k: "dmg", n: 14 }, { k: "selfDmg", n: 4 }], text: "Deal 14 damage. Lose 4 HP." });
FS.card("Reckless Strike", { replaces: "Strike", fx: [{ k: "dmg", n: 15 }, { k: "selfDmg", n: 5 }], text: "Deal 15 damage. Lose 5 HP." });
FS.card("Charge", { cd: 2, fx: [{ k: "dmg", n: 12 }, { k: "dmg", n: 6, if: { tag: "taur" } }], text: "Deal 12 damage. If taur, +6. Cooldown 2." });
FS.card("Finisher", { cd: 3, fx: [{ k: "dmg", n: 8 }, { k: "dmg", n: 12, vs: { hpBelow: 0.5 } }], text: "Deal 8 damage. +12 if the target is under half HP. Cooldown 3." });
FS.card("Kick", { replaces: "Strike", fx: [{ k: "dmg", n: 10 }], text: "Deal 10 damage." });
FS.card("Press On", { replaces: "Guard", fx: [{ k: "dmg", n: 7 }, { k: "block", n: 5 }], text: "Deal 7 damage. Gain 5 block." });
FS.card("Guarded Strike", { replaces: "Guard", fx: [{ k: "dmg", n: 6 }, { k: "block", n: 6 }], text: "Deal 6 damage. Gain 6 block." });
FS.card("Feint", { replaces: "Guard", fx: [{ k: "dmg", n: 5 }, { k: "block", n: 5 }, { k: "weaken" }], text: "Deal 5 damage. Gain 5 block. The target's next attack deals half." });
FS.card("Sidestep", { replaces: "Guard", fx: [{ k: "block", n: 7 }, { k: "draw", n: 1 }], text: "Gain 7 block. Draw 1." });
FS.card("Gamble", { fx: [{ k: "draw", n: 2 }, { k: "selfLust", n: 5 }], text: "Draw 2. Gain 5 lust." });
FS.card("Cold Logic", { replaces: "Focus", clear: true, fx: [{ k: "block", n: 8 }, { k: "selfLust", n: -8 }, { k: "selfMental", n: 4 }], text: "Gain 8 block. Lose 8 lust. Win back up to 4 Mental. Clear your head." });
FS.card("Drain", { tags: ["Hex", "Demon"], replaces: "Guard", fx: [{ k: "dmg", n: 8 }, { k: "heal", n: 8 }], text: "Deal 8 damage. Heal 8 HP." });
FS.card("Wink", { fx: [{ k: "lust", n: 5 }, { k: "draw", n: 1 }], text: "Apply 5 lust. Draw 1." });
FS.card("Tease", { replaces: "Flirt", fx: [{ k: "lust", n: 8 }, { k: "lust", n: 4, vs: { lustAbove: 0.5 } }], text: "Apply 8 lust. +4 if the target is over half lust." });
FS.card("Tempt", { fx: [{ k: "lust", n: 6 }, { k: "draw", n: 1 }], text: "Apply 6 lust. Draw 1." });
FS.card("Charm", { replaces: "Flirt", fx: [{ k: "lust", n: 7 }, { k: "block", n: 4 }], text: "Apply 7 lust. Gain 4 block." });
FS.card("Touch", { replaces: "Flirt", fx: [{ k: "lust", n: 10 }, { k: "selfLust", n: 3 }], text: "Apply 10 lust. Gain 3 lust." });
FS.card("Show Off", { fx: [{ k: "lust", n: 10 }, { k: "lust", n: 4, if: { tagAny: ["bigcock", "bigbust", "taur"] } }], text: "Apply 10 lust. +4 if you are big where it counts." });
FS.card("Lustful Strike", { tags: ["Demon"], replaces: "Strike", fx: [{ k: "dmg", n: 7 }, { k: "lust", n: 5 }], text: "Deal 7 damage. Apply 5 lust." });
FS.card("Combo", { replaces: "Strike", fx: [{ k: "dmg", n: 8 }, { k: "lust", n: 6 }], text: "Deal 8 damage. Apply 6 lust." });
FS.card("Seduce", { tags: ["Hex", "Demon"], replaces: "Flirt", cd: 2, fx: [{ k: "lust", n: 15 }, { k: "draw", n: 1 }], text: "Apply 15 lust. Draw 1. Cooldown 2." });
FS.card("Full Tease", { cd: 3, fx: [{ k: "lust", n: 20 }, { k: "selfLust", n: 6 }], text: "Apply 20 lust. Gain 6 lust. Cooldown 3." });
FS.card("Intrusive Thought", { replaces: "Focus", junk: true, fx: [{ k: "selfLust", n: 5 }, { k: "selfMental", n: -3 }], text: "Gain 5 lust. Lose 3 Mental." });
