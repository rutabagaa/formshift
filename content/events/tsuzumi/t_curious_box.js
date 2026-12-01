// Loot source for the Chastity Belt (no longer sold). The Small Iron Key is still sold at the curio stall while the belt is worn. Placeholder text.
FS.event("t_curious_box", { r: "local", at: "tsuzumi", area: "springs", once: true, blurb: "A small iron box, unlabelled.", title: "A Curious Box", h: 1,
    text: `[placeholder: a small iron box has been left on the stone by the springs, unlabelled. Inside is a narrow iron belt with a lock, and no key.]`,
    choices: [
      { text: "Take the belt", cond: { notItem: "chastity_belt" }, fx: [{ k: "item", id: "chastity_belt" }] },
      { text: "Shut the box and walk on" }
    ] });
