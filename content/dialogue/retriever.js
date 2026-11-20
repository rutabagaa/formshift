// The retriever (placeholder text: Writer fills it in). Prose tags: see the npc file and docs/FORMATS.md (Gloryhole partners).
FS.dialogue("retriever", {
  talk: { label: "[placeholder: talk to the retriever]", start: "hello",
    nodes: {
      hello: { say: `[placeholder: he grins and wags; he got your [retrievertook][if flag:retriever_gave:pussy] and left you a pussy[/if][if flag:retriever_gave:cock] and left you his kind of cock[/if]]`, again: `[placeholder: "Anything else?"]`,
        choices: [
          { text: "[placeholder: ask about the wall]", next: "wall" },
          { text: "[placeholder: leave]", next: "end" } ] },
      wall: { say: `[placeholder: he talks about the gloryhole]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] }
    } }
});
