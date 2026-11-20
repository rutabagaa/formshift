// The Crown officer at the stocks (placeholder text: Writer fills it in).
FS.dialogue("crown_officer", {
  duty: { label: "[placeholder: speak to the Crown officer]", start: "hello",
    nodes: {
      hello: { say: `[placeholder: he looks you over][if wanted] (placeholder: and frowns, as if your face is familiar)[/if]`, again: `[placeholder: "Anything else, citizen?"]`,
        choices: [
          { text: "[placeholder: ask about the stocks]", next: "stocks" },
          { text: "[placeholder: ask about the Crown]", next: "crown" },
          { text: "[placeholder: leave]", next: "end" } ] },
      stocks: { say: `[placeholder: he explains the sentence board]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] },
      crown: { say: `[placeholder: he talks about the Crown Maritime Company]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] }
    } }
});
