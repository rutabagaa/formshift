// The lion species: parts, organ types, form preset and relief text. ALL PROSE IS PLACEHOLDER for the Writer (formshift-notes/writer_body_brief.md).
// Data shapes: docs/BODY_SYSTEM.md section 10.

FS.part("head", "lion", { name: "lion head", noun: "muzzle", species: "lion", tags: ["lion", "feline"],
    desc: `(placeholder) Your face is a broad cat's face with a pink nose and rounded ears.`,
    tf: `(placeholder) Your face broadens into a cat's muzzle.` });


FS.part("covering", "lion", { name: "tawny fur", noun: "fur", color: "tawny", species: "lion", tags: ["lion", "furred"],
    desc: `(placeholder) Short, tawny fur covers you.`,
    tf: `(placeholder) Short tawny fur grows in.` });

FS.part("arms", "lion", { name: "lion paws", noun: "paws", species: "lion", tags: ["lion", "clawed"],
    desc: `(placeholder) Your hands are heavy padded paws with blunt, retractable claws.`,
    tf: `(placeholder) Your hands swell into heavy padded paws.` });

FS.part("lowerBody", "lion", { name: "lion legs", noun: "legs", feet: "paws", species: "lion", tags: ["lion", "biped"],
    desc: `(placeholder) You stand on strong, padded cat's legs.`,
    tf: `(placeholder) Your legs thicken and your feet pad out.` });

FS.part("tail", "lion", { name: "tufted tail", noun: "tail", species: "lion", tags: ["lion", "tailed"],
    desc: `(placeholder) A long tail with a dark tuft at the tip swings behind you.`,
    tf: `(placeholder) A long, tufted tail grows out above your rump.` });

FS.genitals("lion", {
  m: ["lion cock", "cock", ["cock", "male", "lion"], `(placeholder) Your lion cock is [cockadj] and [girthadj], barbed and blunt[if balls], over [ballcount] balls the size of [ballobj][/if].`],
  f: ["lioness pussy", "pussy", ["pussy", "female", "lion"], `(placeholder) Your lioness pussy is a tawny-furred cleft, [vdepth] and [vloose].`],
  cards: []
});

FS.species("lion", {
  label: "lion-morph", labelF: "lioness",
  endow: {"cockLen":7,"vagDepth":6,"vagLoose":2},
  shape: {"girth":0.2,"ball":0.22,"flare":1,"flareName":""},
  tfPriority: ["head","covering","tail","arms","lowerBody","genitals"],
  form: { name: "Lion-morph", species: "lion", height: 185, build: "muscular",
    parts: { head: "lion", covering: "lion", arms: "lion", lowerBody: "lion", tail: "lion", wings: "none" },
    desc: "(placeholder) Broad, tawny and heavy-pawed. The mane is a grantable trait (lion_mane), not a sexed head." },
  relieve: {
    cock: ["[x](placeholder) You take your lion cock in hand, [cockadj] and [girthadj], and work it until the tension eases.[|](placeholder) You take the edge off with a few quick strokes.[/x]"],
    pussy: ["[x](placeholder) You work your lion pussy with your fingers, [vdepth] and [vloose], until the tension eases.[|](placeholder) You take the edge off with a few quick touches.[/x]"],
    climaxCock: "[x](placeholder) You come with a shudder and a groan.[|](placeholder) You finish with a long breath out.[/x]",
    climaxPussy: "[x](placeholder) You come with a shudder and a gasp.[|](placeholder) You finish with a long breath out.[/x]"
  }
});
