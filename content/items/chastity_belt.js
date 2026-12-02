// Gear (Phase B): a sidegrade, not flat power. Fields: src/wear.js and FORMATS.md. Placeholder text and numbers.
FS.item("chastity_belt", { name: "Chastity Belt", text: "[placeholder item] A narrow iron belt with a lock, sold as a curiosity. It locks itself.",
    equip: { slot: "under", wear: "(placeholder) A narrow iron chastity belt is locked around your hips.", stats: { will: -5 }, mods: { lustTakenPct: 15 }, tags: ["chaste"], blocks: ["relieve", "cock", "pussy"],
      tick: { every: 4, lust: 2, text: `(placeholder) The iron is cool and unyielding, and you cannot do a thing about it.` },
      cursed: { release: { item: "chastity_key" }, consume: { item: "chastity_key" }, onWear: `(placeholder) The lock snaps shut by itself. Of course it does.`, why: "(placeholder) The lock is shut and the keyhole is tiny. You need the key." },
      fit: { notTag: ["taur"], sizeMax: "huge" }, look: `(placeholder) An iron belt sits snug around your hips, and the little lock swings when you move.` } });
