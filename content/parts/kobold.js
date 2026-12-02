// The kobold species. Label is exactly "Kobold" (no "-folk"). Small and scaled. ALL PROSE IS PLACEHOLDER.
FS.part("head", "kobold", { name: "kobold head", noun: "muzzle", species: "kobold", tags: ["kobold"], flags: ["muzzled", "scaled"],
    desc: `(placeholder) Your face is a small, scaled muzzle with a narrow snout and short horns at the brow.`,
    tf: `(placeholder) Your face shortens into a scaled kobold muzzle.` });
FS.part("covering", "kobold", { name: "kobold scales", noun: "scales", color: "earth-brown", species: "kobold", tags: ["kobold", "scaled"], flags: ["scaled"],
    desc: `(placeholder) Small, tight scales cover you, dull and earth-coloured.`,
    tf: `(placeholder) Tight scales spread over your skin.` });
FS.part("arms", "kobold", { name: "kobold arms", noun: "claws", species: "kobold", tags: ["kobold", "clawed"], flags: ["taloned"],
    desc: `(placeholder) Your arms are thin and scaled, ending in small clawed hands.`,
    tf: `(placeholder) Your arms thin and scale over, and your hands become claws.` });
FS.part("lowerBody", "kobold", { name: "kobold legs", noun: "legs", feet: "claws", species: "kobold", tags: ["kobold", "biped"], flags: ["taloned", "padded"], heightMod: -8,
    desc: `(placeholder) You stand short on scaled, digitigrade legs that end in claws.`,
    tf: `(placeholder) Your legs shorten and scale over, and your feet become claws. You lose height.` });
FS.part("tail", "kobold", { name: "kobold tail", noun: "tail", species: "kobold", tags: ["kobold", "tailed"], flags: ["scaled", "long"],
    desc: `(placeholder) A long, tapered, scaled tail balances behind you.`,
    tf: `(placeholder) A long scaled tail pushes out above your rump.` });
FS.genitals("kobold", {
  m: ["kobold cock", "cock", ["cock", "male", "kobold"], `(placeholder) Your kobold cock is [cockadj] and [girthadj], tapered and hidden in a scaled slit when soft[if balls], over [ballcount] balls the size of [ballobj][/if].`],
  f: ["kobold pussy", "pussy", ["pussy", "female", "kobold"], `(placeholder) Your kobold pussy is a tight scaled slit, [vdepth] and [vloose].`],
  cards: []
});
FS.species("kobold", {
  label: "Kobold",
  endow: {"cockLen":4,"vagDepth":4,"vagLoose":1},
  shape: {"girth":0.18,"ball":0.22,"flare":1,"flareName":""},
  tfPriority: ["head","covering","arms","lowerBody","tail","horns","genitals"],
  form: { name: "Kobold", species: "kobold", height: 128, build: "wiry",
    parts: { head: "kobold", covering: "kobold", arms: "kobold", lowerBody: "kobold", tail: "kobold", wings: "none" },
    desc: "(placeholder) Small, scaled and sharp-faced. The name is Kobold, not kobold-folk." },
  relieve: {
    cock: ["[placeholder][x]You take your [cock] in your [hand] and stroke until the edge is off.[if balls] Your [balls] hang below.[/if][|]You take the edge off.[/x]"],
    pussy: ["[placeholder][x]You rub your [pussy] with your [hand] until the edge is off.[|]You take the edge off.[/x]"],
    climaxCock: "[placeholder][x]You cum with a [sound], over your [hand].[|]You finish.[/x]",
    climaxPussy: "[placeholder][x]You cum with a [sound], thighs tight on your [hand].[|]You finish.[/x]"
  }
});
