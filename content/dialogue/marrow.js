// Marrow, the Fishery forewoman (placeholder text: Writer fills it in).
FS.dialogue("marrow", {
  talk: { label: "Talk to the forewoman", start: "hello",
    nodes: {
      hello: { say: `[placeholder: greeting]`, again: `[placeholder: "Well?"]`,
        choices: [
          { text: "[placeholder: ask about the Fishery]", once: true, fx: [{ k: "affection", n: 2 }], next: "fishery" },
          { text: "[placeholder: leave]", next: "end" } ] },
      fishery: { say: `[placeholder: she tells you about the Fishery and its crews]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] }
    } }
});
