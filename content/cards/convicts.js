// The stocks convicts' own decks (npc field deck: 10 card ids). Wear the body, play the deck. Placeholder card names and text: Writer may rename.
// Trixie (goblin): one hit card, the rest lust and brattiness.
FS.card("Hip Bump", { core: "Physical", tags: ["Physical"], fx: [{ k: "dmg", n: 6 }], text: "Deal 6 damage." });
FS.card("Jiggle", { core: "Trick", tags: ["Lust"], fx: [{ k: "lust", n: 9 }], text: "Apply 9 lust." });
FS.card("Grab and Grind", { core: "Physical", tags: ["Lust"], fx: [{ k: "lust", n: 13 }, { k: "selfLust", n: 5 }], text: "Apply 13 lust. Gain 5 lust." });
FS.card("Breeding Press", { core: "Physical", tags: ["Lust"], tele: true, cd: 3, fx: [{ k: "lust", n: 20 }, { k: "selfLust", n: 8 }], text: "Apply 20 lust. Gain 8 lust. Wound up a turn ahead. Cooldown 3." });
FS.card("Bratty Pout", { core: "Trick", tags: ["Mental"], fx: [{ k: "mental", n: 8 }], text: "Erode 8 Mental." });
FS.card("Squeal", { core: "Trick", tags: ["Lust"], cd: 2, fx: [{ k: "skip" }, { k: "selfLust", n: 4 }], text: "The target skips their next move. Gain 4 lust. Cooldown 2." });
// Alyssa (fennec): hypnosis, teasing and her small paws.
FS.card("Paw Tease", { core: "Trick", tags: ["Lust"], fx: [{ k: "lust", n: 10 }], text: "Apply 10 lust." });
FS.card("Toe Curl", { core: "Trick", tags: ["Lust", "Mental"], fx: [{ k: "lust", n: 6 }, { k: "mental", n: 4 }], text: "Apply 6 lust. Erode 4 Mental." });
FS.card("Worship Me!", { core: "Trick", tags: ["Hypnosis"], cd: 3, fx: [{ k: "mental", n: 10 }, { k: "lust", n: 8 }], text: "Erode 10 Mental. Apply 8 lust. Cooldown 3." });
FS.card("Flick of the Tail", { core: "Trick", tags: ["Lust", "Defence"], fx: [{ k: "lust", n: 7 }, { k: "block", n: 4 }], text: "Apply 7 lust. Gain 4 block." });
// Mudge (gnoll): big swingy hits, and cards that trade your Wit for Might for good. Below a Wit line, some cards come up as Belch or Ball Scratch instead (dumbAs).
FS.card("Gnoll Haymaker", { core: "Physical", tags: ["Physical"], fx: [{ k: "dmg", n: 18, chance: 0.5 }], text: "Deal 18 damage, half the time." });
FS.card("Sit On Them", { core: "Physical", tags: ["Physical", "Musk"], tele: true, cd: 3, fx: [{ k: "dmg", n: 10 }, { k: "lust", n: 10 }, { k: "skip" }], text: "Deal 10 damage. Apply 10 lust. The target skips their next move. Wound up a turn ahead. Cooldown 3." });
FS.card("Pit Stuff", { core: "Trick", tags: ["Musk", "Lust"], cd: 2, fx: [{ k: "lust", n: 14 }, { k: "mental", n: 6 }], text: "Apply 14 lust. Erode 6 Mental. Cooldown 2." });
FS.card("Meathead", { core: "Physical", tags: ["Physical"], fx: [{ k: "dmg", n: 8 }, { k: "selfStat", s: "wit", n: -5 }, { k: "selfStat", s: "might", n: 5 }], text: "Deal 8 damage. For good: Wit -5, Might +5." });
FS.card("Brain Rattle", { core: "Trick", tags: ["Defence"], fx: [{ k: "block", n: 6 }, { k: "selfStat", s: "wit", n: -5 }, { k: "selfStat", s: "might", n: 5 }], text: "Gain 6 block. For good: Wit -5, Might +5." });
FS.card("Wild Swing", { core: "Physical", tags: ["Physical"], dumbAs: { witBelow: 18, card: "Belch" }, fx: [{ k: "dmg", n: 12, chance: 0.6 }], text: "Deal 12 damage, more often than not." });
FS.card("Rough Shove", { core: "Physical", tags: ["Physical"], dumbAs: { witBelow: 12, card: "Ball Scratch" }, fx: [{ k: "dmg", n: 7 }, { k: "weaken" }], text: "Deal 7 damage. The target's next attack deals half." });
FS.card("Belch", { core: "Trick", tags: ["Musk"], fx: [{ k: "lust", n: 3 }], text: "Apply 3 lust." });
FS.card("Ball Scratch", { core: "Trick", tags: ["Musk"], fx: [{ k: "selfLust", n: 3 }], text: "Gain 3 lust." });
