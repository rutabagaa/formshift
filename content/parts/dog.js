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
FS.organ("cock", "canine", { color: "red", name: "canine cock", noun: "cock", species: "dog", tags: ["cock", "male", "dog"], cards: ["Tease"],
  desc: `[placeholder: a canine cock in a furred sheath, [cockadj], swelling at the knot[if balls], over balls the size of [ballobj][/if]]`,
  tf: `[placeholder: your cock is a canine one now: sheath and knot]` });
FS.organ("pussy", "canine", { color: "red", name: "canine pussy", noun: "pussy", species: "dog", tags: ["pussy", "female", "dog"], cards: ["Tease"],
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
    cock: [
      "[x]You lean back and take your [cock] in your [hand:adj] [hand], [cockadj] and [girthadj], and stroke until it is slick and throbbing.[if cock:canine] It slides from its sheath, and the knot begins to swell at the base; you squeeze it, and pant.[/if][if balls] Your [ballcount] [ballsadj] balls draw up tight beneath it.[/if][|]You lean back and take the edge off, panting.[/x]",
      "[x]You work yourself in quick, eager strokes, hips bucking into your [hand] and a whine rising in your throat.[if cock:canine] The knot swells fat and hot in your grip, and you hold it tight.[/if][if balls] Your [balls] ache, round and heavy, and shift with every pull.[/if][|]You work yourself eagerly until the pressure eases.[/x]"
    ],
    pussy: [
      "[x]You slide your [hand] between your thighs and find yourself warm and slick. You tease along your [pussy], [vloose] and [vdepth], and ease in, and you pant as it takes you.[|]You slide your [hand] down and take the edge off slowly.[/x]",
      "[x]You press your hips into your own [hand] and rub until you are slick and shaking; you yip, and your [pussy] clenches, eager to be filled.[|]You rub until the tension eases.[/x]"
    ],
    climaxCock: "[x]You cum with a [sound][if cock:canine], the knot swollen hard in your grip[/if], hot ropes spilling over your [hand].[|]You finish with a long breath out.[/x]",
    climaxPussy: "[x]You cum with a [sound], your [pussy] clenching around your [hand] in long, helpless pulses.[|]You finish with a long breath out.[/x]"
  }
});
