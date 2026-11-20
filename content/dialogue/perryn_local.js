// The human Perryn local (placeholder text and name: Writer fills it in).
FS.dialogue("perryn_local", {
  chat: { label: "Chat with the stallholder", start: "hello",
    nodes: {
      hello: { say: `[placeholder: greeting]`, again: `[placeholder: "Anything else?"]`,
        choices: [
          { text: "[placeholder: ask where the good fruit comes from]", once: true, fx: [{ k: "unlock", f: "found_angus", island: "stangus" }], next: "angus" },
          { text: "[placeholder: leave]", next: "end" } ] },
      angus: { say: `[placeholder: he says it comes off the cattle barges from St. Angus]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] }
    } }
});
