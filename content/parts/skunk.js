// The skunk species. ALL PROSE IS PLACEHOLDER.
FS.part("head", "skunk", { name: "skunk head", noun: "muzzle", species: "skunk", tags: ["skunk"], flags: ["muzzled", "furred"],
    desc: `(placeholder) Your face is a skunk's: a pointed muzzle and rounded ears.`,
    tf: `(placeholder) Your face lengthens into a skunk's muzzle.` });
FS.part("covering", "skunk", { name: "skunk fur", noun: "fur", color: "black", species: "skunk", tags: ["skunk", "furred"], flags: ["furred"],
    desc: `(placeholder) Black fur covers you, with a white stripe up the back.`,
    tf: `(placeholder) Black fur grows in, and a white stripe runs up your back.` });
FS.part("arms", "skunk", { name: "skunk paws", noun: "paws", species: "skunk", tags: ["skunk"], flags: ["pawed", "padded"],
    desc: `(placeholder) Your hands are sturdy padded paws.`,
    tf: `(placeholder) Your hands pad out into paws.` });
FS.part("lowerBody", "skunk", { name: "skunk legs", noun: "legs", feet: "paws", species: "skunk", tags: ["skunk", "biped"], flags: ["pawed", "padded"],
    desc: `(placeholder) You stand on sturdy legs that end in paws.`,
    tf: `(placeholder) Your legs reshape and your feet pad out into paws.` });
FS.part("tail", "skunk", { name: "skunk tail", noun: "tail", species: "skunk", tags: ["skunk", "tailed"], flags: ["furred", "fluffy", "long"],
    desc: `(placeholder) A huge, fluffy, black-and-white tail rises behind you.`,
    tf: `(placeholder) A huge fluffy tail grows out above your rump.` });
FS.genitals("skunk", {
  m: ["skunk cock", "cock", ["cock", "male", "skunk"], `(placeholder) Your skunk cock is [cockadj] and [girthadj][if balls], over [ballcount] balls the size of [ballobj][/if].`],
  f: ["skunk pussy", "pussy", ["pussy", "female", "skunk"], `(placeholder) Your skunk pussy is a furred slit, [vdepth] and [vloose].`],
  cards: []
});
FS.species("skunk", {
  label: "skunk",
  endow: {"cockLen":6,"vagDepth":5,"vagLoose":2},
  shape: {"girth":0.21,"ball":0.26,"flare":1,"flareName":""},
  tfPriority: ["head","covering","tail","arms","lowerBody","horns","genitals"],
  form: { name: "Skunk", species: "skunk", height: 165, build: "average",
    parts: { head: "skunk", covering: "skunk", arms: "skunk", lowerBody: "skunk", tail: "skunk", wings: "none" },
    desc: "(placeholder) Black and white, with a huge fluffy tail." },
  relieve: {
    cock: ["[placeholder][x]You take your [cock] in your [hand] and stroke until the edge is off.[if balls] Your [balls] hang below.[/if][|]You take the edge off.[/x]"],
    pussy: ["[placeholder][x]You rub your [pussy] with your [hand] until the edge is off.[|]You take the edge off.[/x]"],
    climaxCock: "[placeholder][x]You cum with a [sound], over your [hand].[|]You finish.[/x]",
    climaxPussy: "[placeholder][x]You cum with a [sound], thighs tight on your [hand].[|]You finish.[/x]"
  }
});

FS.part("arms", "skunk_feral", { name: "skunk forelegs", noun: "forelegs", hand: "paw", species: "skunk", tags: ["skunk"], flags: ["pawed", "padded"],
    desc: `(placeholder) Your forelegs are a skunk's, ending in padded paws. You have no hands to grip with.`,
    tf: `(placeholder) Your arms drop to the ground as a skunk's forelegs.` });
FS.part("lowerBody", "skunk_feral", { name: "feral skunk body", noun: "legs", feet: "paws", species: "skunk", tags: ["skunk"], flags: ["pawed", "padded"], plan: "feral",
    desc: `(placeholder) You stand on four paws, a low, furred skunk body with a huge tail behind.`,
    tf: `(placeholder) You drop to four paws; your body shortens into a skunk's.`,
    cards: ["Pounce", "Maul", "Buck"] });
FS.form("feral_skunk", { name: "Feral skunk", species: "skunk", height: 130, build: "average",
    parts: { head: "skunk", covering: "skunk", arms: "skunk_feral", lowerBody: "skunk_feral", tail: "skunk", wings: "none" },
    desc: "(placeholder) A four-legged skunk, low to the ground, with a huge fluffy tail. No hands." });
