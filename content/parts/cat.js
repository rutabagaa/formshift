// Generic feline (species id "cat"). Panther, leopard and cougar are variants that share these parts (content/variants/felines.js).
// Lion is its own species and is not reused here. Several breast rows by default. ALL PROSE IS PLACEHOLDER.
FS.part("head", "cat", { name: "cat head", noun: "muzzle", species: "cat", tags: ["cat", "feline"], flags: ["muzzled", "furred"],
    desc: `(placeholder) Your face is a cat's: a short muzzle, a pink nose, and pointed ears.`,
    tf: `(placeholder) Your face shortens into a cat's muzzle, and your ears point.` });
FS.part("covering", "cat", { name: "cat fur", noun: "fur", color: "tawny", species: "cat", tags: ["cat", "furred", "feline"], flags: ["furred"],
    desc: `(placeholder) Short tawny fur covers you.`,
    tf: `(placeholder) Short tawny fur grows in.` });
FS.part("arms", "cat", { name: "cat paws", noun: "paws", species: "cat", tags: ["cat", "clawed", "feline"], flags: ["pawed", "padded"],
    desc: `(placeholder) Your hands are padded paws with retractable claws.`,
    tf: `(placeholder) Your hands pad out into paws, and the claws tuck away.` });
FS.part("lowerBody", "cat", { name: "cat legs", noun: "legs", feet: "paws", species: "cat", tags: ["cat", "biped", "feline"], flags: ["pawed", "padded"],
    desc: `(placeholder) You stand on lithe digitigrade legs that end in paws.`,
    tf: `(placeholder) Your legs slim and your feet pad out into paws.` });
FS.part("tail", "cat", { name: "cat tail", noun: "tail", species: "cat", tags: ["cat", "tailed", "feline"], flags: ["furred", "long"],
    desc: `(placeholder) A long, flexible cat's tail follows you.`,
    tf: `(placeholder) A long cat's tail grows out above your rump.` });
FS.genitals("cat", {
  m: ["cat cock", "cock", ["cock", "male", "cat"], `(placeholder) Your cat cock is [cockadj] and [girthadj], barbed and sheathed[if balls], over [ballcount] balls the size of [ballobj][/if].`],
  f: ["cat pussy", "pussy", ["pussy", "female", "cat"], `(placeholder) Your cat pussy is a soft furred slit, [vdepth] and [vloose].`],
  cards: []
});
FS.species("cat", {
  label: "feline",
  endow: {"cockLen":6,"vagDepth":5,"vagLoose":2},
  shape: {"girth":0.2,"ball":0.22,"flare":1,"flareName":""},
  tfPriority: ["head","covering","arms","lowerBody","tail","horns","genitals"],
  form: { name: "Feline", species: "cat", height: 172, build: "lithe",
    parts: { head: "cat", covering: "cat", arms: "cat", lowerBody: "cat", tail: "cat", wings: "none" },
    organs: { breastRows: [{ size: 3 }, { size: 2 }, { size: 2 }] },
    gender: { breastRows: 3 },
    desc: "(placeholder) Lithe, short-muzzled and pawed, with several rows of breasts. Panther, leopard and cougar are variants of this body." },
  relieve: {
    cock: ["[placeholder][x]You take your [cock] in your [hand] and stroke until the edge is off.[if balls] Your [balls] hang below.[/if][|]You take the edge off.[/x]"],
    pussy: ["[placeholder][x]You rub your [pussy] with your [hand] until the edge is off.[|]You take the edge off.[/x]"],
    climaxCock: "[placeholder][x]You cum with a [sound], over your [hand].[|]You finish.[/x]",
    climaxPussy: "[placeholder][x]You cum with a [sound], thighs tight on your [hand].[|]You finish.[/x]"
  }
});
