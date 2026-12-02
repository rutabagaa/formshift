// The human species: its label, body numbers, parts, genitals, form preset and relief text.
// Template and notes: content/README.md

FS.part("head", "human", { name: "human head", noun: "face", species: "human", tags: ["human"],
      desc: `Your face is human and unremarkable: [if female]fine-boned, with a mouth that has never once kept a secret[else]strong-browed, with a jaw that keeps a day's stubble and a stubborn dimple[/if], and eyes that track a room. Nobody would look twice at it.`,
      tf: `Your face rearranges itself with a wet, creaking ache and a rude little *pop*, until it's human again: flat, soft, and weirdly naked without the extra features.`,
      passives: [{ id: "cogent", text: "Cogent: Mental cards erode you 2 less.", mods: { mentalResist: 2 } }],
      cards: ["Analyze"] });

FS.part("head", "elf", { name: "elf head", noun: "face", species: "human", tags: ["human", "elf"],
      desc: `Your face is fine-boned and angular, with long pointed ears that sit high on your skull and move a little when you're listening.`,
      tf: `Your ears draw out into long points and your face narrows. You are an elf again.`,
      passives: [{ id: "cogent", text: "Cogent: Mental cards erode you 2 less.", mods: { mentalResist: 2 } }],
      cards: ["Analyze"] });

FS.part("head", "orc", { name: "orc head", noun: "face", species: "human", tags: ["human", "orc"],
      desc: `Your face is broad and heavy-browed, with a jutting jaw and two short lower tusks that rest against your upper lip.`,
      tf: `Your jaw pushes forward, your brow thickens, and two tusks grow up out of your lower teeth. You are an orc again.`,
      passives: [{ id: "tusks", text: "Tusked: your attacks deal +1 damage.", mods: { attackBonus: 1 } }],
      cards: [] });

FS.part("covering", "human", { name: "bare skin", noun: "skin", color: "pale", species: "human", tags: ["human"],
      desc: `Smooth, hairless skin covers you from crown to heel, warm and unmarked, [skincolor] where clothes keep the sun off it and pink wherever you blush, which is a lot of places.`,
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
  m: ["human cock", "cock", ["cock", "male", "human"], `Between your legs swings a human cock, [cockadj] and [girthadj], uncut, veiny, and a bit of a show-off, with a head that peeks out of its hood whenever it catches a thought it likes.[if balls] Underneath hang [ballcount] [ballsadj] balls the size of [ballobj] in a tight, wrinkly sack that has absolutely no sense of discretion.[/if]`],
  f: ["human pussy", "pussy", ["pussy", "female", "human"], `Between your thighs sits a human pussy, soft-lipped and [if furred]nested in a neat patch of [covering][else]neatly trimmed[/if], a wet pink cleft that runs [vdepth] and feels [vloose] around anything you invite in. Your clit pokes out the instant anyone so much as looks at it, and it has opinions about being looked at.`],
  cards: []
});

FS.species("human", {
  label: "human",
  endow: {"cockLen":6,"vagDepth":6,"vagLoose":2},
  shape: {"girth":0.24,"ball":0.28,"flare":1,"flareName":""},
  tfPriority: ["head","covering","arms","lowerBody","tail","wings","horns","genitals"],
  form: { name: "Human",        species: "human",  height: 176, build: "lean",
            parts: { head: "human", covering: "human", arms: "human", lowerBody: "human", tail: "none", wings: "none" },
            desc: "Baseline human. The default body." },
  relieve: {
    cock: [
      "[x][pick]You wrap your [hand:adj] [hand] around[|]You close your [hand:adj] [hand] around[/pick] your [cockadj], [girthadj] [cock] and [pick]stroke it from root to tip, lingering over the head on every upstroke[|]work it in steady strokes from root to tip[/pick].[if balls] Your [ballcount] [ballsadj] balls, the size of [ballobj], pull up tight as you speed up.[/if][|]You settle in and take care of yourself until the tension lets go.[/x]",
      "[x]You spit into your [hand] and take your [cock] in a firm grip; it is [cockadj] and [girthadj], and you work it in long pulls, slow at first, then faster.[if balls] Your [balls], the size of [ballobj], shift with every stroke.[/if][|]You take a few quiet minutes to ease the pressure.[/x]"
    ],
    pussy: [
      "[x]You slide your [hand] between your thighs, over the [covering:adj] [covering], and find yourself already wet. You ease into your [vloose] [pussy] and seek the place you know by heart; it runs [vdepth][if pussy], and you circle your clit as you work[/if].[|]You settle in and take care of yourself slowly, until the tension lets go.[/x]",
      "[x]You stroke along your folds, wet and hot, and ease your [hand] in. Your [pussy] is [vloose] and runs [vdepth], and it closes around you and holds on; your hips lift into your [hand].[|]You take a few quiet minutes to ease the pressure.[/x]"
    ],
    climaxCock: "[x]You cum with a [sound], [pick]thick ropes of cum hitting the ground[|]spilling over your [hand][/pick].[|]You finish with a long breath out.[/x]",
    climaxPussy: "[x]You cum with a [sound], clenching around your [hand] in long pulses.[|]You finish with a long breath out.[/x]"
  }
});
