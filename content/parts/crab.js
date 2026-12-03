// Crab: an NPC-only feral body (the beach_crab foe). No genitals, no TF route (noTf on the form and every part keeps it out of random TF and the goal lists). ALL PROSE IS PLACEHOLDER.
FS.part("head", "crab", { name: "crab head", noun: "face", species: "crab", tags: ["crab"], noTf: true,
    desc: `[placeholder: a crab's flat, armoured front, eyes up on stalks]`, tf: `[placeholder]` });
FS.part("covering", "crab", { name: "crab shell", noun: "shell", color: "rust-red", species: "crab", tags: ["crab", "shelled"], noTf: true,
    desc: `[placeholder: a hard, rust-red carapace]`, tf: `[placeholder]` });
FS.part("arms", "crab", { name: "crab claws", noun: "claws", hand: "claw", species: "crab", tags: ["crab"], noTf: true,
    desc: `[placeholder: one big pinching claw and one small one]`, tf: `[placeholder]` });
FS.part("lowerBody", "crab", { name: "crab legs", noun: "legs", feet: "legs", species: "crab", tags: ["crab"], noTf: true, plan: "feral",
    desc: `[placeholder: eight jointed legs that scuttle sideways]`, tf: `[placeholder]` });
FS.species("crab", { label: "crab", endow: { cockLen: 1, vagDepth: 1, vagLoose: 1 }, shape: { girth: 0.2, ball: 0.1, flare: 1, flareName: "" },
  tfPriority: ["covering", "arms", "lowerBody", "head", "tail", "wings", "horns"],
  form: { name: "Crab", species: "crab", height: 45, build: "lean", noTf: true,
    parts: { head: "crab", covering: "crab", arms: "crab", lowerBody: "crab", tail: "none", wings: "none" },
    organs: { cock: null, pussy: null, breasts: 0 },
    desc: "[placeholder] A shore crab. NPC only." } });
