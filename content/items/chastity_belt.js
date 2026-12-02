// Gear (Phase B): a sidegrade, not flat power. Fields: src/wear.js and FORMATS.md. Writer text (batch 1); placeholder numbers.
FS.item("chastity_belt", { name: "Chastity Belt", text: "A narrow iron belt with a little lock, sold as a curiosity. The lock closes by itself, and there's no key on it.",
    equip: { slot: "under", wear: "A narrow iron chastity belt is locked snug around your hips.", stats: { will: -5 }, mods: { lustTakenPct: 15 }, tags: ["chaste"], blocks: ["relieve", "cock", "pussy"],
      tick: { every: 4, lust: 2, text: `The iron sits cool and unyielding between your legs, and you can't do a thing about it.` },
      cursed: { release: { item: "chastity_key" }, consume: { item: "chastity_key" }, onWear: `The lock snaps shut by itself with a neat little click, and when you try it, it doesn't give at all.`, why: "The lock is shut fast, and the keyhole is tiny. You'll need the key." },
      fit: { notTag: ["taur"], sizeMax: "huge" }, look: `An iron belt sits snug around your hips, and the little lock swings against you when you walk.` } });
