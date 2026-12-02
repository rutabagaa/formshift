// Panda: a Tsuzumi form (parts are tagged tsuzumi). ALL PROSE IS PLACEHOLDER. The panda form turns on the panda speech filter (src/dialogue.js); NPCs with understands: ["panda"] still follow you.
FS.part("head", "panda", { name: "panda head", noun: "muzzle", species: "panda", tags: ["panda", "tsuzumi"], flags: ["muzzled", "furred"],
    desc: `(placeholder) Your face is a panda's: a round muzzle and dark patches around the eyes.`,
    tf: `(placeholder) Your face rounds into a panda's muzzle, and dark patches settle around your eyes.` });
FS.part("covering", "panda", { name: "panda fur", noun: "fur", color: "white", species: "panda", tags: ["panda", "furred", "tsuzumi"], flags: ["furred", "fluffy"],
    desc: `(placeholder) Thick white fur covers you, with black across the shoulders, legs and ears.`,
    tf: `(placeholder) Thick white fur grows in, and black markings settle across you.` });
FS.part("arms", "panda", { name: "panda paws", noun: "paws", species: "panda", tags: ["panda", "tsuzumi"], flags: ["pawed", "padded"],
    desc: `(placeholder) Your arms are thick and furred, ending in broad padded paws.`,
    tf: `(placeholder) Your arms thicken and your hands swell into broad paws.` });
FS.part("lowerBody", "panda", { name: "panda legs", noun: "legs", feet: "paws", species: "panda", tags: ["panda", "biped", "tsuzumi"], flags: ["pawed", "padded"],
    desc: `(placeholder) You stand on thick, furred legs that end in paws.`,
    tf: `(placeholder) Your legs thicken and your feet pad out into paws.` });
FS.part("tail", "panda", { name: "panda tail", noun: "tail", species: "panda", tags: ["panda", "tailed", "tsuzumi"], flags: ["furred"],
    desc: `(placeholder) A short, furred panda tail sits over your rump.`,
    tf: `(placeholder) A short furred tail pushes out above your rump.` });
FS.genitals("panda", {
  m: ["panda cock", "cock", ["cock", "male", "panda"], `(placeholder) Your panda cock is [cockadj] and [girthadj][if balls], over [ballcount] balls the size of [ballobj][/if].`],
  f: ["panda pussy", "pussy", ["pussy", "female", "panda"], `(placeholder) Your panda pussy is a thick-furred slit, [vdepth] and [vloose].`],
  cards: []
});
FS.species("panda", {
  label: "panda",
  endow: {"cockLen":6,"vagDepth":5,"vagLoose":2},
  shape: {"girth":0.22,"ball":0.28,"flare":1,"flareName":""},
  tfPriority: ["head","covering","arms","lowerBody","tail","horns","genitals"],
  form: { name: "Panda", species: "panda", height: 180, build: "chubby",
    parts: { head: "panda", covering: "panda", arms: "panda", lowerBody: "panda", tail: "panda", wings: "none" },
    desc: "(placeholder) Round, black-and-white, a Tsuzumi form." },
  relieve: {
    cock: ["[placeholder][x]You take your [cock] in your [hand] and stroke until the edge is off.[if balls] Your [balls] hang below.[/if][|]You take the edge off.[/x]"],
    pussy: ["[placeholder][x]You rub your [pussy] with your [hand] until the edge is off.[|]You take the edge off.[/x]"],
    climaxCock: "[placeholder][x]You cum with a [sound], over your [hand].[|]You finish.[/x]",
    climaxPussy: "[placeholder][x]You cum with a [sound], thighs tight on your [hand].[|]You finish.[/x]"
  }
});
