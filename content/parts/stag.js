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

FS.part("lowerBody", "stag", { name: "stag-taur body", noun: "legs", species: "stag", tags: ["stag", "taur", "hooved"], plan: "taur", heightMod: 8,
      desc: `Below the waist you are not a biped at all: your human-shaped torso rises from the shoulders of a long, deep-chested stag's body with a barrel as broad as a cart, four slender, powerful legs ending in cloven hooves, and a lithe, muscled rump behind. Your hooves ring on stone, your weight makes boards complain, and you will never, ever fit in a rowboat.`,
      tf: `Your spine lengthens and your hips slide backward; with a wrenching, joyous heave you drop onto four legs and a deer's barrel, hooves clicking on the ground where your feet were. You take two experimental steps. Then you *gallop* two experimental steps.`,
      passives: [{ id: "fourfold", text: "Four-footed: +1 block at the start of each turn.", mods: { startBlock: 1 } }],
      cards: ["Press On", "Kick", "Charge", "Reckless Strike"] });

FS.part("tail", "stag", { name: "short flag tail", noun: "tail", species: "stag", tags: ["stag", "tailed"],
      desc: `A short, white-edged tail flags above your rump, and flicks up when you are startled, curious, or interested, which means you are in no position to bluff at cards.`,
      tf: `A short, fluffy tail sprouts above your rump, white on its underside, and flicks up the instant you notice it.`, passives: [], cards: [] });

FS.genitals("stag", {
  m: ["stag cock", "cock", ["cock", "male", "stag"], `Your stag-cock slides out of its sheath when you're worked up: [cockadj] and [girthadj], tapered, and flaring at the tip.[if balls] Behind it hang [ballcount] [ballsadj] balls the size of [ballobj].[/if]`],
  f: ["doe pussy", "pussy", ["pussy", "female", "stag"], `Your doe's pussy is a plush, dark-lipped cleft with a clit that peeks out when you're excited, [vdepth] and [vloose], and it gives off a scent that makes the local stags lift their heads and begin making questionable decisions.`],
  cards: ["Show Off"]
});

FS.species("stag", {
  label: "stag", labelF: "doe",
  endow: {"cockLen":11,"vagDepth":9,"vagLoose":3},
  shape: {"girth":0.2,"ball":0.24,"flare":1.4,"flareName":"flare"},
  tfPriority: ["lowerBody","head","horns","covering","tail","arms","genitals"],
  form: { name: "Stag-taur",    species: "stag",   height: 170, build: "stocky",
            parts: { head: "stag", horns: "antlers", covering: "stag", arms: "stag", lowerBody: "stag", tail: "stag", wings: "none" },
            desc: "Four-legged, antlered, and far too much animal for a human boat." },
  relieve: {
    cock: [
      "[x]You stand with your [feet] apart and take your [cock] in your [hand:adj] [hand], [cockadj] and [girthadj], and pump it steadily, hips rocking.[if cock:stag] The flare swells under your thumb, thick and slick.[/if][if balls] Your [ballsadj] balls, the size of [ballobj], swing against your wrist.[/if] A low grunt builds in your chest.[|]You find a steady rhythm and work the old animal heat out of yourself.[/x]",
      "[x]You stroke in long, deliberate pulls, and the musk of the rut comes off you in waves until your breath turns to deep, heavy groans.[if balls] Your [balls] draw up hard.[/if][|]You take your time and burn the heat off in long, slow strokes.[/x]"
    ],
    pussy: [
      "[x]You are swollen and slick before you even touch yourself. You work your [pussy], [vloose] and [vdepth], with long, firm strokes, hips rocking, and a low sound builds in you that is close to a bellow.[|]You find a steady rhythm and work the heat out of yourself.[/x]",
      "[x]You stroke the full, heavy folds, slick and impossible to ignore, and press your [hand] in until the musk coming off you grows stronger.[|]You take your time and burn the heat off in long, slow strokes.[/x]"
    ],
    climaxCock: "[x]You cum with a [sound][if cock:stag], hips jerking, shot after heavy shot[/if].[|]You finish with a long, low breath.[/x]",
    climaxPussy: "[x]You cum with a [sound], thighs shaking, soaking the ground beneath you.[|]You finish with a long, low breath.[/x]"
  }
});
