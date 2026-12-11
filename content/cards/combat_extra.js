// Stuck cards and next-hand overwrite (docs/COMBAT.md). ALL TEXT AND NUMBERS ARE PLACEHOLDERS: rename, rewrite or delete.
// Stuck: { stuck: true } sits in the hand outside the normal draw until played or shaken off ({ k: "unstick" }). Generators: { k: "stuck", card, n } (on the target; self: true for yourself).
FS.card("Placeholder Heat", { core: "Status", stuck: true, junk: true, fx: [{ k: "selfLust", n: 3 }], trig: [{ when: "handEnd", k: "selfLust", n: 2 }],
    text: "[placeholder] Stuck. +2 lust at the end of each turn. Play it to shake it off (+3 lust)." });
FS.card("Placeholder Clinging Hex", { core: "Magical", tags: ["Hex"], cd: 3, fx: [{ k: "lust", n: 4 }, { k: "stuck", card: "Placeholder Heat", n: 1 }], text: "[placeholder] Apply 4 lust. Stick a Heat in their hand. Cooldown 3." });
FS.card("Placeholder Shake Off", { core: "Trick", fx: [{ k: "unstick" }, { k: "block", n: 3 }], text: "[placeholder] Shake off every stuck card. Gain 3 block." });
// Next-hand overwrite: next: { hand: [card ids] } or { only: <card type>, fallback: <card id> }. Always a blowout, always a fallback.
FS.card("Placeholder Rest", { core: "Trick", fx: [{ k: "block", n: 4 }], text: "[placeholder] Catch your breath. Gain 4 block." });
FS.card("Placeholder All In", { core: "Physical", tags: ["Physical"], fx: [{ k: "dmg", n: 22 }], next: { hand: ["Placeholder Rest"] }, text: "[placeholder] Deal 22 damage. Your next hand is only Rest." });
FS.card("Placeholder Lose Yourself", { core: "Physical", fx: [{ k: "dmg", n: 12 }, { k: "selfLust", n: 6 }], next: { only: "lust", fallback: "Placeholder Rest" }, text: "[placeholder] Deal 12 damage, +6 lust. Next turn you draw only lust cards." });
