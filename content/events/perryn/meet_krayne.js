// Meeting Krayne in person. Refuse and he won't see you personally; the harbour office (bounty, impound, stolen ship) stays open through his clerk (svc_harbour_office).
FS.event("meet_krayne", { r: "local", at: "perryn", area: "southern_docks", meets: "krayne", npc: "krayne", h: 1,
    blurb: "A heron with a clipboard wants a word.", title: "Mooring Fees",
    text: `(placeholder) A tall heron in a stiff coat steps into your path, clipboard first. Mooring fees, he says. Overdue.`,
    choices: [
      { text: "Pay the fee (5 coin).", cond: { coinGte: 5 }, fx: [{ k: "coin", n: -5 }, { k: "unlockNpc", id: "krayne" }], next: "meet_krayne_ok" },
      { text: "\"I've only just arrived. Can we let the fee go?\"", check: { stat: "charm", dc: 70 },
        pass: { text: `(placeholder) He sighs, makes a note, and lets it go. "Hm. Yes. Come by the office if you need anything. Properly."`, fx: [{ k: "unlockNpc", id: "krayne" }] },
        fail: { text: `(placeholder) He does not care for that. He makes a note, a long one, and walks off.` } },
      { text: "\"You can shove your clipboard.\"", fx: [{ k: "loseNpc", id: "krayne" }], next: "meet_krayne_lost" } ] });
FS.scene("meet_krayne_ok", { text: `(placeholder) He counts the coin twice, stamps something, and introduces himself: Elias Krayne, harbour-master.` });
FS.scene("meet_krayne_lost", { text: `(placeholder) He looks at you over his spectacles for a long time. From now on, you'll be dealing with his clerk.` });
