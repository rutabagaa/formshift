// Monkey: needed as the species for the feral monkey form. ALL PROSE IS PLACEHOLDER.
// Feral monkey keeps grip (planFlags), so it can still hold and use simple items, and it can climb (notPlanFlags drops noClimb).
FS.part("head", "monkey", { name: "monkey head", noun: "face", species: "monkey", tags: ["monkey"], flags: ["muzzled", "furred"],
    desc: `Your face is a monkey's: a short muzzle, bright, quick eyes, and big, expressive ears, with the fur thinning to bare skin around your eyes and mouth.`,
    tf: `Your face shortens and rounds into a monkey's; your muzzle flattens, your ears widen, and the fur thins to bare skin around your eyes and mouth as your expression turns quick and lively.` });
FS.part("covering", "monkey", { name: "monkey fur", noun: "fur", color: "brown", species: "monkey", tags: ["monkey", "furred"], flags: ["furred"],
    desc: `Short [furcolor] fur covers you, thicker along the back and thinning to bare skin at your [face] and the palms of your [hands].`,
    tf: `Short [furcolor] fur grows in over your skin, thicker along the back and thinner at your [face] and the palms of your [hands].` });
FS.part("arms", "monkey", { name: "monkey hands", noun: "hands", hand: "hand", species: "monkey", tags: ["monkey"], flags: ["pawed", "padded"],
    desc: `Your arms are long and lean, ending in clever, long-fingered hands that [pick]are never quite still[|]close on anything they reach for[/pick].`,
    tf: `Your arms lengthen and slim, your fingers stretch and grow supple, and your hands gain a quick, sure grip.` });
FS.part("lowerBody", "monkey", { name: "monkey legs", noun: "legs", feet: "feet", species: "monkey", tags: ["monkey", "biped"], flags: ["pawed", "padded"], plan: "biped",
    desc: `You stand on long, bent legs that end in gripping feet, with long toes and an opposable big toe that [pick]curls round whatever you step on[|]holds a branch as surely as a fist[/pick].`,
    tf: `Your legs reshape, long and sprung, and your feet stretch out with long toes; your big toes swing out and learn to curl.` });
FS.part("lowerBody", "monkey_feral", { name: "feral monkey body", noun: "legs", feet: "feet", species: "monkey", tags: ["monkey"], flags: ["pawed", "padded"],
    plan: "feral", planFlags: ["grip"], notPlanFlags: ["noClimb"],
    desc: `You move on all fours like a monkey, long-limbed and low, with your weight on your [hands] and [feet]; they still grip, and any branch, rope, or rail is a road you can climb.`,
    tf: `You drop to all fours, and your body follows: your spine stretches and lowers, your arms and legs settle into a monkey's loping stance, and your [hands] and [feet] keep the clever grip they had, so that the world tilts into a place of branches and ropes.`,
    cards: ["Pounce", "Maul", "Buck"] });
FS.part("tail", "monkey", { name: "monkey tail", noun: "tail", species: "monkey", tags: ["monkey", "tailed"], flags: ["long"],
    desc: `A long, prehensile tail curls behind you, [pick]quick to wrap around a branch or a rail[|]never quite still[/pick], and it grips as well as a hand.`,
    tf: `A tail grows out above your rump, long and supple, and its tip curls and tightens on its own as if it were looking for something to hold.` });
FS.genitals("monkey", {
  m: ["monkey cock", "cock", ["cock", "male", "monkey"], `Your monkey cock is [cockadj] and [girthadj], [cockcolor] along its length and kept in a loose fold of skin until you are aroused, when it is quick to stiffen[if balls]; [ballcount] [ballsadj] balls, the size of [ballobj], hang in a loose sac beneath it[/if].`, `Your cock reshapes, [cockadj] and [girthadj], and [cockcolor] along its length; it settles into a loose fold of skin, quick to stiffen when you are aroused[if balls], and [ballcount] [ballsadj] balls, the size of [ballobj], hang in a loose sac below[/if].`],
  f: ["monkey pussy", "pussy", ["pussy", "female", "monkey"], `Your monkey pussy is a neat slit with a soft fold of skin around it, [vdepth] and [vloose], that flushes and goes slick when you are aroused.`, `Your sex reshapes into a neat slit with a soft fold of skin around it, [vdepth] and [vloose], that flushes and goes slick when you are aroused.`],
  cards: []
});
FS.species("monkey", {
  label: "monkey",
  endow: {"cockLen":5,"vagDepth":5,"vagLoose":2},
  shape: {"girth":0.2,"ball":0.22,"flare":1,"flareName":""},
  tfPriority: ["head","covering","arms","lowerBody","tail","horns","genitals"],
  form: { name: "Monkey", species: "monkey", height: 140, build: "wiry",
    parts: { head: "monkey", covering: "monkey", arms: "monkey", lowerBody: "monkey", tail: "monkey", wings: "none" },
    desc: "A lean, long-limbed monkey-folk with a quick face, gripping hands and feet, and a long prehensile tail." },
  relieve: {
    cock: ["[placeholder][x]You take your [cock] in your [hand] and stroke until the edge is off.[if balls] Your [balls] hang below.[/if][|]You take the edge off.[/x]"],
    pussy: ["[placeholder][x]You rub your [pussy] with your [hand] until the edge is off.[|]You take the edge off.[/x]"],
    climaxCock: "[placeholder][x]You cum with a [sound], over your [hand].[|]You finish.[/x]",
    climaxPussy: "[placeholder][x]You cum with a [sound], thighs tight on your [hand].[|]You finish.[/x]"
  }
});
FS.form("feral_monkey", { name: "Feral monkey", species: "monkey", height: 130, build: "wiry",
    parts: { head: "monkey", covering: "monkey", arms: "monkey", lowerBody: "monkey_feral", tail: "monkey", wings: "none" },
    desc: "A low, four-limbed monkey with long limbs and a prehensile tail, whose hands and feet still grip and who can climb." });
