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
// swell: { rate, reset, settle } — numbers only. Default stage lines live on US.swellStages (src/strings.js) so any species can carry the trait. Override with `stages` only if this type needs its own.
FS.genitals("tanuki", {
  m: ["tanuki cock", "cock", ["cock", "male", "tanuki"], `Your tanuki cock is [cockcolor], [cockadj] and [girthadj][if furred], set in a ruff of soft fur[/if].[if balls] Under it hang [ballcount] [ballsadj] balls the size of [ballobj], round and low-slung, and they swell with every hour you go unrelieved.[/if]`],
  f: ["tanuki pussy", "pussy", ["pussy", "female", "tanuki"], `(placeholder) Your tanuki pussy is a neat furred slit, [vdepth] and [vloose].`],
  cards: [],
  swell: { rate: 0.012, reset: 1, settle: 0.1 }   // stage prose is shared (US.swellStages in src/strings.js); override with `stages` only if this type needs its own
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
