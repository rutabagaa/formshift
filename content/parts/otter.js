// The otter species: its label, body numbers, parts, genitals, form preset and relief text.
// Template and notes: content/README.md

FS.part("head", "otter", { name: "otter head", noun: "muzzle", species: "otter", tags: ["otter"],
    desc: `Your face is a round, whiskered otter's face, with small round ears and bright dark eyes.`,
    tf: `Your face rounds out into a whiskered otter's muzzle.` });

FS.part("covering", "otter", { name: "wet fur", noun: "fur", color: "brown", species: "otter", tags: ["otter", "furred"],
    desc: `Dense brown fur covers you, always a little damp and smelling of salt.`,
    tf: `Dense brown fur grows in, already damp.` });

FS.part("arms", "otter", { name: "otter paws", noun: "paws", species: "otter", tags: ["otter"], cards: ["Feint"],
    desc: `Your hands are webbed paws with short claws and tough dark pads.`,
    tf: `Your hands web between the fingers and your palms go to dark pads.` });

FS.part("lowerBody", "otter", { name: "otter legs", noun: "legs", species: "otter", tags: ["otter", "biped"], heightMod: -8,
    desc: `You stand on short, strong legs with webbed feet.`,
    tf: `Your legs shorten and your feet web.`,
    passives: [{ id: "slippery", text: "Slippery: start every combat with 2 block.", mods: { openBlock: 2 } }] });

FS.part("tail", "otter", { name: "otter tail", noun: "tail", species: "otter", tags: ["otter", "tailed"],
    desc: `A thick, muscular tail, flat underneath, trails behind you.`,
    tf: `A thick, muscular tail grows out above your rump.` });

FS.genitals("otter", {
  m: ["otter cock", "cock", ["cock", "male", "otter"], `Your otter cock slides out of its furry sheath when you are excited: [cocklen] inches long and [cockgirth] inches thick, with balls the size of [ballobj] under it.`],
  f: ["otter pussy", "pussy", ["pussy", "female", "otter"], `Your otter pussy is a damp slit in dark fur, [vdepth] inches deep and [vloose].`],
  cards: ["Charm"]
});

FS.species("otter", {
  label: "otter-morph",
  endow: {"cockLen":6,"vagDepth":5.5,"vagLoose":2},
  shape: {"girth":0.2,"ball":0.26,"flare":1,"flareName":""},
  tfPriority: ["tail","head","covering","arms","lowerBody","wings","horns","genitals"],
  form: { name: "Otter-morph", species: "otter", height: 168, torso: "soft",
            parts: { head: "otter", covering: "otter", arms: "otter", lowerBody: "otter", tail: "otter", wings: "none" },
            desc: "Sleek, wet and salty." },
  relieve: {
    cock: ["[x]Your otter cock slides out of its sheath into your paw, [cocklen] inches of it, and you work it with quick, wet strokes.[|]You take the edge off with a few quick strokes.[/x]"],
    pussy: ["[x]You rub your damp otter pussy through the fur and slip two fingers in, [vdepth] inches deep.[|]You take the edge off with a few quick touches.[/x]"],
    climaxCock: "[x]You come with a chirp, hips twitching, and the fur at your belly gets sticky.[|]You finish with a long breath out.[/x]",
    climaxPussy: "[x]You come with a chirp, thighs shaking, soaking the fur.[|]You finish with a long breath out.[/x]"
  }
});
