// The gnoll species (placeholder descs: Writer fills them in). Only Mudge (convict_gnoll) has this body for now; enemy "gnoll" carries his moves.
FS.part("head", "gnoll", { capMods: { wit: -15 }, name: "gnoll head", noun: "face", species: "gnoll", tags: ["gnoll", "furred"], cards: ["Wild Strike"],
    desc: `Your face is a gnoll's: a short, blunt hyena muzzle with a wet black nose, round ears that never quite lie flat, and a wide mouth crowded with big yellow teeth.`,
    tf: `Your face pushes out into a blunt hyena muzzle, your ears round off, and your teeth come in big and yellow.` });
FS.part("covering", "gnoll", { name: "spotted fur", noun: "fur", color: "dun", species: "gnoll", tags: ["gnoll", "furred"],
    desc: `Coarse dun fur covers you, dappled all over with dark spots, and it bristles up into a scruffy mane along the back of your neck.`,
    tf: `Coarse dun fur bristles up all over you, and dark spots come up through it.` });
FS.part("arms", "gnoll", { name: "gnoll arms", noun: "paws", species: "gnoll", tags: ["gnoll"], cards: ["Quick Strike"],
    desc: `Your arms are long and heavy, and end in broad paws with blunt black claws.`,
    tf: `Your arms lengthen, and your hands thicken into broad, blunt-clawed paws.` });
FS.part("lowerBody", "gnoll", { name: "gnoll legs", noun: "legs", species: "gnoll", tags: ["gnoll", "biped"], heightMod: 0,
    desc: `You stand on thick gnoll legs that bend back at the ankle, on big, splayed, padded feet.`,
    tf: `Your legs bend back at the ankle into a gnoll's stance, and your feet spread out wide and padded.` });
FS.part("tail", "gnoll", { name: "gnoll tail", noun: "tail", species: "gnoll", tags: ["gnoll", "tailed"],
    desc: `A short, scruffy, dark-tipped tail hangs over your rump.`,
    tf: `A short, scruffy tail sprouts above your rump.` });
FS.genitals("gnoll", {
  m: ["gnoll cock", "cock", ["cock", "male", "gnoll"], `You have a gnoll cock, dark and blunt-tipped, [cockadj] and [girthadj][if balls], with [ballcount] [ballsadj][if furred], furry[/if] balls the size of [ballobj] swinging under it[/if].`],
  f: ["gnoll pussy", "pussy", ["pussy", "female", "gnoll"], `Your gnoll pussy is dark, plump, and fur-lipped, [vdepth] and [vloose].`],
  cards: ["Wink"]
});
FS.species("gnoll", {
  label: "gnoll",
  endow: {"cockLen":7,"vagDepth":7,"vagLoose":3},
  shape: {"girth":0.3,"ball":0.35,"flare":1,"flareName":""},
  tfPriority: ["head","covering","arms","lowerBody","tail","wings","horns","genitals"],
  form: { name: "Gnoll", species: "gnoll", height: 188, build: "stocky",
            parts: { head: "gnoll", covering: "gnoll", arms: "gnoll", lowerBody: "gnoll", tail: "gnoll", wings: "none" },
            desc: "Big, spotted and loud." },
  relieve: {
    cock: [
      "[x]You grab your [cock] in your [hand:adj] [hand] and stroke it fast and rough, until it is slick and throbbing; a giggle wheezes out of you, and then another.[if balls] Your [ballsadj] balls slap your wrist, the size of [ballobj].[/if][|]You take care of yourself, giggling, until the tension eases.[/x]",
      "[x]You spit into your [hand] and go at yourself with greedy, laughing pulls, [cockadj] and [girthadj], head thrown back so your jaw hangs open and your tongue lolls.[if balls] Your [balls] swing with every stroke.[/if][|]You take care of yourself, laughing, until the pressure eases.[/x]"
    ],
    pussy: [
      "[x]You rub your plump [pussy] with your [hand:adj] [hand], then work in deeper, [vloose] and [vdepth], laughing breathlessly until your thighs shake.[|]You rub yourself until the tension eases, laughing under your breath.[/x]",
      "[x]You flop back and spread yourself with a cackle, and tease until you are dripping, the coarse [covering] at your thighs soaked through.[|]You flop back and take care of yourself, cackling softly.[/x]"
    ],
    climaxCock: "[x]You cum with a [sound][if cock:gnoll], jerking and spattering over your [hand][/if], and the laughter doesn't stop until long after.[|]You finish with a long breath out.[/x]",
    climaxPussy: "[x]You cum with a [sound], thighs clamped tight on your [hand], and the laughter doesn't stop until long after.[|]You finish with a long breath out.[/x]"
  }
});
