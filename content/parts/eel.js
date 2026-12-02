// The eel species (Phase C): a moray / eel-morph, long, dark, with sharp little teeth and a body that coils. Source: the Moray (content/enemies/moray.js), a sea ambush near the wrecks.
// Placeholder descs. A lithe, wet, wiry body; "aquatic" tag; the tail is a long finned eel tail.
FS.part("head", "eel", { name: "eel head", noun: "face", species: "eel", tags: ["eel", "fanged"],
    desc: `[placeholder] Your face is long and flat, with wide-set pale eyes, a broad mouth and rows of small, needle-fine teeth.`,
    tf: `[placeholder] Your face flattens and lengthens, your eyes go pale and your teeth come in thin and sharp.` });
FS.part("covering", "eel", { name: "eel skin", noun: "skin", color: "olive-black", species: "eel", tags: ["eel", "slick", "scaled"],
    desc: `[placeholder] Smooth, scaleless, mottled olive-black skin covers you, always slick, with a faint pale lateral line down each side.`,
    tf: `[placeholder] Your skin slicks over, smooth and scaleless and mottled dark.` });
FS.part("arms", "eel", { name: "finned arms", noun: "arms", hand: "fin", species: "eel", tags: ["eel"], cards: ["Coil"],
    desc: `[placeholder] Your arms are long and boneless-looking, with thin webbing between the fingers and a low fin along the forearm.`,
    tf: `[placeholder] Your arms lengthen and loosen, and a thin fin runs up each forearm.` });
FS.part("lowerBody", "eel", { name: "eel legs", noun: "legs", species: "eel", tags: ["eel", "aquatic", "biped"], heightMod: 4,
    desc: `[placeholder] Your legs are long and smooth, fused almost together from hip to knee and loosely webbed below.`,
    tf: `[placeholder] Your legs lengthen and smooth, and the thighs press together as if they wanted to be one.`,
    passives: [{ id: "slick", text: "Slick: start every combat with 2 block.", mods: { openBlock: 2 } }] });
FS.part("tail", "eel", { name: "eel tail", noun: "tail", species: "eel", tags: ["eel", "tailed", "longtail"],
    desc: `[placeholder] A long, finned tail trails behind you, [if large]longer than you are tall[else]as long as you are tall[/if], and coils when you stand still.`,
    tf: `[placeholder] A long finned tail unrolls out of the base of your spine.` });
FS.genitals("eel", {
  m: ["eel cock", "cock", ["cock", "male", "eel"], `[placeholder] Your eel cock is long and thin and ridged, [cockadj] and [girthadj], and it moves a little on its own.`],
  f: ["eel pussy", "pussy", ["pussy", "female", "eel"], `[placeholder] Your eel pussy is a narrow, slick, clasping slit, [vdepth] and [vloose], that tightens by itself.`],
  cards: ["Charm"]
});
FS.species("eel", {
  label: "eel-morph",
  endow: {"cockLen":7,"vagDepth":8,"vagLoose":2},
  shape: {"girth":0.15,"ball":0.15,"flare":1,"flareName":""},
  tfPriority: ["tail","covering","head","arms","lowerBody","wings","horns","genitals"],
  form: { name: "Eel-morph", species: "eel", height: 182, build: "wiry",
            parts: { head: "eel", covering: "eel", arms: "eel", lowerBody: "eel", tail: "eel", wings: "none" },
            desc: "Long, dark and slick." },
  relieve: {
    cock: [
      "[x]You coil your [hand] around your [cock], [cockadj] and [girthadj], and it winds back round your grip, slick and cool.[if balls] Your [balls] tighten against you.[/if][if tailed] Your [tail] lashes behind you.[/if][|]You settle in and take your time.[/x]",
      "[x]You stroke in long, winding pulls, and every slick ripple of your body answers the touch, until you hiss.[if balls] Your [ballsadj] balls, the size of [ballobj], draw up tight.[/if][|]You settle in and take your time.[/x]"
    ],
    pussy: [
      "[x]Your [pussy] clenches round your [hand] on its own, narrow and slick, [vdepth].[|]You settle in and take your time.[/x]",
      "[x]You glide your [hand] along your slick folds and ease in, [vloose], and your body coils with every touch.[if tailed] Your [tail] curls round your thigh.[/if][|]You settle in and take your time.[/x]"
    ],
    climaxCock: "[x]You cum with a [sound][if tailed], [tail] lashing[/if].[|]You finish with a long, slow breath.[/x]",
    climaxPussy: "[x]You cum with a [sound][if tailed], [tail] lashing[/if], thighs locked together.[|]You finish with a long, slow breath.[/x]"
  }
});
