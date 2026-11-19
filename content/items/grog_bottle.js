FS.item("grog_bottle", { name: "Grog Bottle", text: "A corked bottle of rough grog. It smells strong enough to strip paint.",
    use: [{ k: "status", id: "drunk" }],                                                   // used from the pack, outside combat
    card: { replaces: "Focus", fx: [{ k: "selfLust", n: 6 }, { k: "selfMind", n: 10 }, { k: "draw", n: 1 }], text: "Liquid courage: recover 10 Mind. Gain 6 lust. Draw 1." } });   // in a fight it takes the Focus slot
