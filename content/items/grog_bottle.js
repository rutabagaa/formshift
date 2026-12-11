FS.item("grog_bottle", { name: "Hip Flask", text: "A corked bottle of strong spirits. It smells strong enough to strip paint.",
    use: [{ k: "status", id: "drunk" }],                                                   // used from the pack, outside combat
    card: { tags: ["Potion"], replaces: "Focus", fx: [{ k: "selfLust", n: 6 }, { k: "selfMental", n: 5 }, { k: "block", n: 4 }], text: "Liquid courage: win back up to 5 Will lost this fight. Gain 6 lust. Gain 4 block." } });   // in a fight it takes the Focus slot
