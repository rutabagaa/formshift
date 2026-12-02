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
    cock: [
      "[x]You stretch out in the sun and take your [cock] in your [hand:adj] [hand], [cockadj] and [girthadj], and stroke it slow, in no hurry, as if the whole world were yours to wait on.[if balls] Your [ballsadj] balls, the size of [ballobj], sway with every pull.[/if] A purr rumbles up from your chest.[|]You stretch out and take the edge off, purring.[/x]",
      "[x]You work yourself in long, lazy pulls, the way a lion does everything, and your hips roll until the rumble in your chest breaks into a growl.[if balls] Your [balls] draw up heavy and tight.[/if][|]You take your time and ease the pressure.[/x]"
    ],
    pussy: [
      "[x]You stretch out on your side and slide your [hand] between your thighs; you stroke your [pussy], [vloose] and [vdepth], slow and firm, and a deep purr builds in your chest.[|]You stretch out and take the edge off slowly, purring.[/x]",
      "[x]You roll onto your back and work yourself with a lazy certainty, until your hips lift off the ground and the purr turns into a growl.[if tailed] Your [tail] lashes the dirt.[/if][|]You roll onto your back and ease the pressure.[/x]"
    ],
    climaxCock: "[x]You cum with a [sound], spilling over your [hand] in long, heavy pulses.[|]You finish with a long breath out.[/x]",
    climaxPussy: "[x]You cum with a [sound], arching and clenching around your [hand].[|]You finish with a long breath out.[/x]"
  }
});
