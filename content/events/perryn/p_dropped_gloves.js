// Loot source for Pickpocket's Gloves (no longer sold). Placeholder text.
FS.event("p_dropped_gloves", { r: "local", at: "perryn", area: "underdock", once: true, blurb: "A pair of thin gloves lies in the wet.", title: "Dropped Gloves", h: 1,
    text: `[placeholder: a pair of thin black gloves, fingertips cut away, lies in a puddle under the bridge. Whoever dropped them is already gone.]`,
    choices: [
      { text: "Pick them up", cond: { notItem: "pickpocket_gloves" }, fx: [{ k: "item", id: "pickpocket_gloves" }] },
      { text: "Leave them" }
    ] });
