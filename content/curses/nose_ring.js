// One of the St. Angus herd's curses, mostly from losing to the Herd Bull (content/enemies/herd_bull.js rolls one effect each loss).
// A lock accessory: locks (slots) + lockSp "bull" hold every cow part in those slots as it is (other parts can still turn cow); lockGrowth stops a size shrinking.
FS.curse("Nose Ring", { removeCost: 60, tags: ["Curse", "Herd", "Lock"], icon: "\u25CE", brief: "Bulls +25% lust on you", locks: ["head", "lowerBody"], lockSp: "bull", lockForm: "bull", mods: { lustTakenVs_bull: 25 }, stats: { grace: -1 },
  text: "[placeholder] A ring through your nose, just right for leading you by. Your cow head and legs stay as they are. Bulls inflict 25% more lust on you. Grace -1." });
