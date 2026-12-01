// Loot source for the Brigandine Vest (no longer sold). Placeholder text.
FS.event("p_cast_off_vest", { r: "local", at: "perryn", area: "southern_docks", once: true, blurb: "A stiff vest hangs on a hook.", title: "A Cast-Off Vest", h: 1,
    text: `[placeholder: a stiff leather vest with riveted plates hangs on a hook at the end of a quiet jetty, still warm, as if someone just wriggled out of it and went for a swim.]`,
    choices: [
      { text: "Take the vest", cond: { notItem: "brigandine" }, fx: [{ k: "item", id: "brigandine" }] },
      { text: "Leave it" }
    ] });
