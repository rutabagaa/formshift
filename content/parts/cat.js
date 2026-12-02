// Generic feline (species id "cat"). Panther, leopard and cougar are variants that share these parts (content/variants/felines.js).
// Lion is its own species and is not reused here. Several breast rows by default. ALL PROSE IS PLACEHOLDER.
FS.part("head", "cat", { name: "cat head", noun: "muzzle", species: "cat", tags: ["cat", "feline"], flags: ["muzzled", "furred"],
    desc: `Your face is a cat's: a short, broad muzzle with a small, soft nose, eyes with slit pupils, and pointed ears that [pick]turn to every sound[|]flatten when you are annoyed[/pick].`,
    tf: `Your face shortens and broadens into a cat's muzzle; your nose shrinks, your ears climb to sharp points, and your pupils narrow to slits.` });
FS.part("covering", "cat", { name: "cat fur", noun: "fur", color: "tawny", species: "cat", tags: ["cat", "furred", "feline"], flags: ["furred"],
    desc: `Short, soft [furcolor] fur covers you, sleek and close, [pick]thinning to a fine down along the belly[|]glossy over the back and shoulders[/pick][if multirow]; it is softest along the rows of breasts that run down your chest and belly, [rowcount] in all[/if].`,
    tf: `Short, soft [furcolor] fur grows in over your skin, sleek and close, and your body warms under it[if multirow]; it thins to a fine down along the rows of breasts on your chest and belly[/if].` });
FS.part("arms", "cat", { name: "cat paws", noun: "paws", species: "cat", tags: ["cat", "clawed", "feline"], flags: ["pawed", "padded"],
    desc: `Your hands are soft, padded paws with curved claws that slide out when you want them and tuck away when you do not; [pick]the pads are warm and quiet on every surface[|]you knead whatever you touch for the pleasure of it[/pick].`,
    tf: `Your hands pad out into soft paws; your fingers shorten, thick pads form beneath them, and your nails curve into claws that slide in and out at your will.` });
FS.part("lowerBody", "cat", { name: "cat legs", noun: "legs", feet: "paws", species: "cat", tags: ["cat", "biped", "feline"], flags: ["pawed", "padded"],
    desc: `You stand on lithe, digitigrade legs that end in soft, padded paws; you move [pick]without a sound[|]with a flowing, balanced grace[/pick].`,
    tf: `Your legs slim and your heels lift, the joints bending back, and your feet narrow into soft, padded paws that land without a sound.` });
FS.part("tail", "cat", { name: "cat tail", noun: "tail", species: "cat", tags: ["cat", "tailed", "feline"], flags: ["furred", "long"],
    desc: `A long, flexible tail follows you, [pick]curling at the tip when you are curious[|]rising straight up when you are pleased[/pick].`,
    tf: `A tail grows out above your rump, long, slender, and furred, and its tip curls and uncurls as it learns to move.` });
FS.genitals("cat", {
  m: ["cat cock", "cock", ["cock", "male", "cat"], `Your cat cock is [cockadj] and [girthadj], kept in a furred sheath until you are aroused, and its head is ringed with small, backward-pointing barbs[if balls]; [ballcount] [ballsadj] balls, the size of [ballobj], hang snug beneath it[/if].`, `Your cock reshapes, [cockadj] and [girthadj], and [cockcolor] along its length; a furred sheath forms around it, and small barbs rise in a ring beneath the head until it is a cat's own[if balls], while [ballcount] [ballsadj] balls, the size of [ballobj], settle close beneath it[/if].`],
  f: ["cat pussy", "pussy", ["pussy", "female", "cat"], `Your cat pussy is a soft, furred slit, [vdepth] and [vloose], that goes warm and slick when you are aroused.`, `Your sex softens into a furred slit, [vdepth] and [vloose], warm and quick to go slick.`],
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
    desc: "A lithe, short-muzzled feline with padded paws, a long tail, and rows of breasts down the chest and belly; panther, leopard and cougar are variants of this body." },
  relieve: {
    cock: ["[placeholder][x]You take your [cock] in your [hand] and stroke until the edge is off.[if balls] Your [balls] hang below.[/if][|]You take the edge off.[/x]"],
    pussy: ["[placeholder][x]You rub your [pussy] with your [hand] until the edge is off.[|]You take the edge off.[/x]"],
    climaxCock: "[placeholder][x]You cum with a [sound], over your [hand].[|]You finish.[/x]",
    climaxPussy: "[placeholder][x]You cum with a [sound], thighs tight on your [hand].[|]You finish.[/x]"
  }
});
