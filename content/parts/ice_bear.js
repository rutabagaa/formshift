// Ice bear: leans large and fat (height, fat build, heavy frame). ALL PROSE IS PLACEHOLDER.
FS.part("head", "ice_bear", { name: "ice bear head", noun: "muzzle", species: "ice_bear", tags: ["ice_bear"], flags: ["muzzled", "furred"],
    desc: `(placeholder) Your face is a broad, pale bear muzzle with small rounded ears.`,
    tf: `(placeholder) Your face broadens into a pale bear muzzle.` });
FS.part("covering", "ice_bear", { name: "ice bear fur", noun: "fur", color: "white", species: "ice_bear", tags: ["ice_bear", "furred"], flags: ["furred", "fluffy"],
    desc: `(placeholder) A thick white coat covers you, dense enough to hide the weight under it.`,
    tf: `(placeholder) A thick white coat grows in.` });
FS.part("arms", "ice_bear", { capMods: { might: 10 }, name: "ice bear paws", noun: "paws", species: "ice_bear", tags: ["ice_bear"], flags: ["pawed", "padded"],
    desc: `(placeholder) Your arms are heavy and furred, ending in broad padded paws.`,
    tf: `(placeholder) Your arms thicken and your hands swell into broad paws.` });
FS.part("lowerBody", "ice_bear", { name: "ice bear legs", noun: "legs", feet: "paws", species: "ice_bear", tags: ["ice_bear", "biped"], flags: ["pawed", "padded"], heightMod: 12,
    desc: `(placeholder) You stand on thick, furred legs that end in broad paws.`,
    tf: `(placeholder) Your legs thicken and your feet pad out. You gain height.` });
FS.part("tail", "ice_bear", { name: "ice bear tail", noun: "tail", species: "ice_bear", tags: ["ice_bear", "tailed"], flags: ["furred"],
    desc: `(placeholder) A short, furred stub of a tail sits over your rump.`,
    tf: `(placeholder) A short furred tail-stub pushes out above your rump.` });
FS.genitals("ice_bear", {
  m: ["ice bear cock", "cock", ["cock", "male", "ice_bear"], `(placeholder) Your ice bear cock is [cockadj] and [girthadj], thick and blunt[if balls], over [ballcount] balls the size of [ballobj][/if].`],
  f: ["ice bear pussy", "pussy", ["pussy", "female", "ice_bear"], `(placeholder) Your ice bear pussy is a fur-thick slit, [vdepth] and [vloose].`],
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
    desc: "(placeholder) Large, pale and thick-coated, with a heavy belly." },
  relieve: {
    cock: ["[placeholder][x]You take your [cock] in your [hand] and stroke until the edge is off.[if balls] Your [balls] hang below.[/if][|]You take the edge off.[/x]"],
    pussy: ["[placeholder][x]You rub your [pussy] with your [hand] until the edge is off.[|]You take the edge off.[/x]"],
    climaxCock: "[placeholder][x]You cum with a [sound], over your [hand].[|]You finish.[/x]",
    climaxPussy: "[placeholder][x]You cum with a [sound], thighs tight on your [hand].[|]You finish.[/x]"
  }
});
