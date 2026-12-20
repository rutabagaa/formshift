// Slime: an NPC-only body (the saline_slime foe in the Perryn cave). No TF route (noTf on the form and every part). ALL PROSE IS PLACEHOLDER.
FS.part("head", "slime", { name: "slime crown", noun: "top", species: "slime", tags: ["slime"], noTf: true,
    desc: `[placeholder: a rounded crown of clear, salty gel]`, tf: `[placeholder]` });
FS.part("covering", "slime", { name: "slime skin", noun: "skin", color: "pale blue", species: "slime", tags: ["slime"], noTf: true,
    desc: `[placeholder: a slick, see-through skin of brine]`, tf: `[placeholder]` });
FS.part("arms", "slime", { name: "slime limbs", noun: "limbs", species: "slime", tags: ["slime"], noTf: true,
    desc: `[placeholder: soft reaching limbs that drip]`, tf: `[placeholder]` });
FS.part("lowerBody", "slime", { name: "slime base", noun: "base", species: "slime", tags: ["slime"], noTf: true, plan: "feral",
    desc: `[placeholder: a spreading puddle of a base that slides along the rock]`, tf: `[placeholder]` });
FS.species("slime", { label: "slime", endow: { cockLen: 1, vagDepth: 1, vagLoose: 1 }, shape: { girth: 0.2, ball: 0.2, flare: 1, flareName: "" },
  tfPriority: ["covering", "arms", "lowerBody", "head", "tail", "wings", "horns"],
  form: { name: "Slime", species: "slime", height: 120, build: "soft", noTf: true,
    parts: { head: "slime", covering: "slime", arms: "slime", lowerBody: "slime", tail: "none", wings: "none" },
    organs: { cock: null, pussy: null, breasts: 0 },
    desc: "[placeholder] A saline slime. NPC only." } });
