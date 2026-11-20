// The gnoll species (placeholder descs: Writer fills them in). Only Mudge (convict_gnoll) has this body for now; enemy "gnoll" carries his moves.
FS.part("head", "gnoll", { name: "gnoll head", noun: "face", species: "gnoll", tags: ["gnoll", "furred"], cards: ["Wild Strike"],
    desc: `(placeholder) Your face is a gnoll's: a blunt hyena muzzle, round ears and a mouth full of yellow teeth.`,
    tf: `(placeholder) Your face pushes out into a blunt hyena muzzle.` });
FS.part("covering", "gnoll", { name: "spotted fur", noun: "fur", color: "dun", species: "gnoll", tags: ["gnoll", "furred"],
    desc: `(placeholder) Coarse dun fur covers you, dappled with dark spots.`,
    tf: `(placeholder) Coarse, spotted fur bristles up all over you.` });
FS.part("arms", "gnoll", { name: "gnoll arms", noun: "paws", species: "gnoll", tags: ["gnoll"], cards: ["Quick Strike"],
    desc: `(placeholder) Your arms are long and heavy, ending in blunt-clawed paws.`,
    tf: `(placeholder) Your arms lengthen and your hands thicken into blunt-clawed paws.` });
FS.part("lowerBody", "gnoll", { name: "gnoll legs", noun: "legs", species: "gnoll", tags: ["gnoll", "biped"], heightMod: 0,
    desc: `(placeholder) You stand on thick, digitigrade gnoll legs.`,
    tf: `(placeholder) Your legs bend back into a gnoll's digitigrade stance.` });
FS.part("tail", "gnoll", { name: "gnoll tail", noun: "tail", species: "gnoll", tags: ["gnoll", "tailed"],
    desc: `(placeholder) A short, bushy gnoll tail hangs behind you.`,
    tf: `(placeholder) A short, bushy tail sprouts above your rump.` });
FS.genitals("gnoll", {
  m: ["gnoll cock", "cock", ["cock", "male", "gnoll"], `(placeholder) You have a thick gnoll cock, [cocklen] inches long and [cockgirth] inches thick, with heavy balls the size of [ballobj].`],
  f: ["gnoll pussy", "pussy", ["pussy", "female", "gnoll"], `(placeholder) Your gnoll pussy is dark and fur-lipped, [vdepth] inches deep and [vloose].`],
  cards: ["Wink"]
});
FS.species("gnoll", {
  label: "gnoll",
  endow: {"cockLen":7,"vagDepth":7,"vagLoose":3},
  shape: {"girth":0.3,"ball":0.35,"flare":1,"flareName":""},
  tfPriority: ["head","covering","arms","lowerBody","tail","wings","horns","genitals"],
  form: { name: "Gnoll", species: "gnoll", height: 188, torso: "stocky",
            parts: { head: "gnoll", covering: "gnoll", arms: "gnoll", lowerBody: "gnoll", tail: "gnoll", wings: "none" },
            desc: "(placeholder) Big, spotted and loud." },
  relieve: {
    cock: ["(placeholder) You grab your gnoll cock and get to it."],
    pussy: ["(placeholder) You rub your gnoll pussy until you're shaking."],
    climaxCock: "(placeholder) You come with a cackling howl.",
    climaxPussy: "(placeholder) You come with a cackling howl."
  }
});
