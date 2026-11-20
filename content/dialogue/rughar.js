// The ringed orc (placeholder text: Writer fills it in). Prose tags: see the npc file and docs/FORMATS.md (Gloryhole partners).
FS.dialogue("rughar", {
  talk: { label: "[placeholder: talk to the buff orc]", start: "hello",
    nodes: {
      hello: { say: `[placeholder: he pats his crotch; he still has your [stoleninches] inches[if !flag:stolen_inches] (you got them back)[/if]]`, again: `[placeholder: "Anything else?"]`,
        choices: [
          { text: "[placeholder: ask about the wall]", next: "wall" },
          { text: "[placeholder: ask his name]", once: true, fx: [{ k: "flag", f: "rughar_named" }], next: "name" },
          { text: "[placeholder: leave]", next: "end" } ] },
      name: { say: `[placeholder: he tells you his name is [npcname]]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] },
      wall: { say: `[placeholder: he talks about the gloryhole]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] }
    } }
});
