// Fox is the base species. Kitsune is a form that reuses every fox part and adds a multi-tail (no duplicated fox parts). ALL PROSE IS PLACEHOLDER.
// The name is Kitsune, not kitsune-folk. Species id stays "fox"; the multi-tail is tagged kitsune, so [if kitsune] works once you have it.
FS.part("head", "fox", { name: "fox head", noun: "muzzle", species: "fox", tags: ["fox"], flags: ["muzzled", "furred"],
    desc: `(placeholder) Your face is a fox's: a narrow muzzle, pointed ears, and sharp eyes.`,
    tf: `(placeholder) Your face lengthens into a fox's muzzle, and your ears point.` });
FS.part("covering", "fox", { name: "fox fur", noun: "fur", color: "russet", species: "fox", tags: ["fox", "furred"], flags: ["furred"],
    desc: `(placeholder) Short russet fur covers you, paler on the chest and muzzle.`,
    tf: `(placeholder) Russet fur grows in.` });
FS.part("arms", "fox", { name: "fox paws", noun: "paws", species: "fox", tags: ["fox"], flags: ["pawed", "padded"],
    desc: `(placeholder) Your hands are slender padded paws with black claws.`,
    tf: `(placeholder) Your hands slim into padded paws.` });
FS.part("lowerBody", "fox", { name: "fox legs", noun: "legs", feet: "paws", species: "fox", tags: ["fox", "biped"], flags: ["pawed", "padded"],
    desc: `(placeholder) You stand on slender digitigrade legs that end in paws.`,
    tf: `(placeholder) Your legs slim and your feet pad out into paws.` });
FS.part("tail", "fox", { name: "fox tail", noun: "tail", species: "fox", tags: ["fox", "tailed"], flags: ["furred", "fluffy", "long"],
    desc: `(placeholder) A long, bushy fox tail follows you.`,
    tf: `(placeholder) A long bushy tail grows out above your rump.` });
FS.part("tail", "kitsune_tails", { name: "many tails", noun: "tails", species: "fox", tags: ["fox", "kitsune", "tailed"], flags: ["furred", "fluffy", "long"],
    desc: `(placeholder) Several fluffy tails fan behind you. [placeholder: the number and how they move]`,
    tf: `(placeholder) Your tail splits and fills out into several fluffy tails.` });
FS.genitals("fox", {
  m: ["fox cock", "cock", ["cock", "male", "fox"], `(placeholder) Your fox cock is [cockadj] and [girthadj], sheathed, with a swelling knot[if balls], over [ballcount] balls the size of [ballobj][/if].`],
  f: ["fox pussy", "pussy", ["pussy", "female", "fox"], `(placeholder) Your fox pussy is a neat furred slit, [vdepth] and [vloose].`],
  cards: []
});
FS.species("fox", {
  label: "fox",
  endow: {"cockLen":6,"vagDepth":5,"vagLoose":1},
  shape: {"girth":0.2,"ball":0.25,"flare":1.4,"flareName":"knot"},
  tfPriority: ["head","covering","arms","lowerBody","tail","horns","genitals"],
  form: { name: "Fox", species: "fox", height: 170, build: "lean",
    parts: { head: "fox", covering: "fox", arms: "fox", lowerBody: "fox", tail: "fox", wings: "none" },
    desc: "(placeholder) Lean, russet and sharp-faced. The generic fox body; Kitsune is a form on top of these parts." },
  relieve: {
    cock: ["[placeholder][x]You take your [cock] in your [hand] and stroke until the edge is off.[if balls] Your [balls] hang below.[/if][|]You take the edge off.[/x]"],
    pussy: ["[placeholder][x]You rub your [pussy] with your [hand] until the edge is off.[|]You take the edge off.[/x]"],
    climaxCock: "[placeholder][x]You cum with a [sound], over your [hand].[|]You finish.[/x]",
    climaxPussy: "[placeholder][x]You cum with a [sound], thighs tight on your [hand].[|]You finish.[/x]"
  }
});
FS.form("kitsune", { name: "Kitsune", species: "fox", height: 170, build: "lean",
  parts: { head: "fox", covering: "fox", arms: "fox", lowerBody: "fox", tail: "kitsune_tails", wings: "none" },
  desc: "(placeholder) A fox body with several tails. The name is Kitsune, not kitsune-folk." });
