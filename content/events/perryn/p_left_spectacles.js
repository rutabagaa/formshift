// Loot source for Scholar's Spectacles (no longer sold). Writer text (batch 1).
FS.event("p_left_spectacles", { r: "local", at: "perryn", area: "market_street", once: true, blurb: "A pair of spectacles on a stall.", title: "Left Behind", h: 1,
    text: `A pair of round wire spectacles sits folded on the corner of a book stall, between a stack of almanacs and a jar of pencils. The stallholder, an old rat-woman in fingerless mittens, shrugs when she sees you looking. "Been there since yesterday. Not mine. I can see perfectly well." She squints at you. "Mostly."`,
    choices: [
      { text: "Take them", cond: { notItem: "scholars_spectacles" }, fx: [{ k: "item", id: "scholars_spectacles" }] },
      { text: "Leave them" }
    ] });
