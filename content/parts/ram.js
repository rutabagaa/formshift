// Ram and sheep: one species (id "ram") with two forms, on the bull/cow pattern. The ram form has horns and leans masc (femMod on the horns).
// The sheep form is fluffy, hornless, and leans femme (femMod on the wool). ALL PROSE IS PLACEHOLDER.
FS.part("head", "ram", { name: "ram head", noun: "muzzle", species: "ram", tags: ["ram"], flags: ["muzzled", "furred"],
    desc: `(placeholder) Your face is a sheep's face: a blunt muzzle and slightly sideways eyes.`,
    tf: `(placeholder) Your face pushes out into a blunt, woolly muzzle.` });
FS.part("horns", "ram_horns", { name: "ram horns", noun: "horns", species: "ram", tags: ["ram", "horns", "horned"], femMod: -25,
    desc: `(placeholder) A pair of heavy, curling ram horns frames your head.`,
    tf: `(placeholder) Heavy curling horns grow from your brow.` });
FS.part("covering", "ram", { name: "short wool", noun: "wool", color: "cream", species: "ram", tags: ["ram", "furred"], flags: ["furred"],
    desc: `(placeholder) A short, tight fleece covers you.`,
    tf: `(placeholder) A short tight fleece grows in.` });
FS.part("covering", "sheep", { name: "fluffy fleece", noun: "wool", color: "cream", species: "ram", tags: ["ram", "furred"], flags: ["furred", "fluffy"], femMod: 25,
    desc: `(placeholder) A thick, fluffy fleece covers you, soft and heavy.`,
    tf: `(placeholder) A thick fluffy fleece grows in and fills out.` });
FS.part("arms", "ram", { name: "ram arms", noun: "hands", species: "ram", tags: ["ram"],
    desc: `(placeholder) Your arms are sturdy, with blunt-nailed hands.`,
    tf: `(placeholder) Your arms thicken and your hands go blunt.` });
FS.part("lowerBody", "ram", { name: "ram legs", noun: "legs", feet: "hooves", species: "ram", tags: ["ram", "biped", "hooved"], flags: ["hoofed"],
    desc: `(placeholder) You stand on sturdy legs that end in cloven hooves.`,
    tf: `(placeholder) Your legs reshape and your feet harden into cloven hooves.` });
FS.part("tail", "ram", { name: "docked tail", noun: "tail", species: "ram", tags: ["ram", "tailed"], flags: ["furred"],
    desc: `(placeholder) A short, woolly tail sits over your rump.`,
    tf: `(placeholder) A short woolly tail pushes out above your rump.` });
FS.genitals("ram", {
  m: ["ram cock", "cock", ["cock", "male", "ram"], `(placeholder) Your ram cock is [cockadj] and [girthadj], with a slight downward curve[if balls], over [ballcount] balls the size of [ballobj][/if].`],
  f: ["sheep pussy", "pussy", ["pussy", "female", "ram"], `(placeholder) Your sheep pussy is a soft, wool-fringed slit, [vdepth] and [vloose].`],
  cards: []
});
FS.species("ram", {
  label: "ram", labelF: "sheep",
  endow: {"cockLen":7,"vagDepth":6,"vagLoose":2},
  shape: {"girth":0.22,"ball":0.28,"flare":1,"flareName":""},
  tfPriority: ["head","horns","covering","arms","lowerBody","tail","genitals"],
  form: { name: "Ram", species: "ram", height: 178, build: "stocky",
    parts: { head: "ram", horns: "ram_horns", covering: "ram", arms: "ram", lowerBody: "ram", tail: "ram", wings: "none" },
    desc: "(placeholder) Horned, stocky and close-fleeced. The horns lean the body masculine." },
  relieve: {
    cock: ["[placeholder][x]You take your [cock] in your [hand] and stroke until the edge is off.[if balls] Your [balls] hang below.[/if][|]You take the edge off.[/x]"],
    pussy: ["[placeholder][x]You rub your [pussy] with your [hand] until the edge is off.[|]You take the edge off.[/x]"],
    climaxCock: "[placeholder][x]You cum with a [sound], over your [hand].[|]You finish.[/x]",
    climaxPussy: "[placeholder][x]You cum with a [sound], thighs tight on your [hand].[|]You finish.[/x]"
  }
});
// The sheep form (bull/cow pattern): same species, fluffy covering, no horns, a softer build. The sheep *goal* also pushes toward female.
FS.form("sheep", { name: "Sheep", species: "ram", height: 165, build: "soft",
  parts: { head: "ram", horns: "none", covering: "sheep", arms: "ram", lowerBody: "ram", tail: "ram", wings: "none" },
  desc: "(placeholder) Soft, fluffy and hornless. The fleece leans the body feminine." });
