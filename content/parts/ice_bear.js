// Ice bear: leans large and fat (height, fat build, heavy frame). ALL PROSE IS PLACEHOLDER.
FS.part("head", "ice_bear", { name: "ice bear head", noun: "muzzle", species: "ice_bear", tags: ["ice_bear"], flags: ["muzzled", "furred"],
    desc: `Your face is an ice bear's: a broad, gently sloping muzzle ending in a [pick]wide black nose[|]damp black nose[/pick], with small rounded ears set far back and dark, deep-set eyes under a heavy brow.`,
    tf: `Your face broadens and your muzzle pushes forward in a long, gentle slope; your nose swells and turns black, your ears shrink and round, and your brow settles heavy over your eyes.` });
FS.part("covering", "ice_bear", { name: "ice bear fur", noun: "fur", color: "white", species: "ice_bear", tags: ["ice_bear", "furred"], flags: ["furred", "fluffy"],
    desc: `A thick [furcolor] coat covers you, [pick]coarse on the outside and soft as down beneath[|]dense, slightly oily, and warm to the touch[/pick]; it lies deep enough to hide [if fat]the soft weight[else]the muscle[/if] underneath it.`,
    tf: `A thick [furcolor] coat grows in over your skin, a coarse top layer over a soft, dense one, and a slow, deep warmth settles in beneath it.` });
FS.part("arms", "ice_bear", { capMods: { might: 10 }, name: "ice bear paws", noun: "paws", species: "ice_bear", tags: ["ice_bear"], flags: ["pawed", "padded"],
    desc: `Your arms are heavy and thickly furred, ending in broad, dark-padded paws tipped with short, strong claws; [pick]they swing with a slow, rolling weight[|]they hang with a ponderous, easy strength[/pick].`,
    tf: `Your arms thicken and grow heavy with muscle; your hands swell and broaden, your fingers shorten and fatten, and your nails darken into short, blunt claws over thick, dark pads.` });
FS.part("lowerBody", "ice_bear", { name: "ice bear legs", noun: "legs", feet: "paws", species: "ice_bear", tags: ["ice_bear", "biped"], flags: ["pawed", "padded"], heightMod: 12,
    desc: `You stand on thick, furred legs that end in broad, flat-soled paws; you walk with a [pick]slow, rolling gait[|]steady, swaying tread[/pick], and the ground takes your weight with a soft, dull pad.`,
    tf: `Your legs thicken and lengthen, and your feet spread into broad, flat paws that pad out with dark leather; you rise taller and heavier, and you feel the ground more firmly under you than before.` });
FS.part("tail", "ice_bear", { name: "ice bear tail", noun: "tail", species: "ice_bear", tags: ["ice_bear", "tailed"], flags: ["furred"],
    desc: `A short, thickly furred stub of a tail sits just over your rump, [pick]barely more than a tuft[|]small and round as a fist[/pick].`,
    tf: `A short, round stub pushes out above your rump and fills in with thick fur until it is a soft little tuft.` });
FS.genitals("ice_bear", {
  m: ["ice bear cock", "cock", ["cock", "male", "ice_bear"], `Your ice bear cock is [cockadj] and [girthadj], blunt and rounded at the tip, and it rests in a deep, furred sheath until you are aroused[if balls]; [ballcount] [ballsadj] balls, the size of [ballobj], hang beneath it in a warm, furred sac[/if].`, `Your cock reshapes, the tip blunting and rounding, until it is [cockadj] and [girthadj], and [cockcolor] from root to tip; a deep, furred sheath forms around the base and draws it in until you are aroused[if balls], and [ballcount] [ballsadj] balls, the size of [ballobj], settle beneath it in a warm, furred sac[/if].`],
  f: ["ice bear pussy", "pussy", ["pussy", "female", "ice_bear"], `Your ice bear pussy lies tucked under the thick fur between your thighs: a warm, plush slit, [vdepth] and [vloose], that smells faintly of musk when you are aroused.`, `Your sex tucks itself under a thickening of [furcolor] fur between your thighs and opens as a warm, plush slit, [vdepth] and [vloose], that smells faintly of musk when you are aroused.`],
  cards: []
});
FS.species("ice_bear", {
  label: "ice bear",
  endow: {"cockLen":8,"vagDepth":7,"vagLoose":2},
  shape: {"girth":0.24,"ball":0.3,"flare":1,"flareName":""},
  tfPriority: ["head","covering","arms","lowerBody","tail","horns","genitals"],
  form: { name: "Ice Bear", species: "ice_bear", height: 218, build: "fat",
    frame: { belly: 6, ass: 6, hips: 6 },
    parts: { head: "ice_bear", covering: "ice_bear", arms: "ice_bear", lowerBody: "ice_bear", tail: "ice_bear", wings: "none" },
    desc: "A broad, tall ice bear-folk with a deep chest, a heavy belly, and a thick pale coat; slow and rolling in its walk, and warm to stand beside." },
  relieve: {
    cock: ["[placeholder][x]You take your [cock] in your [hand] and stroke until the edge is off.[if balls] Your [balls] hang below.[/if][|]You take the edge off.[/x]"],
    pussy: ["[placeholder][x]You rub your [pussy] with your [hand] until the edge is off.[|]You take the edge off.[/x]"],
    climaxCock: "[placeholder][x]You cum with a [sound], over your [hand].[|]You finish.[/x]",
    climaxPussy: "[placeholder][x]You cum with a [sound], thighs tight on your [hand].[|]You finish.[/x]"
  }
});
