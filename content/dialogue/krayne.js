// Elias Krayne, the harbourmaster (placeholder text: Writer fills it in). His charts are one way to discover islands early.
FS.dialogue("krayne", {
  office: { label: "Call at the harbour office", start: "hello",
    nodes: {
      hello: { say: `[placeholder: greeting]`, again: `[placeholder: "Something else?"]`,
        choices: [
          { text: "[placeholder: ask about the resort island to the east]", once: true, fx: [{ k: "unlock", f: "found_tsuzumi", island: "tsuzumi" }, { k: "flag", f: "heard_dragons" }], next: "tsuzumi" },
          { text: "[placeholder: ask about the farm island the barges sail to]", once: true, fx: [{ k: "unlock", f: "found_angus", island: "stangus" }], next: "angus" },
          { text: "[placeholder: ask where the dragons come from]", once: true, cond: { flag: "heard_dragons" }, ifUnmet: "hide", fx: [{ k: "unlock", f: "scalefall_open", island: "scalefall" }], next: "scalefall" },
          { text: "[placeholder: leave]", next: "end" } ] },
      tsuzumi: { say: `[placeholder: he reads you the entry for Tsuzumi Isle, and mentions dragons among its guests]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] },
      angus: { say: `[placeholder: he reads you the entry for St. Angus]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] },
      scalefall: { say: `[placeholder: he finds an old bearing for Scalefall in the back of the ledger]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] }
    } }
});
