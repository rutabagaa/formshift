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
    cock: [
      "[x]You plop down and take your [cock] in your [hand:adj] [hand], [cockadj] and [girthadj], and work it with cheerful, thorough strokes.[if balls] Your [ballsadj] balls, the size of [ballobj], are round and tight with pressure, and you cup them in your other [hand] and squeeze.[/if][if swelling] They are swollen with pent-up weight, and every touch makes you chirrup.[/if][|]You plop down and take the edge off with cheerful strokes.[/x]",
      "[x]You hum to yourself and stroke, round and comfortable, until your hips begin to rock.[if tailed] Your [tail] fluffs out behind you.[/if][if balls] Your [balls] shift heavily with each pull.[/if][|]You hum to yourself and take the edge off.[/x]"
    ],
    pussy: [
      "[x]You lie back in a comfortable heap, slide your [hand] between your thighs, and work your [pussy], [vloose] and [vdepth], with cheerful, thorough care until you chirrup.[|]You lie back and take the edge off, humming.[/x]",
      "[x]You giggle, then gasp, as your [hand] finds the right place, and you rub until your legs kick and your soft belly shakes.[|]You giggle and take care of yourself until the tension eases.[/x]"
    ],
    climaxCock: "[x]You cum with a [sound], spilling over your [hand][if swelling], and the weight in you drains out in long, thick pulses[/if].[|]You finish with a long breath out.[/x]",
    climaxPussy: "[x]You cum with a [sound], and your whole round body shivers.[|]You finish with a long breath out.[/x]"
  }
});
