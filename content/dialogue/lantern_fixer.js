// The Lantern Guild fixer (placeholder text and name: Writer fills it in).
FS.dialogue("lantern_fixer", {
  deal: { label: "Talk to the fixer", start: "hello",
    nodes: {
      hello: { say: `[placeholder: greeting]`, again: `[placeholder: "What else?"]`,
        choices: [
          { text: "[placeholder: ask what the Lantern Guild does]", once: true, fx: [{ k: "affection", n: 2 }], next: "guild" },
          { text: "[placeholder: leave]", next: "end" } ] },
      guild: { say: `[placeholder: she tells you as little as she can]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] }
    } }
});
