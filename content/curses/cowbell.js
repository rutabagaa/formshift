// One of the St. Angus herd's curses, mostly from losing to the Herd Bull (content/enemies/herd_bull.js rolls one effect each loss).
// A lock accessory: locks (slots) + lockSp "bull" hold every cow part in those slots as it is (other parts can still turn cow); lockGrowth stops a size shrinking.
FS.curse("Cowbell", { removeCost: 60, tags: ["Curse", "Herd", "Lock"], icon: "\u266A", brief: "Head and hide stay cow, and so do your cow cards", locks: ["head", "covering"], lockSp: "bull", lockForm: "bull", mutate: "Moo", stats: { wit: -1 },
  text: "[placeholder] A brass bell on a leather collar. Your cow head and hide stay as they are. A Moo gets into your deck, and no cow card can be cleansed while you wear it. Wit -1." });
