// The goblin species: its label, body numbers, parts, genitals, form preset and relief text.
// Template and notes: content/README.md

FS.part("head", "goblin", { name: "goblin head", noun: "face", species: "goblin", tags: ["goblin"], cards: ["Wild Strike"],
    desc: `Your face is small and sharp, with a long nose, big pointed ears and yellow eyes that never stop looking for something to steal.`,
    tf: `Your ears stretch out into big points and your nose lengthens. You have a goblin's face.` });

FS.part("covering", "goblin", { name: "green hide", noun: "skin", color: "green", species: "goblin", tags: ["goblin"],
    desc: `Your skin is green and a little rough, darker over your knuckles and the tips of your ears.`,
    tf: `Your skin darkens to a rough green.` });

FS.part("arms", "goblin", { name: "goblin arms", noun: "hands", species: "goblin", tags: ["goblin"], cards: ["Quick Strike"],
    desc: `Your arms are thin and strong, with long fingers and sharp little nails.`,
    tf: `Your arms thin out and your fingers lengthen into a goblin's quick hands.` });

FS.part("lowerBody", "goblin", { name: "goblin legs", noun: "legs", species: "goblin", tags: ["goblin", "biped"], heightMod: -20,
    desc: `You stand on short, strong legs with wide flat feet.`,
    tf: `Your legs shorten and your feet go wide and flat. You lose a lot of height.`,
    passives: [{ id: "scurry", text: "Scurrying: start every combat with 2 block.", mods: { openBlock: 2 } }] });

FS.genitals("goblin", {
  m: ["goblin cock", "cock", ["cock", "male", "goblin"], `You have a stubby green goblin cock, [cocklen] inches long and [cockgirth] inches thick, with a heavy pair of balls the size of [ballobj] under it.`],
  f: ["goblin pussy", "pussy", ["pussy", "female", "goblin"], `Your goblin pussy is green-lipped and always damp, [vdepth] inches deep and [vloose], and it wants attention all the time.`],
  cards: ["Wink"]
});

FS.species("goblin", {
  label: "goblin",
  endow: {"cockLen":5,"vagDepth":5,"vagLoose":2},
  shape: {"girth":0.25,"ball":0.3,"flare":1,"flareName":""},
  tfPriority: ["head","covering","arms","lowerBody","tail","wings","horns","genitals"],
  form: { name: "Goblin", species: "goblin", height: 144, torso: "wiry",
            parts: { head: "goblin", covering: "goblin", arms: "goblin", lowerBody: "goblin", tail: "none", wings: "none" },
            desc: "Small, green and pushy." },
  relieve: {
    cock: ["[x]You grip your stubby goblin cock, [cocklen] inches of it, and work it fast, the way a goblin does everything.[|]You take the edge off with a few quick strokes.[/x]"],
    pussy: ["[x]You rub your green goblin pussy with two fingers, then three, and it is already wet.[|]You take the edge off with a few quick touches.[/x]"],
    climaxCock: "[x]You come with a cackle, spurting all over your fist.[|]You finish with a long breath out.[/x]",
    climaxPussy: "[x]You come with a cackle, clenching and soaking your hand.[|]You finish with a long breath out.[/x]"
  }
});
