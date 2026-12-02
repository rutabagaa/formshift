// One of the St. Angus herd's curses, mostly from losing to the Herd Bull (content/enemies/herd_bull.js rolls one effect each loss).
// A lock accessory: locks (slots) + lockSp "bull" hold every cow part in those slots as it is (other parts can still turn cow); lockGrowth stops a size shrinking.
FS.curse("Ear Tag", { removeCost: 60, tags: ["Curse", "Herd", "Lock"], icon: "\u25B2", brief: "Tagged, like stock", locks: ["head", "horns"], lockSp: "bull", lockForm: "bull", stats: { will: -5 },
  text: "[placeholder] A yellow tag punched through one ear, with a herd number on it. Your cow head and horns stay as they are. Will -5." });
