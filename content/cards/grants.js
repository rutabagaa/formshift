// Fight-only granted cards: while `cond` holds, the card joins your hand and deck for the fight (never stored; it ends with the fight, and it is re-checked after every card).
// FS.grant(id, { card, cond, over, src }): cond = any cond (Mental, Lust, curse, part, blocked act, tag ...); over = the card id (or list) it replaces, else a baseline Strike / Guard;
// src = the label on the card ("Mental", "Lust", "Curse", ...). The card itself is an ordinary FS.card. Docs: docs/COMBAT.md.

// Mental (the original flips)
FS.grant("cold_logic", { card: "Cold Logic", cond: { mentalGte: 70 }, over: "Focus", src: "Mental" });
FS.grant("intrusive_30", { card: "Intrusive Thought", cond: { mentalLt: 30 }, over: "Focus", src: "Mental" });
FS.grant("intrusive_15", { card: "Intrusive Thought", cond: { mentalLt: 15 }, over: "Focus", src: "Mental" });

// PLACEHOLDER examples (Brandy: rename, rewrite, or delete). One for high Lust, one for a blocked act.
FS.card("Placeholder Grind", { tags: ["Lust"], fx: [{ k: "lust", n: 9 }, { k: "selfLust", n: 3 }], text: "[placeholder] Apply 9 lust. Gain 3 lust." });
FS.grant("lust_grind", { card: "Placeholder Grind", cond: { lustGte: 70 }, over: "Guard", src: "Lust" });
FS.card("Placeholder Strain", { tags: ["Lust"], fx: [{ k: "selfLust", n: 4 }, { k: "block", n: 6 }], text: "[placeholder] Gain 4 lust. Gain 6 block." });
FS.grant("blocked_strain", { card: "Placeholder Strain", cond: { blocked: "relieve" }, over: "Focus", src: "Locked" });

// Feral plan: a small placeholder set of fight cards, granted while the body is feral (the fight-only grant table).
// They replace baseline Strike / Guard for the fight; a form-tied mutation can also pick them off the feral lower-body parts.
FS.card("Pounce", { tags: ["Physical"], fx: [{ k: "dmg", n: 10 }], text: "[placeholder] Deal 10 damage." });
FS.card("Maul", { tags: ["Physical"], fx: [{ k: "dmg", n: 8 }], text: "[placeholder] Deal 8 damage." });
FS.card("Buck", { tags: ["Physical"], fx: [{ k: "dmg", n: 12 }], text: "[placeholder] Deal 12 damage." });
FS.grant("feral_pounce", { card: "Pounce", cond: { plan: "feral" }, over: "Strike", src: "Body" });
FS.grant("feral_maul", { card: "Maul", cond: { plan: "feral" }, over: "Strike", src: "Body" });
FS.grant("feral_buck", { card: "Buck", cond: { plan: "feral" }, over: "Guard", src: "Body" });
