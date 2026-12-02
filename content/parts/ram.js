// Ram and sheep: one species (id "ram") with two forms, on the bull/cow pattern. The ram form has horns and leans masc (femMod on the horns).
// The sheep form is fluffy, hornless, and leans femme (femMod on the wool). ALL PROSE IS PLACEHOLDER.
FS.part("head", "ram", { name: "ram head", noun: "muzzle", species: "ram", tags: ["ram"], flags: ["muzzled", "furred"],
    desc: `Your face is a ram's: a long, blunt muzzle with a split upper lip and a soft, damp nose, and wide-set eyes whose pupils are flat dark bars; your ears stick out to the sides, and [pick]turn to every sound[|]flick at the smallest noise[/pick].`,
    tf: `Your face pushes out into a long, blunt muzzle; your upper lip splits at the centre, your eyes slide toward the sides of your head, and your pupils stretch into flat dark bars as your ears widen and settle outward.` });
FS.part("horns", "ram_horns", { name: "ram horns", noun: "horns", species: "ram", tags: ["ram", "horns", "horned"], femMod: -25,
    desc: `A pair of heavy ram's horns grows from your brow and curls back and down around your ears in [pick]thick, ridged spirals[|]a wide, heavy curl[/pick]; they [pick]ring dully when anything knocks against them[|]are ridged and rough, and hard as stone[/pick].`,
    tf: `Two hard knots swell at your brow and push out; they ridge, thicken, and begin to curl back past your ears, and their weight pulls at your neck until your muscles grow to carry them.` });
FS.part("covering", "ram", { name: "short wool", noun: "wool", color: "cream", species: "ram", tags: ["ram", "furred"], flags: ["furred"],
    desc: `A short, tight [furcolor] fleece of crimped wool covers you, [pick]springy under a hand[|]dense as a mat[/pick]; it sits close to your skin and keeps its shape.`,
    tf: `Short, tight wool crimps out of your skin in a [furcolor] fleece, springy and dense, until you are covered from neck to ankle.` });
FS.part("covering", "sheep", { name: "fluffy fleece", noun: "wool", color: "cream", species: "ram", tags: ["ram", "furred"], flags: ["furred", "fluffy"], femMod: 25,
    desc: `A thick, fluffy [furcolor] fleece covers you, deep enough to sink a hand into past the wrist; it is soft, heavy, and [pick]warm all the way through[|]hugs every curve of you[/pick].`,
    tf: `A thick, soft fleece pours out of your skin in [furcolor] curls, deepening and fluffing until you are wrapped in it, and it softens every line of your shape.` });
FS.part("arms", "ram", { name: "ram arms", noun: "hands", species: "ram", tags: ["ram"],
    desc: `Your arms are sturdy and woolled to the wrist, ending in broad hands with thick, short fingers and blunt, hoof-hard nails.`,
    tf: `Your arms thicken and fill out with muscle; your fingers shorten and stiffen, and your nails flatten and harden into blunt, hoof-like tips.` });
FS.part("lowerBody", "ram", { name: "ram legs", noun: "legs", feet: "hooves", species: "ram", tags: ["ram", "biped", "hooved"], flags: ["hoofed"],
    desc: `You stand on sturdy legs that bend back at the hock and end in neat, cloven hooves; you walk with a [pick]light, clipped step[|]quick, sure-footed tread[/pick], and the ground rings under every footfall.`,
    tf: `Your legs reshape, the heel lifting and the joint bending back, and your feet narrow and harden into neat, cloven hooves that click on the ground.` });
FS.part("tail", "ram", { name: "docked tail", noun: "tail", species: "ram", tags: ["ram", "tailed"], flags: ["furred"],
    desc: `A short, woolly tail sits over your rump, [pick]twitching when you are nervous[|]giving a quick wag when you are pleased[/pick].`,
    tf: `A short tail pushes out above your rump and fills in with wool until it is a soft, round stub that twitches by itself.` });
FS.genitals("ram", {
  m: ["ram cock", "cock", ["cock", "male", "ram"], `Your ram cock is [cockadj] and [girthadj], tapering to a narrow tip with a thin, flexible point that twitches when you are aroused, and it curves in a slow S inside its woolly sheath until you are hard[if balls]; [ballcount] [ballsadj] balls, the size of [ballobj], hang low in a woolly sac[/if].`, `Your cock reshapes, tapering to a narrow tip with a thin, flexible point, [cockadj] and [girthadj]; it is [cockcolor] along its length, and a woolly sheath forms around it and draws it in, where it curves in a slow S until you are hard[if balls], and [ballcount] [ballsadj] balls, the size of [ballobj], settle low in a woolly sac[/if].`],
  f: ["sheep pussy", "pussy", ["pussy", "female", "ram"], `Your sheep pussy is a soft slit fringed with crimped wool, [vdepth] and [vloose], that goes damp and warm when you are aroused.`, `Your sex softens into a slit fringed with crimped [furcolor] wool, [vdepth] and [vloose], that goes damp and warm when you are aroused.`],
  cards: []
});
FS.species("ram", {
  label: "ram", labelF: "sheep",
  endow: {"cockLen":7,"vagDepth":6,"vagLoose":2},
  shape: {"girth":0.22,"ball":0.28,"flare":1,"flareName":""},
  tfPriority: ["head","horns","covering","arms","lowerBody","tail","genitals"],
  form: { name: "Ram", species: "ram", height: 178, build: "stocky",
    parts: { head: "ram", horns: "ram_horns", covering: "ram", arms: "ram", lowerBody: "ram", tail: "ram", wings: "none" },
    desc: "A stocky, close-fleeced ram-man with a heavy brow and curling horns; the horns lean the body masculine." },
  relieve: {
    cock: ["[placeholder][x]You take your [cock] in your [hand] and stroke until the edge is off.[if balls] Your [balls] hang below.[/if][|]You take the edge off.[/x]"],
    pussy: ["[placeholder][x]You rub your [pussy] with your [hand] until the edge is off.[|]You take the edge off.[/x]"],
    climaxCock: "[placeholder][x]You cum with a [sound], over your [hand].[|]You finish.[/x]",
    climaxPussy: "[placeholder][x]You cum with a [sound], thighs tight on your [hand].[|]You finish.[/x]"
  }
});
// The sheep form (bull/cow pattern): same species, fluffy covering, no horns, a softer build. The sheep *goal* also pushes toward female.
FS.form("sheep", { name: "Sheep", species: "ram", height: 165, build: "soft",
  parts: { head: "ram", horns: "none", covering: "sheep", arms: "ram", lowerBody: "ram", tail: "ram", wings: "none" },
  desc: "A soft, round, hornless sheep-folk wrapped in a deep, fluffy fleece; the fleece leans the body feminine." });
