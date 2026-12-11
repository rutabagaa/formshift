FS.item("grog_bottle", { name: "Grog Bottle", text: "A corked bottle of rough grog. It smells strong enough to strip paint.",
    use: [{ k: "status", id: "drunk" }],                                                   // used from the pack, outside combat
    card: { tags: ["Potion"], replaces: "Focus", fx: [{ k: "selfLust", n: 6 }, { k: "selfMental", n: 10 }, { k: "block", n: 4 }], text: "Liquid courage: win back up to 10 Mental. Gain 6 lust. Gain 4 block." } });   // in a fight it takes the Focus slot
