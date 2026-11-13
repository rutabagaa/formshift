FS.item("grog_bottle", { name: "Grog Bottle", text: "A corked bottle of rough grog. It smells strong enough to strip paint.",
    use: [{ k: "status", id: "drunk" }],                                                   // used from the pack, outside combat
    card: { cost: 0, fx: [{ k: "selfLust", n: 3 }, { k: "draw", n: 1 }], text: "Gain 3 lust. Draw 1." } });   // as a card in a fight (cardChance defaults to 50%)
