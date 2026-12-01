// Loot source for Scholar's Spectacles (no longer sold). Placeholder text.
FS.event("p_left_spectacles", { r: "local", at: "perryn", area: "market_street", once: true, blurb: "A pair of spectacles on a stall.", title: "Left Behind", h: 1,
    text: `[placeholder: a pair of round wire spectacles sits on the corner of a book stall. The stallholder shrugs. "They've been there since yesterday. Not mine."]`,
    choices: [
      { text: "Take them", cond: { notItem: "scholars_spectacles" }, fx: [{ k: "item", id: "scholars_spectacles" }] },
      { text: "Leave them" }
    ] });
