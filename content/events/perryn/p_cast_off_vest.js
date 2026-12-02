// Loot source for the Brigandine Vest (no longer sold). Writer text (batch 1).
FS.event("p_cast_off_vest", { r: "local", at: "perryn", area: "southern_docks", once: true, blurb: "A stiff vest hangs on a hook.", title: "A Cast-Off Vest", h: 1,
    text: `At the end of a quiet jetty, a stiff leather vest with steel plates riveted inside it is hanging on a mooring hook. It's still warm, as if somebody wriggled out of it a moment ago and went for a swim; and out in the harbour, sure enough, an otter-person is floating on his back in lazy circles. He waves to you, and makes no move at all to come back for it.`,
    choices: [
      { text: "Take the vest", cond: { notItem: "brigandine" }, fx: [{ k: "item", id: "brigandine" }] },
      { text: "Leave it" }
    ] });
