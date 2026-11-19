// Hog-Hungry: the pig hex's pull toward men, as an affliction (the orientation change itself is separate: the hex sets your orientation, see hexGenitals).
// Bonus lust taken from male foes. It came with the hex, so it goes only when the hex is broken.
FS.curse("Hog-Hungry", { removeCost: 120, tags: ["Curse", "Hex"], icon: "\u2642", brief: "Men get under your skin", mods: { lustTakenSex_m: 25 },
  text: "You take 25% more lust from male foes. It came with the pig hex and goes when the hex is broken." });
