// The horse species: parts, organ types, form preset and relief text. ALL PROSE IS PLACEHOLDER for the Writer (formshift-notes/writer_body_brief.md).
// Data shapes: docs/BODY_SYSTEM.md section 10.

FS.part("head", "horse", { name: "horse head", noun: "muzzle", species: "horse", tags: ["horse", "equine"],
    desc: `(placeholder) Your face is a long horse's face, with a soft nose and big ears.`,
    tf: `(placeholder) Your face lengthens into a horse's muzzle.` });

FS.part("head", "horse_stallion", { name: "stallion head", noun: "muzzle", species: "horse", tags: ["horse", "equine", "maned"], femMod: -20,
    desc: `(placeholder) Your face is a long, heavy-jawed stallion's, with a thick crest of mane down a muscled neck.`,
    tf: `(placeholder) Your face lengthens, your jaw thickens and a heavy mane crests down your neck.` });

FS.part("covering", "horse", { name: "short coat", noun: "coat", color: "chestnut", species: "horse", tags: ["horse", "furred"],
    desc: `(placeholder) A short, sleek coat covers you.`,
    tf: `(placeholder) A short coat spreads over your skin.` });

FS.part("arms", "horse", { name: "horse hands", noun: "hands", species: "horse", tags: ["horse"],
    desc: `(placeholder) Your hands are broad and blunt-nailed, hard as hoof.`,
    tf: `(placeholder) Your nails thicken and darken into blunt little hooves.` });

FS.part("lowerBody", "horse", { name: "horse legs", noun: "legs", species: "horse", tags: ["horse", "biped", "hooved"],
    desc: `(placeholder) You stand on long, strong legs that end in hooves.`,
    tf: `(placeholder) Your legs lengthen and your feet harden into hooves.` });

FS.part("tail", "horse", { name: "horse tail", noun: "tail", species: "horse", tags: ["horse", "tailed"],
    desc: `(placeholder) A long, full tail swishes behind you.`,
    tf: `(placeholder) A long, full tail sprouts above your rump.` });

// Equine organ types: the horse's own, and the set the Gloryhole's "picky equine" outcome hands out (setGenitals set: "equine").
FS.organ("cock", "equine", { color: "mottled black", name: "equine cock", noun: "cock", species: "horse", tags: ["cock", "male", "horse"], cards: ["Show Off"],
  desc: `[placeholder: an equine cock in a sheath, [cockadj], flaring at the tip[if balls], over heavy balls the size of [ballobj][/if]]`,
  tf: `[placeholder: your cock is an equine one now: sheath and flare]` });
FS.organ("pussy", "equine", { color: "dark", name: "equine pussy", noun: "pussy", species: "horse", tags: ["pussy", "female", "horse"], cards: ["Show Off"],
  desc: `[placeholder: an equine pussy, dark-lipped, [vdepth] and [vloose]]`,
  tf: `[placeholder: your pussy is an equine one now, dark-lipped and wide]` });

FS.species("horse", {
  label: "horse-morph", labelF: "mare",
  endow: {"cockLen":11,"vagDepth":9,"vagLoose":3},
  shape: {"girth":0.2,"ball":0.24,"flare":1.4,"flareName":"flare"},
  tfPriority: ["lowerBody","head","covering","tail","arms","genitals"],
  organs: { cock: "equine", pussy: "equine" },   // the organ types a horse body takes (defined below; also the Gloryhole's equine set)
  form: { name: "Horse-morph", species: "horse", height: 190, build: "stocky",
    dimorph: { head: { masc: "horse_stallion", fem: "horse" } },   // goals pick the sexed head by femininity (docs/BODY_SYSTEM.md "Dimorphic species")
    parts: { head: "horse", covering: "horse", arms: "horse", lowerBody: "horse", tail: "horse", wings: "none" },
    desc: "(placeholder) Tall, broad and hooved. The stallion head is picked by a masc presentation." },
  relieve: {
    cock: ["[x](placeholder) You take your horse cock in hand, [cockadj] and [girthadj], and work it until the tension eases.[|](placeholder) You take the edge off with a few quick strokes.[/x]"],
    pussy: ["[x](placeholder) You work your horse pussy with your fingers, [vdepth] and [vloose], until the tension eases.[|](placeholder) You take the edge off with a few quick touches.[/x]"],
    climaxCock: "[x](placeholder) You come with a shudder and a groan.[|](placeholder) You finish with a long breath out.[/x]",
    climaxPussy: "[x](placeholder) You come with a shudder and a gasp.[|](placeholder) You finish with a long breath out.[/x]"
  }
});
