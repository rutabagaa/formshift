// The Lantern Guild fixer (placeholder text and name: Writer fills it in).
FS.dialogue("lantern_fixer", {
  deal: { label: "Talk to the fixer", start: "hello",
    end: { fx: [{ k: "learnName" }] },   // name is a placeholder; no line actually introduces it
    nodes: {
      hello: { say: `"You're new." It isn't a question. "New's fine. New doesn't owe anybody yet." She tips her head at the lantern. "If you're after work, I might have some, now and then. If you're after trouble, you've found the right bridge."`, again: `"What else?"`,
        choices: [
          { text: "\"So what's the Lantern Guild, exactly?\"", once: true, fx: [{ k: "affection", n: 2 }], next: "guild" },
          { text: "Leave.", next: "end" } ] },
      guild: { say: `"We keep the lights on down here." She smiles, with a lot of teeth. "Somebody has to. The Freeholders don't come under the bridge, and the Crown only comes down with a warrant, so if you've got a problem in the Underdock, you bring it to a lantern, and a lantern sorts it out. For a fee." She shrugs. "That's about all you need to know, for now."`, choices: [{ text: "Ask something else.", back: "hello" }] }
    } }
});
