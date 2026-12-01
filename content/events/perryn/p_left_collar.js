// Loot source for the Handler's Collar (no longer sold). Placeholder text.
FS.event("p_left_collar", { r: "local", at: "perryn", area: "underdock", once: true, blurb: "A heavy collar hangs on a nail.", title: "A Collar on a Nail", h: 1,
    text: `[placeholder: a heavy leather collar with a brass ring and a lock hangs on a nail outside a shut door. There is no key on it.]`,
    choices: [
      { text: "Take the collar", cond: { notItem: "handlers_collar" }, fx: [{ k: "item", id: "handlers_collar" }] },
      { text: "Leave it" }
    ] });
