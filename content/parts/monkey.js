// Monkey: needed as the species for the feral monkey form. ALL PROSE IS PLACEHOLDER.
// Feral monkey keeps grip (planFlags), so it can still hold and use simple items, and it can climb (notPlanFlags drops noClimb).
FS.part("head", "monkey", { name: "monkey head", noun: "face", species: "monkey", tags: ["monkey"], flags: ["muzzled", "furred"],
    desc: `(placeholder) Your face is a monkey's: a short muzzle, bright eyes and expressive ears.`,
    tf: `(placeholder) Your face shortens and rounds into a monkey's.` });
FS.part("covering", "monkey", { name: "monkey fur", noun: "fur", color: "brown", species: "monkey", tags: ["monkey", "furred"], flags: ["furred"],
    desc: `(placeholder) Short brown fur covers you, thinner at the face and palms.`,
    tf: `(placeholder) Short brown fur grows in over your skin.` });
FS.part("arms", "monkey", { name: "monkey hands", noun: "hands", hand: "hand", species: "monkey", tags: ["monkey"], flags: ["pawed", "padded"],
    desc: `(placeholder) Your arms are long, ending in clever, gripping hands.`,
    tf: `(placeholder) Your arms lengthen and your hands find a sure, clever grip.` });
FS.part("lowerBody", "monkey", { name: "monkey legs", noun: "legs", feet: "feet", species: "monkey", tags: ["monkey", "biped"], flags: ["pawed", "padded"], plan: "biped",
    desc: `(placeholder) You stand on long, bent legs that end in gripping feet.`,
    tf: `(placeholder) Your legs reshape, long and sprung, with gripping feet.` });
FS.part("lowerBody", "monkey_feral", { name: "feral monkey body", noun: "legs", feet: "feet", species: "monkey", tags: ["monkey"], flags: ["pawed", "padded"],
    plan: "feral", planFlags: ["grip"], notPlanFlags: ["noClimb"],
    desc: `(placeholder) You move on all fours like a monkey, long-limbed and low, but your hands still grip.`,
    tf: `(placeholder) You drop to all fours; your body is a monkey's now, and your hands still know how to hold.`,
    cards: ["Pounce", "Maul", "Buck"] });
FS.part("tail", "monkey", { name: "monkey tail", noun: "tail", species: "monkey", tags: ["monkey", "tailed"], flags: ["long"],
    desc: `(placeholder) A long, prehensile tail curls behind you.`,
    tf: `(placeholder) A long, grasping tail grows out above your rump.` });
FS.genitals("monkey", {
  m: ["monkey cock", "cock", ["cock", "male", "monkey"], `(placeholder) Your monkey cock is [cockadj] and [girthadj][if balls], over [ballcount] balls the size of [ballobj][/if].`],
  f: ["monkey pussy", "pussy", ["pussy", "female", "monkey"], `(placeholder) Your monkey pussy is a neat slit, [vdepth] and [vloose].`],
  cards: []
});
FS.species("monkey", {
  label: "monkey",
  endow: {"cockLen":5,"vagDepth":5,"vagLoose":2},
  shape: {"girth":0.2,"ball":0.22,"flare":1,"flareName":""},
  tfPriority: ["head","covering","arms","lowerBody","tail","horns","genitals"],
  form: { name: "Monkey", species: "monkey", height: 140, build: "wiry",
    parts: { head: "monkey", covering: "monkey", arms: "monkey", lowerBody: "monkey", tail: "monkey", wings: "none" },
    desc: "(placeholder) A biped monkey-morph, long-limbed, with a gripping tail." },
  relieve: {
    cock: ["[placeholder][x]You take your [cock] in your [hand] and stroke until the edge is off.[if balls] Your [balls] hang below.[/if][|]You take the edge off.[/x]"],
    pussy: ["[placeholder][x]You rub your [pussy] with your [hand] until the edge is off.[|]You take the edge off.[/x]"],
    climaxCock: "[placeholder][x]You cum with a [sound], over your [hand].[|]You finish.[/x]",
    climaxPussy: "[placeholder][x]You cum with a [sound], thighs tight on your [hand].[|]You finish.[/x]"
  }
});
FS.form("feral_monkey", { name: "Feral monkey", species: "monkey", height: 130, build: "wiry",
    parts: { head: "monkey", covering: "monkey", arms: "monkey", lowerBody: "monkey_feral", tail: "monkey", wings: "none" },
    desc: "(placeholder) A four-limbed monkey that still has a clever grip, and can climb." });
