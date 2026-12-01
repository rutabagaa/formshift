// Lasting effect (Phase B). Fields are described in src/wear.js and FORMATS.md. Placeholder text and numbers.
FS.curse("Size-Drained", { removeCost: 40, tags: ["Curse"], icon: "\u2193", brief: "Drained, a little each day", needTag: "cock", bodyTags: ["drained"], days: 5, stats: { might: -1 },
    daily: [{ k: "grow", what: "cock", n: -1, min: 2 }],
    look: `(placeholder) Something has been taken from you, and it keeps going: you are a little smaller down there every morning.`,
    endText: `(placeholder) The drain finally lets go. What is left is yours to keep.`,
    text: "[placeholder] The Size-Thief left a drain on you. For five days your cock loses an inch each morning (never below a nub). Might -1." });
