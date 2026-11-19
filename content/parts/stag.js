// The stag species: its label, body numbers, parts, genitals, form preset and relief text.
// Template and notes: content/README.md

FS.part("head", "stag", { name: "stag head", noun: "muzzle", species: "stag", tags: ["stag", "cervid"],
      desc: `A long, delicate deer's face looks back from every reflection: wide dark eyes, a damp black nose, big ears that flick independently of each other and betray everything you're thinking.`,
      tf: `Your face lengthens into a soft-nosed muzzle and your ears slide up and out.`,
      cards: ["Heavy Strike"] });

FS.part("horns", "antlers", { name: "antlers", noun: "antlers", species: "stag", tags: ["stag", "cervid", "horns", "horned"],
      desc: `Antlers branch above your brow like a bare winter tree, velvet-soft at the tines and extremely good at catching doorframes.`,
      tf: `A tender pressure on your brow blossoms into velvet-wrapped antlers. You immediately bump them on something.`,
      passives: [{ id: "antlers", text: "Antlered: your attacks deal +1 damage.", mods: { attackBonus: 1 } }] });

FS.part("covering", "stag", { name: "tawny hide", noun: "fur", color: "tawny", species: "stag", tags: ["stag", "furred"],
      desc: `Thick tawny fur covers you, dappled with cream spots along your spine and flanks, plush at the throat and white at the belly. It is extremely pettable, and you have stopped pretending you mind.`,
      tf: `Tawny fur spills across your skin in a soft, spotted wave, thick as a winter coat. Somewhere, a stranger instantly wants to pet you.`,
      passives: [], cards: [] });

FS.part("arms", "stag", { name: "slender arms", noun: "hands", species: "stag", tags: ["stag"],
      desc: `Your arms are slim and tawny, ending in graceful hands with blunt, hoof-hard nails and dark leathery palms that are strangely soft for something so hard-edged.`,
      tf: `Your arms slim and furred; your nails thicken and darken into blunt little hooves that click against everything you pick up.`, passives: [], cards: [] });

FS.part("lowerBody", "stag", { name: "stag-taur body", noun: "legs", species: "stag", tags: ["stag", "taur", "hooved"], heightMod: 8,
      desc: `Below the waist you are not a biped at all: your human-shaped torso rises from the shoulders of a long, deep-chested stag's body with a barrel as broad as a cart, four slender, powerful legs ending in cloven hooves, and a lithe, muscled rump behind. Your hooves ring on stone, your weight makes boards complain, and you will never, ever fit in a rowboat.`,
      tf: `Your spine lengthens and your hips slide backward; with a wrenching, joyous heave you drop onto four legs and a deer's barrel, hooves clicking on the ground where your feet were. You take two experimental steps. Then you *gallop* two experimental steps.`,
      passives: [{ id: "fourfold", text: "Four-footed: +1 block at the start of each turn.", mods: { startBlock: 1 } }],
      cards: ["Press On", "Kick", "Charge", "Reckless Strike"] });

FS.part("tail", "stag", { name: "short flag tail", noun: "tail", species: "stag", tags: ["stag", "tailed"],
      desc: `A short, white-edged tail flags above your rump, and flicks up when you are startled, curious, or interested, which means you are in no position to bluff at cards.`,
      tf: `A short, fluffy tail sprouts above your rump, white on its underside, and flicks up the instant you notice it.`, passives: [], cards: [] });

FS.genitals("stag", {
  m: ["stag cock", "cock", ["cock", "male", "stag"], `Your stag-cock slides out of its sheath when you're worked up: [cocklen] inches long and [cockgirth] thick, tapered, [cockadj], and flaring to [flare] inches across at the tip. Behind it hangs a heavy pair of balls the size of [ballobj].`],
  f: ["doe pussy", "pussy", ["pussy", "female", "stag"], `Your doe's pussy is a plush, dark-lipped cleft with a clit that peeks out when you're excited, [vdepth] inches deep and [vloose], and it gives off a scent that makes the local stags lift their heads and begin making questionable decisions.`],
  cards: ["Show Off"]
});

// Equine genitals set (used by the Gloryhole's "picky equine" outcome): sheath and flare, with balls.
FS.part("genitals", "equine_m", { color: "mottled black", name: "equine cock", noun: "cock", species: "stag", tags: ["cock", "male", "stag"], cards: ["Show Off"],
  desc: `[placeholder: an equine cock in a sheath, [cocklen] inches long, flaring to [flare] inches at the tip, over heavy balls the size of [ballobj]]`,
  tf: `[placeholder: your cock is an equine one now: sheath, flare and a heavy pair of balls]` });
FS.part("genitals", "equine_f", { color: "dark", name: "equine pussy", noun: "pussy", species: "stag", tags: ["pussy", "female", "stag"], cards: ["Show Off"],
  desc: `[placeholder: an equine pussy, dark-lipped, [vdepth] inches deep and [vloose]]`,
  tf: `[placeholder: your pussy is an equine one now, dark-lipped and wide]` });

FS.species("stag", {
  label: "stag", labelF: "doe",
  endow: {"cockLen":11,"vagDepth":9,"vagLoose":3},
  shape: {"girth":0.2,"ball":0.24,"flare":1.4,"flareName":"flare"},
  tfPriority: ["lowerBody","head","horns","covering","tail","arms","genitals"],
  form: { name: "Stag-taur",    species: "stag",   height: 170, torso: "stocky",
            parts: { head: "stag", horns: "antlers", covering: "stag", arms: "stag", lowerBody: "stag", tail: "stag", wings: "none" },
            desc: "Four-legged, antlered, and far too much animal for a human boat." },
  relieve: {
    cock: ["[x]Your stag-cock is [cocklen] inches long, [cockgirth] thick and flaring to [flare] across at the tip. You pump it steadily, hips rocking, balls swinging against your palm, and a grunt builds low in your chest.[|]You find a steady rhythm and work the old animal heat out of yourself.[/x]","[x]Your stag-cock comes out of its sheath thick and slick, [cocklen] inches of it. You stroke it in long pulls, the flare swelling under your thumb, and your breathing turns into low, heavy groans.[|]You take your time and burn the heat off in long, slow strokes.[/x]"],
    pussy: ["[x]Your stag-pussy is swollen and slick before you even touch it. You work it with long firm strokes, [vloose] and [vdepth] inches deep, hips rocking, and a low sound builds in you that is close to a bellow.[|]You find a steady rhythm and work the old animal heat out of yourself.[/x]","[x]You stroke the full, heavy folds of your stag-pussy, slick and swollen and impossible to ignore. Two fingers sink in, and the musk coming off you gets stronger.[|]You take your time and burn the heat off in long, slow strokes.[/x]"],
    climaxCock: "[x]You come with a deep bugling groan, hips jerking, shot after heavy shot.[|]You finish with a long, low breath.[/x]",
    climaxPussy: "[x]You come with a deep bugling groan, thighs shaking, soaking the ground under you.[|]You finish with a long, low breath.[/x]"
  }
});
