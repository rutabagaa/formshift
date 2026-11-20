// The fennec species: its label, body numbers, parts, genitals, form preset and relief text.
// Template and notes: content/README.md

FS.part("head", "fennec", { name: "fennec head", noun: "muzzle", species: "fennec", tags: ["fennec", "furred"],
    desc: `Your face is a small fox's face with huge ears that turn toward every sound.`,
    tf: `Your face narrows into a small fox's muzzle and your ears grow huge.` });

FS.part("covering", "fennec", { name: "sand fur", noun: "fur", color: "sandy", species: "fennec", tags: ["fennec", "furred"],
    desc: `Pale sand-coloured fur covers you, soft and thick.`,
    tf: `Soft, pale sand-coloured fur grows in.` });

FS.part("arms", "fennec", { name: "fennec paws", noun: "paws", species: "fennec", tags: ["fennec"], cards: ["Quick Strike"],
    desc: `Your hands are small padded paws with neat black claws.`,
    tf: `Your hands shrink into small padded paws.` });

FS.part("lowerBody", "fennec", { name: "fennec legs", noun: "legs", species: "fennec", tags: ["fennec", "biped"], heightMod: -10,
    desc: `You stand on light legs that bend backward at the ankle, with padded feet.`,
    tf: `Your legs go light and your feet pad out.`,
    passives: [{ id: "fleet", text: "Fleet: +1 block at the start of each turn.", mods: { startBlock: 1 } }] });

FS.part("tail", "fennec", { name: "fennec tail", noun: "tail", species: "fennec", tags: ["fennec", "tailed"],
    desc: `A bushy tail with a dark tip swings behind you.`,
    tf: `A bushy, dark-tipped tail grows out above your rump.` });

FS.genitals("fennec", {
  m: ["fennec cock", "cock", ["cock", "male", "fennec"], `Your fennec cock slides out of its sheath when you are worked up: [cocklen] inches long and [cockgirth] inches thick, swelling to [flare] inches across at the knot.`],
  f: ["fennec pussy", "pussy", ["pussy", "female", "fennec"], `Your fennec pussy is a small, neat slit in pale fur, [vdepth] inches deep and [vloose].`],
  cards: ["Wink"]
});
// Alyssa's own (npc body field genitals: "fennec_vulpine_f"): placeholder desc for Writer.
FS.part("genitals", "fennec_vulpine_f", { name: "vulpine pussy", noun: "pussy", species: "fennec", tags: ["pussy", "female", "fennec", "vulpine", "pierced"],
  desc: `(placeholder) Your vulpine pussy is dark and puffy, [vdepth] inches deep and [vloose], with a little gold ring through it.`, cards: ["Wink"] });

// Canine genitals set (used by the Gloryhole's "picky canine" outcome): sheath and knot, with balls. Same species numbers as the fennec parts.
FS.part("genitals", "canine_m", { color: "red", name: "canine cock", noun: "cock", species: "fennec", tags: ["cock", "male", "fennec"], cards: ["Wink"],
  desc: `[placeholder: a canine cock in a furred sheath, [cocklen] inches long, swelling to [flare] inches at the knot, over balls the size of [ballobj]]`,
  tf: `[placeholder: your cock is a canine one now: sheath, knot and a heavy pair of balls]` });
FS.part("genitals", "canine_f", { color: "red", name: "canine pussy", noun: "pussy", species: "fennec", tags: ["pussy", "female", "fennec"], cards: ["Wink"],
  desc: `[placeholder: a canine pussy in pale fur, [vdepth] inches deep and [vloose]]`,
  tf: `[placeholder: your pussy is a canine one now, furred and warm]` });

FS.species("fennec", {
  label: "fennec-morph",
  endow: {"cockLen":5,"vagDepth":5,"vagLoose":1},
  shape: {"girth":0.21,"ball":0.27,"flare":1.4,"flareName":"knot"},
  tfPriority: ["tail","head","covering","arms","lowerBody","wings","horns","genitals"],
  form: { name: "Fennec-morph", species: "fennec", height: 158, torso: "lean",
            parts: { head: "fennec", covering: "fennec", arms: "fennec", lowerBody: "fennec", tail: "fennec", wings: "none" },
            desc: "Small, quick and big-eared." },
  relieve: {
    cock: ["[x]Your fennec cock slides out of its sheath into your paw, [cocklen] inches of it, with the knot swelling at the base. You stroke it quick and hard.[|]You take the edge off with a few quick strokes.[/x]"],
    pussy: ["[x]You rub your small fennec pussy and slip a finger in, then two.[|]You take the edge off with a few quick touches.[/x]"],
    climaxCock: "[x]You come with a yip, knot swollen, spurting in pulses.[|]You finish with a long breath out.[/x]",
    climaxPussy: "[x]You come with a yip, clenching hard, ears flat.[|]You finish with a long breath out.[/x]"
  }
});
