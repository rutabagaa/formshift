// The fennec species: its label, body numbers, parts, genitals, form preset and relief text.
// Template and notes: content/README.md

FS.part("head", "fennec", { name: "fennec head", noun: "muzzle", species: "fennec", tags: ["fennec", "furred"],
    desc: `Your face is a small fox's face with huge ears that turn toward every sound.`,
    tf: `Your face narrows into a small fox's muzzle and your ears grow huge.` });

FS.part("covering", "fennec", { name: "sand fur", noun: "fur", color: "sandy", species: "fennec", tags: ["fennec", "furred"],
    desc: `Pale sand-coloured fur covers you, soft and thick.`,
    tf: `Soft, pale sand-coloured fur grows in.` });

FS.part("arms", "fennec", { name: "fennec paws", noun: "paws", species: "fennec", tags: ["fennec"], cards: ["Quick Strike"],
    desc: `Your hands are small padded paws with neat black claws.`,
    tf: `Your hands shrink into small padded paws.` });

FS.part("lowerBody", "fennec", { name: "fennec legs", noun: "legs", feet: "paws", species: "fennec", tags: ["fennec", "biped"], heightMod: -10,
    desc: `You stand on light legs that bend backward at the ankle, with padded feet.`,
    tf: `Your legs go light and your feet pad out.`,
    passives: [{ id: "fleet", text: "Fleet: +1 block at the start of each turn.", mods: { startBlock: 1 } }] });

FS.part("tail", "fennec", { name: "fennec tail", noun: "tail", species: "fennec", tags: ["fennec", "tailed"],
    desc: `A bushy tail with a dark tip swings behind you.`,
    tf: `A bushy, dark-tipped tail grows out above your rump.` });

FS.genitals("fennec", {
  m: ["fennec cock", "cock", ["cock", "male", "fennec"], `Your fennec cock slides out of its sheath when you are worked up: [cockadj] and [girthadj], swelling at the knot.`],
  f: ["fennec pussy", "pussy", ["pussy", "female", "fennec"], `Your fennec pussy is a small, neat slit in pale fur, [vdepth] and [vloose].`],
  cards: ["Wink"]
});
// Alyssa's own pussy type (her variant, content/variants/npcs.js): placeholder desc for Writer.
FS.organ("pussy", "fennec_vulpine", { name: "vulpine pussy", noun: "pussy", species: "fennec", tags: ["pussy", "female", "fennec", "vulpine", "pierced"],
  desc: `(placeholder) Your vulpine pussy is dark and puffy, [vdepth] and [vloose], with a little gold ring through it.`, cards: ["Wink"] });

FS.species("fennec", {
  label: "fennec-morph",
  endow: {"cockLen":5,"vagDepth":5,"vagLoose":1},
  shape: {"girth":0.21,"ball":0.27,"flare":1.4,"flareName":"knot"},
  tfPriority: ["tail","head","covering","arms","lowerBody","wings","horns","genitals"],
  form: { name: "Fennec-morph", species: "fennec", height: 158, build: "lean",
            parts: { head: "fennec", covering: "fennec", arms: "fennec", lowerBody: "fennec", tail: "fennec", wings: "none" },
            desc: "Small, quick and big-eared." },
  relieve: {
    cock: [
      "[x]You curl up small and take your [cock] in your [hand:adj] [hand], [cockadj] and [girthadj], and stroke it quick and light while your big ears twitch with every pull.[if cock:fennec] It slips from its sheath, and the knot swells at the base.[/if][if balls] Your [ballsadj] balls, the size of [ballobj], tighten against you.[/if][|]You curl up small and take the edge off with a few quick strokes.[/x]",
      "[x]You tease yourself in short, greedy bursts, hips wriggling, ears flattening whenever you slow down.[if cock:fennec] The knot swells as you squeeze, and you whine at how tight it feels.[/if][if balls] Your [balls] tuck up warm against you.[/if][|]You tease yourself in short bursts until the pressure eases.[/x]"
    ],
    pussy: [
      "[x]You ease your [hand] between your thighs, over the [covering:adj] [covering], and find yourself soft and wet. You slip into your small, [vloose] [pussy], [vdepth], and your ears flick with every touch.[|]You ease your [hand] down and take the edge off gently.[/x]",
      "[x]You rub slow, slippery circles until your [pussy] clenches and your legs start to shake, and you bite back a whine so that no one wanders over to look.[|]You rub slow circles until the tension eases.[/x]"
    ],
    climaxCock: "[x]You cum with a [sound][if cock:fennec], knot swollen, spurting in pulses[/if], your ears pinned flat.[|]You finish with a long breath out.[/x]",
    climaxPussy: "[x]You cum with a [sound], clenching hard, your ears pinned flat.[|]You finish with a long breath out.[/x]"
  }
});
