// Loot source for Pickpocket's Gloves (no longer sold). Writer text (batch 1).
FS.event("p_dropped_gloves", { r: "local", at: "perryn", area: "underdock", once: true, blurb: "A pair of thin gloves lies in the wet.", title: "Dropped Gloves", h: 1,
    text: `A pair of thin black gloves with the fingertips cut away lies in a puddle under the bridge, one of them still curled in the shape of a hand. Whoever dropped them left in a hurry; beside them is a purse-string, cut clean through, and no purse.`,
    choices: [
      { text: "Pick them up", cond: { notItem: "pickpocket_gloves" }, fx: [{ k: "item", id: "pickpocket_gloves" }] },
      { text: "Leave them" }
    ] });
