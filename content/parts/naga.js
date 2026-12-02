// Naga: a snake lower body (plan naga). ALL PROSE IS PLACEHOLDER.
// No feet: [feet] falls back to "coils". Genital slit is the pussy type; hemipenes is an optional cock type (the system already supports types).
FS.part("head", "naga", { name: "naga head", noun: "muzzle", species: "naga", tags: ["naga"], flags: ["muzzled", "scaled"],
    desc: `(placeholder) Your face is a naga's: smooth-scaled, with a flat snake's muzzle and still eyes.`,
    tf: `(placeholder) Your face smooths into a snake's, scales and all.` });
FS.part("covering", "naga", { name: "naga scales", noun: "scales", color: "green", species: "naga", tags: ["naga", "scaled"], flags: ["scaled"],
    desc: `(placeholder) Smooth scales cover you, cool and close-fitting.`,
    tf: `(placeholder) Scales spread over your skin in a close, cool coat.` });
FS.part("arms", "naga", { name: "naga arms", noun: "hands", species: "naga", tags: ["naga"],
    desc: `(placeholder) Your arms are scaled and lean, ending in long-fingered hands.`,
    tf: `(placeholder) Your arms scale over, fingers long and sure.` });
FS.part("lowerBody", "naga", { name: "naga coils", noun: "coils", feet: "coils", foot: "coil", species: "naga", tags: ["naga"], plan: "naga",
    desc: `(placeholder) Below the waist you have no legs at all: a long, heavy snake's body in [assadj] coils, with a genital slit where the hips would be, and no feet.`,
    tf: `(placeholder) Your legs fuse and lengthen into a long snake's body; your feet are gone, and you move in coils.` });
FS.part("tail", "naga_tip", { name: "naga tail-tip", noun: "tail", species: "naga", tags: ["naga", "tailed"],
    desc: `(placeholder) The last length of your coils tapers to a snake's tail-tip.`,
    tf: `(placeholder) Your coils taper to a fine snake's tip.` });
FS.organ("cock", "hemipenes", { color: "dark", name: "hemipenes", noun: "hemipenes", species: "naga", tags: ["cock", "male", "naga"],
    desc: `[placeholder: a pair of hemipenes, [cockadj] and [girthadj], that slip from a genital slit[if balls], over [ballcount] balls the size of [ballobj][/if]]`,
    tf: `[placeholder: your cock is a pair of hemipenes now, kept in a slit]` });
FS.organ("pussy", "slit", { color: "dark", name: "genital slit", noun: "slit", species: "naga", tags: ["pussy", "female", "naga"],
    desc: `[placeholder: a tight genital slit in your coils, [vdepth] and [vloose]]`,
    tf: `[placeholder: your sex is a genital slit in your coils now]` });
FS.species("naga", {
  label: "naga",
  endow: {"cockLen":9,"vagDepth":8,"vagLoose":2},
  shape: {"girth":0.22,"ball":0.22,"flare":1,"flareName":""},
  tfPriority: ["lowerBody","head","covering","arms","tail","horns","genitals"],
  organs: { cock: "hemipenes", pussy: "slit" },
  form: { name: "Naga", species: "naga", height: 180, build: "lithe",
    parts: { head: "naga", covering: "naga", arms: "naga", lowerBody: "naga", tail: "naga_tip", wings: "none" },
    desc: "(placeholder) A scaled upper body on long snake coils, with a genital slit and no feet." },
  relieve: {
    cock: ["[placeholder][x]You work your [cock] from its slit and stroke until the edge is off.[if balls] Your [balls] hang below.[/if][|]You take the edge off.[/x]"],
    pussy: ["[placeholder][x]You slip a [hand] into your [pussy] and work it until the edge is off.[|]You take the edge off.[/x]"],
    climaxCock: "[placeholder][x]You cum with a [sound], over your [hand].[|]You finish.[/x]",
    climaxPussy: "[placeholder][x]You cum with a [sound], coils tightening on your [hand].[|]You finish.[/x]"
  }
});
