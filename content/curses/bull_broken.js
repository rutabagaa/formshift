// One of the St. Angus herd's curses, mostly from losing to the Herd Bull (content/enemies/herd_bull.js rolls one effect each loss).
FS.curse("Bull-Broken", { removeCost: 80, tags: ["Curse", "Herd", "Instinct"], icon: "\u2649", brief: "Bulls take the fight out of you", autoLoseVs: "bull",
  submitText: "[placeholder] One look at him and your knees give. You don't fight. You present.",
  text: "[placeholder] Any fight against a bull ends before it starts: you submit, and lose." });
