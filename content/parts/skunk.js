// The skunk species. ALL PROSE IS PLACEHOLDER.
FS.part("head", "skunk", { name: "skunk head", noun: "muzzle", species: "skunk", tags: ["skunk"], flags: ["muzzled", "furred"],
    desc: `Your face is a skunk's: a pointed muzzle with a small, damp nose, rounded ears set well apart, and a bold stripe of contrasting fur that runs up from your brow and over your head.`,
    tf: `Your face narrows into a pointed muzzle; your nose shrinks and goes damp, your ears round, and a stripe of contrasting fur grows in from your brow.` });
FS.part("covering", "skunk", { name: "skunk fur", noun: "fur", color: "black", species: "skunk", tags: ["skunk", "furred"], flags: ["furred"],
    desc: `Thick, coarse [furcolor] fur covers you, [pick]long and loose over the back and sides[|]dense enough to blur your outline[/pick], with a bold stripe of contrasting fur running up the middle of your back.`,
    tf: `[furcolor] fur grows in over your skin, thick and coarse, and a bold stripe of contrasting fur runs up the middle of your back as it settles.` });
FS.part("arms", "skunk", { name: "skunk paws", noun: "paws", species: "skunk", tags: ["skunk"], flags: ["pawed", "padded"],
    desc: `Your hands are broad, sturdy paws with thick pads and long, blunt claws; they are [pick]strong for their size[|]steady and unhurried[/pick], and they still close well around what you pick up.`,
    tf: `Your hands broaden into sturdy, padded paws; your fingers shorten, your nails thicken into long, blunt claws, and the pads beneath them toughen.` });
FS.part("lowerBody", "skunk", { name: "skunk legs", noun: "legs", feet: "paws", species: "skunk", tags: ["skunk", "biped"], flags: ["pawed", "padded"],
    desc: `You stand on sturdy legs that end in broad, padded paws; you walk with an [pick]unhurried, rolling gait[|]easy, steady tread[/pick], as if nothing could trouble you.`,
    tf: `Your legs reshape, thickening and strengthening, and your feet broaden into padded paws; your stride settles into an easy, unhurried walk.` });
FS.part("tail", "skunk", { name: "skunk tail", noun: "tail", species: "skunk", tags: ["skunk", "tailed"], flags: ["furred", "fluffy", "long"],
    desc: `A huge, fluffy plume of a tail rises behind you, thick with [furcolor] fur and carried high; [pick]it sways slowly with every step[|]it lifts and fans when you are alarmed[/pick].`,
    tf: `A tail pushes out above your rump and fills with fur, longer and fuller with every moment, until it rises behind you in a huge, fluffy plume.` });
FS.genitals("skunk", {
  m: ["skunk cock", "cock", ["cock", "male", "skunk"], `Your skunk cock is [cockadj] and [girthadj], held in a thickly furred sheath until you are aroused, when it slides out warm and firm[if balls]; [ballcount] [ballsadj] balls, the size of [ballobj], hang in a furred sac beneath it[/if].`, `Your cock reshapes, [cockadj] and [girthadj], and [cockcolor] along its length; a thickly furred sheath forms around it and draws it in until you are aroused[if balls], and [ballcount] [ballsadj] balls, the size of [ballobj], settle into a furred sac below[/if].`],
  f: ["skunk pussy", "pussy", ["pussy", "female", "skunk"], `Your skunk pussy is a plush slit buried in thick fur, [vdepth] and [vloose], that goes warm and slick when you are aroused.`, `Your sex tucks itself into thick fur between your thighs and opens as a plush slit, [vdepth] and [vloose], warm and quick to go slick.`],
  cards: []
});
FS.species("skunk", {
  label: "skunk",
  endow: {"cockLen":6,"vagDepth":5,"vagLoose":2},
  shape: {"girth":0.21,"ball":0.26,"flare":1,"flareName":""},
  tfPriority: ["head","covering","tail","arms","lowerBody","horns","genitals"],
  form: { name: "Skunk", species: "skunk", height: 165, build: "average",
    parts: { head: "skunk", covering: "skunk", arms: "skunk", lowerBody: "skunk", tail: "skunk", wings: "none" },
    desc: "A stocky, sturdy skunk-folk with a bold stripe of contrasting fur, rounded ears, and a huge, fluffy tail." },
  relieve: {
    cock: ["[placeholder][x]You take your [cock] in your [hand] and stroke until the edge is off.[if balls] Your [balls] hang below.[/if][|]You take the edge off.[/x]"],
    pussy: ["[placeholder][x]You rub your [pussy] with your [hand] until the edge is off.[|]You take the edge off.[/x]"],
    climaxCock: "[placeholder][x]You cum with a [sound], over your [hand].[|]You finish.[/x]",
    climaxPussy: "[placeholder][x]You cum with a [sound], thighs tight on your [hand].[|]You finish.[/x]"
  }
});

FS.part("arms", "skunk_feral", { name: "skunk forelegs", noun: "forelegs", hand: "paw", species: "skunk", tags: ["skunk"], flags: ["pawed", "padded"],
    desc: `Your forelegs are a skunk's: short, strong, and thick, ending in broad, padded paws with long, blunt claws; they carry your weight and nothing else, and you have no hands left to hold anything.`,
    tf: `Your arms drop to the ground and shorten, thickening along the bone; your fingers fuse into broad, padded paws, your hands are gone, and you stand on them.` });
FS.part("lowerBody", "skunk_feral", { name: "feral skunk body", noun: "legs", feet: "paws", species: "skunk", tags: ["skunk"], flags: ["pawed", "padded"], plan: "feral",
    desc: `You stand on four short, strong legs, low to the ground, with a long, furred body between them and a huge plume of a tail carried high behind you; you can lie down and curl up easily, but a chair, a ladder, or a rope is closed to you.`,
    tf: `You drop to your hands and knees, and your body shortens and lengthens between them into a low, furred skunk's; your hind legs thicken, your hands become broad paws, and your tail lifts into a huge plume behind you. When you stand, you stand on four paws.`,
    cards: ["Pounce", "Maul", "Buck"] });
FS.form("feral_skunk", { name: "Feral skunk", species: "skunk", height: 130, build: "average",
    parts: { head: "skunk", covering: "skunk", arms: "skunk_feral", lowerBody: "skunk_feral", tail: "skunk", wings: "none" },
    desc: "A low, four-legged skunk with a long furred body and a huge fluffy tail, and no hands." });
