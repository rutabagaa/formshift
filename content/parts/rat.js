// The rat species: its label, body numbers, parts, genitals, form preset and relief text.
// Template and notes: content/README.md

FS.part("head", "rat", { name: "rat muzzle", noun: "muzzle", species: "rat", tags: ["rat", "vermin"],
      desc: `A tapering rat's muzzle sits where your face used to be, whiskers twitching at every draught, nose wet and endlessly busy. Round, mobile ears swivel toward every drip in the plumbing, and behind your lips sit long yellow incisors that never stop growing and never stop itching to gnaw. You have, regrettably, started to enjoy chewing on things.`,
      tf: `Your nose stretches into a whiskered, twitchy muzzle with a moist *snnrrk*; your ears slide up your skull, and your front teeth lengthen until you have to gnaw something. Anything. The doorframe looks good.`,
      passives: [{ id: "nose", text: "Scavenger's Nose: heal 1 HP at the start of each of your turns.", mods: { hpRegen: 1 } }],
      cards: ["Quick Strike", "Wild Strike"] });

FS.part("covering", "rat", { name: "rat fur", noun: "fur", color: "grey", species: "rat", tags: ["rat", "furred"],
      desc: `Short, coarse grey-brown fur covers you from scalp to heel, paler and silkier on your belly and throat. It carries a damp, musky smell however often you scrub, and the smell has started to feel like yours.`,
      tf: `A coarse grey-brown fuzz erupts across your skin and thickens into short, greasy fur. You sniff your own shoulder. Honestly? Not bad.`,
      passives: [{ id: "gutter", text: "Gutter-hide: +1 block at the start of each turn.", mods: { startBlock: 1 } }], cards: [] });

FS.part("arms", "rat", { name: "rat paws", noun: "paws", species: "rat", tags: ["rat"],
      desc: `Your hands are quick, pink-palmed little paws, fingers long and dexterous, tipped with short dark claws that are great for picking locks and terrible for gloves.`,
      tf: `Your fingers lengthen, your palms go pink and pebbled, and little claws slide out of your fingertips with a satisfying *snick*.`, passives: [], cards: ["Feint"] });

FS.part("lowerBody", "rat", { name: "rat legs", noun: "legs", species: "rat", tags: ["rat", "biped", "nimble", "small"], heightMod: -20,
      desc: `You walk on digitigrade rat legs, a little hunched, thighs lean and springy, your feet long, bare-soled, and clawed. You always seem to be on your toes, about to bolt, or about to steal something.`,
      tf: `Your legs fold backward at the ankle, thin out, and stretch into the long, clawed feet of a rat. You drop a good deal of height and gain, somehow, a good deal of attitude.`,
      passives: [{ id: "skitter", text: "Skittering: start every combat with 4 block.", mods: { openBlock: 4 } }], cards: ["Sidestep"] });

FS.part("tail", "rat", { name: "rat tail", noun: "tail", species: "rat", tags: ["rat", "tailed"],
      desc: `A long, naked, scaly rat's tail trails from the base of your spine, prehensile as a fifth finger and extremely prone to curling around things, including other people's ankles and, when unsupervised, other people's thighs.`,
      tf: `A tail pushes out at the base of your spine, scaled, bare, and eager to coil around the nearest thing. It finds your own leg. You pretend that didn't happen.`, passives: [], cards: [] });

FS.genitals("rat", {
  m: ["rat cock", "cock", ["cock", "male", "rat"], `A slim, ridged rat-cock slides out of its furry sheath when you're excited: the whole [cockadj] length of squirmy enthusiasm, [girthadj] and [cockcolor], glistening with a musky, clinging slick that makes everything it touches smell like you.[if balls] Behind it ride [ballcount] [ballsadj] balls the size of [ballobj], twitchy and never, ever bored.[/if]`],
  f: ["rat pussy", "pussy", ["pussy", "female", "rat"], `Your pussy is a small, pink slit under a plume of grey fur, always a little damp, with a [vdepth], [vloose], eager channel behind it. It smells like you whether you like it or not, and the clit above is as sensitive as a whisker.`],
  cards: ["Tempt"]
});

FS.species("rat", {
  label: "rat-morph",
  endow: {"cockLen":4.5,"vagDepth":4.5,"vagLoose":1},
  shape: {"girth":0.2,"ball":0.26,"flare":1,"flareName":""},
  tfPriority: ["tail","head","covering","arms","lowerBody","horns","genitals"],
  form: { name: "Rat-morph", species: "rat",  height: 168, build: "wiry",
            parts: { head: "rat", covering: "rat", arms: "rat", lowerBody: "rat", tail: "rat", wings: "none" },
            organs: { breastRows: [{ size: 3 }, { size: 2 }, { size: 2 }] },
            gender: { breastRows: 3 },
            desc: "Small, quick and musky. Several breast rows by default." },
  relieve: {
    cock: [
      "[x]You duck into a shadowed corner and take your [cock] in your [hand:adj] [hand], [cockadj] and [girthadj], twitching and eager, and work it fast and sloppy.[if cock:rat] Every ridge shivers under your touch, and you squirm.[/if][if tailed] Your [tail] lashes behind you.[/if][if balls] Your [balls] slap your wrist.[/if][|]You get things going quickly and finish quickly.[/x]",
      "[x]You run your [hand] up the underside, over every ridge, and your whole body squirms.[if tailed] Your [tail] tip flicks.[/if] You squeak, and keep going, quicker, until your knees want to buckle.[if balls] Your [ballsadj] balls draw up tight.[/if][|]You work it out of your system in a fast, flustered rush.[/x]"
    ],
    pussy: [
      "[x]You push into your [pussy], [vloose] and [vdepth], and work in fast, flustered strokes, hips jerking, until it is hot and slick.[if tailed] Your [tail] curls tight round your thigh.[/if][|]You get things going quickly and finish quickly.[/x]",
      "[x]You rub quick, tight circles and a thin whine builds in your throat until you bite your own knuckle to keep it down.[if tailed] Your [tail] lashes behind you.[/if][|]You work it out of your system in a fast, flustered rush.[/x]"
    ],
    climaxCock: "[x]You cum with a [sound] that echoes down the tunnel[if cock:rat], jerking and spurting in sticky pulses[/if].[|]You finish with a quick, high squeak.[/x]",
    climaxPussy: "[x]You cum with a [sound] that echoes down the tunnel, soaking your [hand], heels kicking.[|]You finish with a quick, high squeak.[/x]"
  }
});
