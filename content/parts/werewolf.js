// Werewolf: a night form met in the St Angus pastures and meadows. Reuses the dog's fur, paws, legs and canine organs; its own parts are the wolf head, the hunched legs and the bushy tail.
// Once you have one of its own parts, dog parts count toward werewolf too (SPECIES_KIN.werewolf in src/constants.js). ALL PROSE IS PLACEHOLDER for the Writer.
FS.part("head", "werewolf", { name: "wolf head", noun: "muzzle", species: "werewolf", tags: ["werewolf", "wolf", "canine", "furred"],
    desc: `[placeholder] A long wolf muzzle with sharp teeth, a black nose and tall pointed ears.`,
    tf: `[placeholder] Your face pushes out into a wolf's muzzle, teeth sharpening and ears rising to points.` });
FS.part("lowerBody", "werewolf", { name: "wolf legs", noun: "legs", feet: "paws", species: "werewolf", tags: ["werewolf", "wolf", "canine", "biped", "digitigrade"],
    desc: `[placeholder] Long, powerful legs that bend back at the hock and end in broad clawed paws.`,
    tf: `[placeholder] Your legs lengthen and bend back at the hock, your feet stretching into clawed paws.` });
FS.part("tail", "werewolf", { name: "wolf tail", noun: "tail", species: "werewolf", tags: ["werewolf", "wolf", "canine", "tailed"],
    desc: `[placeholder] A thick, bushy wolf tail.`,
    tf: `[placeholder] A thick, bushy tail grows out above your rump.` });
FS.species("werewolf", {
  label: "werewolf",
  endow: { cockLen: 8, vagDepth: 6, vagLoose: 2 },
  shape: { girth: 0.24, ball: 0.3, flare: 1.4, flareName: "knot" },
  tfPriority: ["head", "covering", "tail", "arms", "lowerBody", "genitals"],
  organs: { cock: "canine", pussy: "canine" },
  form: { name: "Werewolf", species: "werewolf", height: 205, build: "muscular",
    parts: { head: "werewolf", covering: "dog", arms: "dog", lowerBody: "werewolf", tail: "werewolf", wings: "none" },
    desc: "[placeholder] A tall, heavily built werewolf with a wolf muzzle, dark fur, clawed paws and a bushy tail." },
  relieve: {
    cock: ["[placeholder][x]You take your [cock] in your [hand] and stroke until the edge is off.[|]You take the edge off.[/x]"],
    pussy: ["[placeholder][x]You rub your [pussy] with your [hand] until the edge is off.[|]You take the edge off.[/x]"],
    climaxCock: "[placeholder][x]You cum with a [sound], over your [hand].[|]You finish.[/x]",
    climaxPussy: "[placeholder][x]You cum with a [sound], over your [hand].[|]You finish.[/x]"
  }
});
