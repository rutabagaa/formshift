// Milk-Heavy: the St. Angus milk change (placeholder). Its card replaces the human Perfect Shot (else a spare Throb): curse cards swap out what they touch, never add.
FS.curse("Milk-Heavy", { removeCost: 20, icon: "\u25C9", brief: "Your chest fights for you", cards: ["Titty Squeeze"],
  text: "[placeholder: the St. Angus dairy milk has made your chest heavy and full.] Titty Squeeze replaces Perfect Shot." });
FS.card("Titty Squeeze", { replaces: ["Perfect Shot", "Throb"], fx: [{ k: "lust", n: 12 }, { k: "selfLust", n: 3 }, { k: "heal", n: 4 }], text: "Apply 12 lust. Gain 3 lust. Heal 4." });
