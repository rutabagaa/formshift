// One of the St. Angus herd's curses, mostly from losing to the Herd Bull (content/enemies/herd_bull.js rolls one effect each loss).
// A lock accessory: locks (slots) + lockSp "bull" hold every cow part in those slots as it is (other parts can still turn cow); lockGrowth stops a size shrinking.
FS.curse("Nipple Rings", { removeCost: 60, tags: ["Curse", "Herd", "Lock"], icon: "\u25CB", brief: "Heavy rings that hold you as you are", locks: ["genitals"], lockSp: "bull", lockForm: "bull", lockGrowth: ["bust"], mods: { lustTakenPct: 10 },
  text: "[placeholder] Heavy rings through both nipples. Your breasts can't shrink and your cow sex stays as it is. You take 10% more lust." });
