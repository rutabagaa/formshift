// Perryn Cave: the Seal Witch's grotto (content/enemies/seal_witch.js). Placeholder prose.
FS.event("p_seal_witch", { r: "local", at: "perryn", area: "cave", h: 1, warn: "tf", cooldown: 48,
    blurb: "Blue firelight in the back of the cave.", title: "The Witch in the Grotto",
    text: `[placeholder: deep in the cave, a seal-woman stirs a shell over a blue fire and hums. She sees you, smiles, and points her wand at your middle.]`,
    choices: [
      { text: "Fight her", fx: [{ k: "combat", enemy: "seal_witch" }] },
      { text: "[placeholder] Talk your way past", check: { stat: "charm", dc: 55 },
        pass: { text: `[placeholder: she laughs and lets you go with a pinch on the way]`, xp: 3 },
        fail: { text: `[placeholder: she isn't charmed; a hex catches you as you back off]`, fx: [{ k: "grow", what: "plump", n: 1 }] } },
      { text: "Back away" }
    ] });
