// Meeting Ned Pike (perryn_local, skewer seller). He can't be lost: a failed haggle just doesn't unlock him, and the event comes back.
FS.event("meet_ned", { r: "local", at: "perryn", area: "market_street", time: ["morning", "afternoon"], meets: "perryn_local", npc: "perryn_local", h: 1,
    blurb: "A skewer seller waves one under your nose.", title: "Something on a Stick",
    text: `(placeholder) A skewer seller waves something grilled and dripping under your nose. "Two coin. Best on the street."`,
    choices: [
      { text: "Buy one (2 coin).", cond: { coinGte: 2 }, fx: [{ k: "coin", n: -2 }, { k: "unlockNpc", id: "perryn_local" }], next: "meet_ned_ok" },
      { text: "\"Two coin for a skewer? I'll give you one.\"", check: { stat: "charm", dc: 60 },
        pass: { text: `(placeholder) He laughs and lets you have it for one. You'll be back, he says.`, fx: [{ k: "coin", n: -1 }, { k: "unlockNpc", id: "perryn_local" }] },
        fail: { text: `(placeholder) He snorts and turns to the next customer. Maybe another day.` } },
      { text: "Walk past." } ] });
FS.scene("meet_ned_ok", { text: `(placeholder) It's good. He tells you his name, Ned, and that he's here most days.` });
