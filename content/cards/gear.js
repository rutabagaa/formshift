// Gear cards: each item's skill pool (content/items/). Ranged uses Luck for damage; the hammer's are Physical (Might).
FS.card("Perfect Shot", { core: "Physical", tags: ["Ranged"], fx: [{ k: "dmg", n: 10, pierce: true }], text: "Deal 10 damage. Ignores block." });
FS.card("Lucky Shot", { core: "Physical", tags: ["Ranged"], fx: [{ k: "dmg", n: 6 }, { k: "dmg", n: 6, chance: 0.35 }], text: "Deal 6 damage, and sometimes 6 more." });
FS.card("Pistol-Whip", { core: "Physical", tags: ["Physical"], fx: [{ k: "dmg", n: 7 }, { k: "block", n: 3 }], text: "Deal 7 damage. Gain 3 block." });
FS.card("Hammer Blow", { core: "Physical", tags: ["Physical"], fx: [{ k: "dmg", n: 11 }], text: "Deal 11 damage." });
FS.card("Crushing Swing", { core: "Physical", tags: ["Physical"], cd: 2, fx: [{ k: "dmg", n: 17 }], text: "Deal 17 damage. Cooldown 2." });
FS.card("Anvil Stance", { core: "Physical", tags: ["Physical"], fx: [{ k: "block", n: 8 }, { k: "dmg", n: 4 }], text: "Gain 8 block. Deal 4 damage." });
