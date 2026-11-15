// The human species: its label, body numbers, parts, genitals, form preset and relief text.
// Template and notes: content/README.md

FS.part("head", "human", { name: "human head", noun: "face", species: "human", tags: ["human"],
      desc: `Your face is human and unremarkable: [if female]fine-boned, with a mouth that has never once kept a secret[else]strong-browed, with a jaw that keeps a day's stubble and a stubborn dimple[/if], and eyes that track a room. Nobody would look twice at it.`,
      tf: `Your face rearranges itself with a wet, creaking ache and a rude little *pop*, until it's human again: flat, soft, and weirdly naked without the extra features.`,
      passives: [{ id: "cogent", text: "Cogent: +1 energy each turn while Corruption is under 20.", mods: { energy: 1 }, cond: { corrLt: 20 } }],
      cards: ["Analyze"] });

FS.part("head", "elf", { name: "elf head", noun: "face", species: "human", tags: ["human", "elf"],
      desc: `Your face is fine-boned and angular, with long pointed ears that sit high on your skull and move a little when you're listening.`,
      tf: `Your ears draw out into long points and your face narrows. You are an elf again.`,
      passives: [{ id: "cogent", text: "Cogent: +1 energy each turn while Corruption is under 20.", mods: { energy: 1 }, cond: { corrLt: 20 } }],
      cards: ["Analyze"] });

FS.part("head", "orc", { name: "orc head", noun: "face", species: "human", tags: ["human", "orc"],
      desc: `Your face is broad and heavy-browed, with a jutting jaw and two short lower tusks that rest against your upper lip.`,
      tf: `Your jaw pushes forward, your brow thickens, and two tusks grow up out of your lower teeth. You are an orc again.`,
      passives: [{ id: "tusks", text: "Tusked: your attacks deal +1 damage.", mods: { attackBonus: 1 } }],
      cards: [] });

FS.part("covering", "human", { name: "bare skin", noun: "skin", color: "pale", species: "human", tags: ["human"],
      desc: `Smooth, hairless skin covers you from crown to heel, warm and unmarked, pale where clothes keep the sun off it and pink wherever you blush, which is a lot of places.`,
      tf: `Your fur recedes in prickling waves until only smooth, bare skin is left. Everything feels about forty percent more sensitive and one hundred percent more drafty.`, passives: [], cards: [] });

FS.part("covering", "orc", { name: "green skin", noun: "skin", color: "green", species: "human", tags: ["human", "orc"],
      desc: `Thick green skin covers you from crown to heel, tough and a little rough, darker over your knuckles and shoulders and warm to the touch.`,
      tf: `Your skin darkens to green and thickens over your frame. You are an orc again.`, passives: [], cards: [] });

FS.part("arms", "human", { name: "human arms", noun: "hands", species: "human", tags: ["human"],
      desc: `Your arms and hands are human: five fingers, short nails, and an opposable thumb that has always made you feel employable.`,
      tf: `Your arms narrow and your hands reshape into plain five-fingered ones. Opposable thumbs: welcome back.`, passives: [{ id: "practised", text: "Practised hands: your attacks deal +1 damage.", mods: { attackBonus: 1 } }], cards: [] });

FS.part("lowerBody", "human", { name: "human legs", noun: "legs", species: "human", tags: ["human", "biped"], heightMod: 0,
      desc: `You stand on two sturdy human legs, plantigrade and unremarkable, which is more than can be said for what's between them.`,
      tf: `Your lower body shortens and settles onto two plain human legs with a tidy little *thunk*.`, passives: [{ id: "sure", text: "Sure-footed: +2 block at the start of each turn.", mods: { startBlock: 2 } }], cards: [] });

FS.genitals("human", {
  m: ["human cock", "cock", ["cock", "male", "human"], `Between your legs swings a [cockadj] human cock, [cocklen] inches long and [cockgirth] inches thick, uncut, veiny, and a bit of a show-off, with a head that peeks out of its hood whenever it catches a thought it likes. Underneath hang a pair of [ballsadj] balls the size of [ballobj] in a tight, wrinkly sack that has absolutely no sense of discretion.`],
  f: ["human pussy", "pussy", ["pussy", "female", "human"], `Between your thighs sits a human pussy, soft-lipped and [if furred]nested in a neat patch of [covering][else]neatly trimmed[/if], a wet pink cleft that runs [vdepth] inches deep and feels [vloose] around anything you invite in. Your clit pokes out the instant anyone so much as looks at it, and it has opinions about being looked at.`],
  cards: []
});

FS.species("human", {
  label: "human",
  endow: {"cockLen":6,"vagDepth":6,"vagLoose":2},
  shape: {"girth":0.24,"ball":0.28,"flare":1,"flareName":""},
  tfPriority: ["head","covering","arms","lowerBody","tail","wings","horns","genitals"],
  form: { name: "Human",        species: "human",  height: 176, torso: "lean",
            parts: { head: "human", covering: "human", arms: "human", lowerBody: "human", tail: "none", wings: "none" },
            desc: "Baseline human. The default body." },
  relieve: {
    cock: ["[x]You wrap your hand around your [cocklen] inch cock and stroke it from root to tip, thumb over the head on every upstroke. Your balls, the size of [ballobj], pull up tight as you speed up.[|]You settle in and take care of yourself until the tension lets go.[/x]","[x]You spit in your palm and get it going, [cocklen] inches of cock in your fist, [cockgirth] inches thick. Long pulls, slow at first, then faster.[|]You take a few quiet minutes to ease the pressure.[/x]"],
    pussy: ["[x]You slide a hand between your thighs and find yourself already wet. Two fingers go into your [vloose] pussy and curl at the [vdepth] inch depth you know by heart, while your thumb circles your clit.[|]You settle in and take care of yourself slowly, until the tension lets go.[/x]","[x]You stroke along your folds, wet and hot, and ease a finger in. Your pussy is [vloose] and [vdepth] inches deep, and it closes around the finger and holds on. Your hips lift into your hand.[|]You take a few quiet minutes to ease the pressure.[/x]"],
    climaxCock: "[x]You come with a groan, thick ropes of cum hitting the ground.[|]You finish with a long breath out.[/x]",
    climaxPussy: "[x]You come with a gasp, clenching around your fingers in long pulses.[|]You finish with a long breath out.[/x]"
  }
});
