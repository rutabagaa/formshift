// Lasting effect (Phase B). Fields are described in src/wear.js and FORMATS.md. Placeholder text and numbers.
FS.curse("Broodmother", { noRemove: true, tags: ["Curse", "Instinct"], icon: "\u2665", brief: "Built to breed", needTag: "pussy", bodyTags: ["brooding"], stats: { will: 1, grace: -1 }, mods: { startBlock: 1 }, cards: ["Mother's Ward"],
    daily: [{ k: "grow", what: "belly", n: 1, max: 6 }, { k: "libido", n: 3 }],
    tick: { every: 24, lust: 5 },
    look: `(placeholder) You carry yourself like someone who is expecting, and a body that knows it is.`,
    text: "[placeholder] A passive. While you have a pussy: your belly grows a step a day (up to round-big), Libido +3 a day, Lust +5 a day, +1 block at the start of each turn. Will +1, Grace -1. It cannot be lifted at a healer." });
