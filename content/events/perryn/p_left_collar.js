// Loot source for the Handler's Collar (no longer sold). Writer text (batch 1).
FS.event("p_left_collar", { r: "local", at: "perryn", area: "underdock", once: true, blurb: "A heavy collar hangs on a nail.", title: "A Collar on a Nail", h: 1,
    text: `A heavy leather collar with a brass ring and a lock hangs from a nail outside a shut door in the Underdock. The lock is open, and there's no key with it. From behind the door comes a muffled laugh, and then nothing.`,
    choices: [
      { text: "Take the collar", cond: { notItem: "handlers_collar" }, fx: [{ k: "item", id: "handlers_collar" }] },
      { text: "Leave it" }
    ] });
