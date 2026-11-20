// The Clydesdale (placeholder text: Writer fills it in). Prose tags: see the npc file and docs/FORMATS.md (Gloryhole partners).
FS.dialogue("clydesdale", {
  talk: { label: "[placeholder: talk to the clydesdale]", start: "hello",
    nodes: {
      hello: { say: `[placeholder: he looks you over and winks; he got your [clydesdaletook][if flag:clydesdale_gave:pussy] and left you a mare's pussy[/if][if flag:clydesdale_gave:cock] and left you a horsecock[/if]]`, again: `[placeholder: "Anything else?"]`,
        choices: [
          { text: "[placeholder: ask about the wall]", next: "wall" },
          { text: "[placeholder: leave]", next: "end" } ] },
      wall: { say: `[placeholder: he talks about the gloryhole]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] }
    } }
});
