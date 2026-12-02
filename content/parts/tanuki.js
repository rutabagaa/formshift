// The tanuki species: parts, organ types, form preset and relief text. ALL PROSE IS PLACEHOLDER for the Writer (formshift-notes/writer_body_brief.md).
// Data shapes: docs/BODY_SYSTEM.md section 10.

FS.part("head", "tanuki", { name: "tanuki head", noun: "muzzle", species: "tanuki", tags: ["tanuki", "furred"],
    desc: `(placeholder) Your face is a round raccoon-dog's face with a dark mask and small round ears.`,
    tf: `(placeholder) Your face rounds out into a masked tanuki's muzzle.` });

FS.part("covering", "tanuki", { name: "tanuki fur", noun: "fur", color: "grey-brown", species: "tanuki", tags: ["tanuki", "furred"],
    desc: `(placeholder) Thick grey-brown fur covers you.`,
    tf: `(placeholder) Thick grey-brown fur grows in.` });

FS.part("arms", "tanuki", { name: "tanuki paws", noun: "paws", species: "tanuki", tags: ["tanuki"],
    desc: `(placeholder) Your hands are small dark paws with short claws.`,
    tf: `(placeholder) Your hands shrink into small dark paws.` });

FS.part("lowerBody", "tanuki", { name: "tanuki legs", noun: "legs", species: "tanuki", tags: ["tanuki", "biped"],
    desc: `(placeholder) You stand on short, sturdy legs with dark paws.`,
    tf: `(placeholder) Your legs shorten and your feet pad out.` });

FS.part("tail", "tanuki", { name: "ringed tail", noun: "tail", species: "tanuki", tags: ["tanuki", "tailed"],
    desc: `(placeholder) A thick, ringed tail swings behind you.`,
    tf: `(placeholder) A thick, ringed tail grows out above your rump.` });

// The tanuki cock type carries the ball swell trait (reusable: any FS.genitals / FS.organ cock may set `swell`; or fx organ balls op swell).
// swell: { rate: bonus inches of ball size per hour (uncapped), reset: share of the bonus lost on a climax (default 1), settle: share of it made permanent first, stages: [{ at, first, again }] } (legacy text = first). Stage prose is species-neutral: swell can sit on any cock type.
FS.genitals("tanuki", {
  m: ["tanuki cock", "cock", ["cock", "male", "tanuki"], `Your tanuki cock is [cockcolor], [cockadj] and [girthadj][if furred], set in a ruff of soft fur[/if].[if balls] Under it hang [ballcount] [ballsadj] balls the size of [ballobj], round and low-slung, and they swell with every hour you go unrelieved.[/if]`],
  f: ["tanuki pussy", "pussy", ["pussy", "female", "tanuki"], `(placeholder) Your tanuki pussy is a neat furred slit, [vdepth] and [vloose].`],
  cards: [],
  swell: { rate: 0.012, reset: 1, settle: 0.1, stages: [
    { at: 1,
      first: "A new fullness gathers low in you; your balls hang a little heavier than they did, and a little tighter, and they sway when you shift your weight. It is pleasant at first, and it builds with every hour you leave it be.",
      again: "Your balls have filled out again, a little heavier, and the pressure is already starting to build." },
    { at: 2.5,
      first: "Your balls have swollen until anyone could see it; they hang low, the size of [ballobj] now, and walking takes some care; every step sends a slow, warm pulse through you.",
      again: "Your balls are swollen again, hanging low, the size of [ballobj], and walking takes some care." },
    { at: 4,
      first: "Your balls are fist-sized and swinging with every step, tight and hot, and the weight of them pulls at you whenever you turn. You can feel your pulse in them, and they will go on wanting to be emptied until you see to it.",
      again: "Your balls are fist-sized and swinging again, tight, and wanting to be emptied." },
    { at: 6,
      first: "Your balls are huge and aching, the size of [ballobj], too big to hide under anything you could wear. They drag at you with every move, and the ache is constant, a hot pressure that leaves you little room to think of anything else.",
      again: "Your balls are huge and aching again, the size of [ballobj], and too big to hide." },
    { at: 9,
      first: "Your balls are enormous, the size of [ballobj], and so full that they pin you in place; you cannot sit, kneel, or lie down without settling over them, and each breath you take moves them. They need to be emptied, and soon.",
      again: "Your balls are enormous again, the size of [ballobj], pinning you down until they are emptied." } ] }
});

FS.species("tanuki", {
  label: "tanuki-morph",
  endow: {"cockLen":5,"vagDepth":5,"vagLoose":2},
  shape: {"girth":0.22,"ball":0.3,"flare":1,"flareName":""},
  tfPriority: ["head","covering","tail","arms","lowerBody","genitals"],
  form: { name: "Tanuki-morph", species: "tanuki", height: 160, build: "chubby",
    parts: { head: "tanuki", covering: "tanuki", arms: "tanuki", lowerBody: "tanuki", tail: "tanuki", wings: "none" },
    desc: "(placeholder) Round, masked and mischievous. The balls swell (see docs/BODY_SYSTEM.md, Ball swell)." },
  relieve: {
    cock: ["[x](placeholder) You take your tanuki cock in hand, [cockadj] and [girthadj], and work it until the tension eases.[|](placeholder) You take the edge off with a few quick strokes.[/x]"],
    pussy: ["[x](placeholder) You work your tanuki pussy with your fingers, [vdepth] and [vloose], until the tension eases.[|](placeholder) You take the edge off with a few quick touches.[/x]"],
    climaxCock: "[x](placeholder) You come with a shudder and a groan.[|](placeholder) You finish with a long breath out.[/x]",
    climaxPussy: "[x](placeholder) You come with a shudder and a gasp.[|](placeholder) You finish with a long breath out.[/x]"
  }
});
