// The human Perryn local (placeholder text and name: Writer fills it in). Branches: ned_work, ned_family, ned_town, ned_rumour.
FS.dialogue("perryn_local", {
  chat: { label: "Chat with the stallholder", start: "hello",
    nodes: {
      hello: { say: `[placeholder: greeting]`, again: `[placeholder: "Anything else?"]`,
        choices: [
          { text: "[placeholder: ask where the good fruit comes from]", once: true, fx: [{ k: "unlock", f: "found_angus", island: "stangus" }], next: "angus" },
          { text: "[placeholder: ask about his stall]", next: "ned_work" },
          { text: "[placeholder: ask about his family]", next: "ned_family" },
          { text: "[placeholder: ask what Perryn is like]", next: "ned_town" },
          { text: "[placeholder: ask what people are saying]", next: "ned_rumour" },
          { text: "[placeholder: leave]", next: "end" } ] },
      angus: { say: `[placeholder: he says it comes off the cattle barges from St. Angus]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] },
      ned_work: { say: `[placeholder: he talks about his stall]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] },
      ned_family: { say: `[placeholder: he talks about his family]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] },
      ned_town: { say: `[placeholder: he talks about Perryn]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] },
      ned_rumour: { say: `[placeholder: he passes on a rumour]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] }
    } }
});
