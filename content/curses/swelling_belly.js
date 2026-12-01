// Lasting effect (Phase B). Fields are described in src/wear.js and FORMATS.md. Placeholder text and numbers.
FS.curse("Swelling Belly", { removeCost: 50, tags: ["Curse"], icon: "\u25CF", brief: "Rounder every day", bodyTags: ["swollen"], days: 8, stats: { grace: -1 },
    daily: [{ k: "grow", what: "belly", n: 1, max: 8 }],
    look: `(placeholder) Your belly is round and getting rounder, tight as a drum under your hands.`,
    text: "[placeholder] For eight days your belly grows a step each morning, up to big. Grace -1." });
