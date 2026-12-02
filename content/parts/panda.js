// Panda: a Tsuzumi form (parts are tagged tsuzumi). ALL PROSE IS PLACEHOLDER. The panda form turns on the panda speech filter (src/dialogue.js); NPCs with understands: ["panda"] still follow you.
FS.part("head", "panda", { name: "panda head", noun: "muzzle", species: "panda", tags: ["panda", "tsuzumi"], flags: ["muzzled", "furred"],
    desc: `Your face is a panda's: a round, broad muzzle with a dark nose, small rounded ears, and dark patches around your eyes that give you a [pick]mild, thoughtful look[|]sleepy, gentle look[/pick].`,
    tf: `Your face rounds and broadens into a panda's muzzle; your ears shrink and round, your nose darkens, and dark patches settle around your eyes.` });
FS.part("covering", "panda", { name: "panda fur", noun: "fur", color: "white", species: "panda", tags: ["panda", "furred", "tsuzumi"], flags: ["furred", "fluffy"],
    desc: `Thick, fluffy [furcolor] fur covers you, coarse on top and woolly beneath, with bold dark markings set off against the pale of the rest.`,
    tf: `Thick, coarse [furcolor] fur grows in over your skin, deep and woolly, and bold dark markings settle across you as it fills out.` });
FS.part("arms", "panda", { name: "panda paws", noun: "paws", species: "panda", tags: ["panda", "tsuzumi"], flags: ["pawed", "padded"],
    desc: `Your arms are thick and heavily furred, ending in broad, padded paws; the pad at each wrist works almost like a thumb, and you can hold a stalk or a cup with surprising deftness.`,
    tf: `Your arms thicken with soft, heavy muscle; your hands swell into broad, padded paws, your fingers shorten, and a stout pad rises at each wrist to meet them like a thumb.` });
FS.part("lowerBody", "panda", { name: "panda legs", noun: "legs", feet: "paws", species: "panda", tags: ["panda", "biped", "tsuzumi"], flags: ["pawed", "padded"],
    desc: `You stand on thick, furred legs that end in broad, flat-soled paws; you walk with an [pick]unhurried, rolling gait[|]easy, ambling tread[/pick], and you sit as comfortably as you stand.`,
    tf: `Your legs thicken and settle, and your feet spread into broad, flat-soled paws; your walk slows to an easy amble.` });
FS.part("tail", "panda", { name: "panda tail", noun: "tail", species: "panda", tags: ["panda", "tailed", "tsuzumi"], flags: ["furred"],
    desc: `A short, furred tail sits over your rump, [pick]round as a pom-pom[|]small and soft[/pick].`,
    tf: `A small, round tail pushes out above your rump and fills in with soft fur.` });
FS.genitals("panda", {
  m: ["panda cock", "cock", ["cock", "male", "panda"], `Your panda cock is [cockadj] and [girthadj], held in a thickly furred sheath until you are aroused, with a blunt, rounded tip[if balls]; [ballcount] [ballsadj] balls, the size of [ballobj], hang in a furred sac beneath it[/if].`, `Your cock reshapes, [cockadj] and [girthadj], and [cockcolor] along its length, with a blunt, rounded tip; a thickly furred sheath forms around it and draws it in until you are aroused[if balls], and [ballcount] [ballsadj] balls, the size of [ballobj], settle into a furred sac below[/if].`],
  f: ["panda pussy", "pussy", ["pussy", "female", "panda"], `Your panda pussy is a plush slit hidden deep in thick fur, [vdepth] and [vloose], that goes warm and slick when you are aroused.`, `Your sex settles under thick, soft fur and opens as a plush slit, [vdepth] and [vloose], warm and quick to go slick.`],
  cards: []
});
FS.species("panda", {
  label: "panda",
  endow: {"cockLen":6,"vagDepth":5,"vagLoose":2},
  shape: {"girth":0.22,"ball":0.28,"flare":1,"flareName":""},
  tfPriority: ["head","covering","arms","lowerBody","tail","horns","genitals"],
  form: { name: "Panda", species: "panda", height: 180, build: "chubby",
    parts: { head: "panda", covering: "panda", arms: "panda", lowerBody: "panda", tail: "panda", wings: "none" },
    desc: "A round, thick-bodied panda with pale fur and dark markings, broad paws, and a gentle manner; a Tsuzumi form." },
  relieve: {
    cock: ["[placeholder][x]You take your [cock] in your [hand] and stroke until the edge is off.[if balls] Your [balls] hang below.[/if][|]You take the edge off.[/x]"],
    pussy: ["[placeholder][x]You rub your [pussy] with your [hand] until the edge is off.[|]You take the edge off.[/x]"],
    climaxCock: "[placeholder][x]You cum with a [sound], over your [hand].[|]You finish.[/x]",
    climaxPussy: "[placeholder][x]You cum with a [sound], thighs tight on your [hand].[|]You finish.[/x]"
  }
});
