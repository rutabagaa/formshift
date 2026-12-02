// The dog species: parts, organ types, form preset and relief text. ALL PROSE IS PLACEHOLDER for the Writer (formshift-notes/writer_body_brief.md).
// Data shapes: docs/BODY_SYSTEM.md section 10.

FS.part("head", "dog", { name: "dog head", noun: "muzzle", species: "dog", tags: ["dog", "canine", "furred"],
    desc: `(placeholder) Your face is a dog's face with a wet nose and floppy ears.`,
    tf: `(placeholder) Your face lengthens into a dog's muzzle.` });

FS.part("covering", "dog", { name: "dog fur", noun: "fur", color: "golden", species: "dog", tags: ["dog", "furred"],
    desc: `(placeholder) Soft golden fur covers you.`,
    tf: `(placeholder) Soft golden fur grows in.` });

FS.part("arms", "dog", { name: "dog paws", noun: "paws", species: "dog", tags: ["dog"],
    desc: `(placeholder) Your hands are padded paws with blunt claws.`,
    tf: `(placeholder) Your hands pad out into paws.` });

FS.part("lowerBody", "dog", { name: "dog legs", noun: "legs", feet: "paws", species: "dog", tags: ["dog", "biped"],
    desc: `(placeholder) You stand on strong legs that bend back at the ankle.`,
    tf: `(placeholder) Your legs reshape and your feet pad out.` });

FS.part("tail", "dog", { name: "dog tail", noun: "tail", species: "dog", tags: ["dog", "tailed"],
    desc: `(placeholder) A feathered tail wags behind you.`,
    tf: `(placeholder) A feathered tail grows out above your rump.` });

// Canine organ types: the dog's own, and the set the Gloryhole's "picky canine" outcome hands out (setGenitals set: "canine").
FS.organ("cock", "canine", { color: "red", name: "canine cock", noun: "cock", species: "dog", tags: ["cock", "male", "dog"], cards: ["Wink"],
  desc: `[placeholder: a canine cock in a furred sheath, [cockadj], swelling at the knot[if balls], over balls the size of [ballobj][/if]]`,
  tf: `[placeholder: your cock is a canine one now: sheath and knot]` });
FS.organ("pussy", "canine", { color: "red", name: "canine pussy", noun: "pussy", species: "dog", tags: ["pussy", "female", "dog"], cards: ["Wink"],
  desc: `[placeholder: a canine pussy in pale fur, [vdepth] and [vloose]]`,
  tf: `[placeholder: your pussy is a canine one now, furred and warm]` });

FS.species("dog", {
  label: "dog-morph",
  endow: {"cockLen":6,"vagDepth":5,"vagLoose":1},
  shape: {"girth":0.21,"ball":0.27,"flare":1.4,"flareName":"knot"},
  tfPriority: ["head","covering","tail","arms","lowerBody","genitals"],
  organs: { cock: "canine", pussy: "canine" },   // the organ types a dog body takes (defined below; also the Gloryhole's canine set)
  form: { name: "Dog-morph", species: "dog", height: 175, build: "average",
    parts: { head: "dog", covering: "dog", arms: "dog", lowerBody: "dog", tail: "dog", wings: "none" },
    desc: "(placeholder) Eager, furred and loyal." },
  relieve: {
    cock: ["[x](placeholder) You take your dog cock in hand, [cockadj] and [girthadj], and work it until the tension eases.[|](placeholder) You take the edge off with a few quick strokes.[/x]"],
    pussy: ["[x](placeholder) You work your dog pussy with your fingers, [vdepth] and [vloose], until the tension eases.[|](placeholder) You take the edge off with a few quick touches.[/x]"],
    climaxCock: "[x](placeholder) You come with a shudder and a groan.[|](placeholder) You finish with a long breath out.[/x]",
    climaxPussy: "[x](placeholder) You come with a shudder and a gasp.[|](placeholder) You finish with a long breath out.[/x]"
  }
});
