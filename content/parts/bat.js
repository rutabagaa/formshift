// Bat: an NPC-only feral body (the giant_bat foe in the Perryn cave). No TF route (noTf on the form and every part). ALL PROSE IS PLACEHOLDER.
FS.part("head", "bat", { name: "bat head", noun: "face", species: "bat", tags: ["bat"], noTf: true,
    desc: `[placeholder: a bat's blunt little face, big ears and small bright eyes]`, tf: `[placeholder]` });
FS.part("covering", "bat", { name: "bat fur", noun: "fur", color: "dark brown", species: "bat", tags: ["bat", "furred"], noTf: true,
    desc: `[placeholder: short dark fur]`, tf: `[placeholder]` });
FS.part("arms", "bat", { name: "bat wings", noun: "wings", species: "bat", tags: ["bat", "winged"], noTf: true,
    desc: `[placeholder: long arms stretched into leathery wings]`, tf: `[placeholder]` });
FS.part("lowerBody", "bat", { name: "bat feet", noun: "feet", species: "bat", tags: ["bat"], noTf: true, plan: "feral",
    desc: `[placeholder: small clawed feet made for hanging]`, tf: `[placeholder]` });
FS.species("bat", { label: "bat", endow: { cockLen: 1, vagDepth: 1, vagLoose: 1 }, shape: { girth: 0.2, ball: 0.2, flare: 1, flareName: "" },
  tfPriority: ["covering", "arms", "head", "lowerBody", "wings", "tail", "horns"],
  form: { name: "Bat", species: "bat", height: 60, build: "lean", noTf: true,
    parts: { head: "bat", covering: "bat", arms: "bat", lowerBody: "bat", tail: "none", wings: "none" },
    organs: { cock: null, pussy: null, breasts: 0 },
    desc: "[placeholder] A giant bat. NPC only." } });
