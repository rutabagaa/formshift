// The oni (ogre) species: a Tsuzumi swamp form. Heavy, horned and brutish. ALL PROSE IS PLACEHOLDER for the Writer.
// Data shapes: docs/BODY_SYSTEM.md section 10. Stat shift: SPECIES_STATS.oni in src/constants.js (high Might, low Wit / Grace).
FS.part("head", "oni", { name: "oni head", noun: "face", species: "oni", tags: ["oni", "tsuzumi"], flags: ["smooth"],
    desc: `[placeholder] A broad, heavy oni face with a wide mouth, jutting tusks and a pair of short horns.`,
    tf: `[placeholder] Your face broadens and hardens into an oni's, tusks pushing up from your jaw and horns from your brow.` });
FS.part("covering", "oni", { name: "oni skin", noun: "skin", color: "red", species: "oni", tags: ["oni", "tsuzumi"], flags: ["smooth"],
    desc: `[placeholder] Thick, tough [coveringcolor] skin covers you, warm and hard as cured leather.`,
    tf: `[placeholder] Your skin thickens and flushes a deep [coveringcolor], tough as cured leather.` });
FS.part("arms", "oni", { name: "oni arms", noun: "hands", species: "oni", tags: ["oni", "tsuzumi"],
    desc: `[placeholder] Your arms are thick with heavy muscle, ending in big, blunt-fingered hands.`,
    tf: `[placeholder] Your arms swell with heavy muscle and your hands grow broad and blunt.` });
FS.part("lowerBody", "oni", { name: "oni legs", noun: "legs", species: "oni", tags: ["oni", "biped", "tsuzumi"],
    desc: `[placeholder] You stand on thick, pillar-like legs that end in broad, heavy feet.`,
    tf: `[placeholder] Your legs thicken into heavy pillars and your feet spread broad.` });
FS.genitals("oni", {
  m: ["oni cock", "cock", ["cock", "male", "oni"], `[placeholder] Your oni cock is [cockadj] and [girthadj], thick and heavy[if balls]; [ballcount] [ballsadj] balls hang below.[/if]`, `[placeholder] Your sex thickens into a heavy oni cock.`],
  f: ["oni pussy", "pussy", ["pussy", "female", "oni"], `[placeholder] Your oni pussy is [vdepth] and [vloose], warm and full.`, `[placeholder] Your sex settles into an oni's.`],
  cards: []
});
FS.species("oni", {
  label: "oni",
  endow: {"cockLen":8,"vagDepth":6,"vagLoose":2},
  shape: {"girth":0.26,"ball":0.32,"flare":1,"flareName":""},
  tfPriority: ["head","covering","arms","lowerBody","tail","horns","genitals"],
  form: { name: "Oni", species: "oni", height: 215, build: "stocky",
    parts: { head: "oni", covering: "oni", arms: "oni", lowerBody: "oni", tail: "none", wings: "none" },
    desc: "[placeholder] A huge, heavy oni with horns, tusks and thick coloured skin." },
  relieve: {
    cock: ["[placeholder][x]You take your [cock] in your [hand] and stroke until the edge is off.[|]You take the edge off.[/x]"],
    pussy: ["[placeholder][x]You rub your [pussy] with your [hand] until the edge is off.[|]You take the edge off.[/x]"],
    climaxCock: "[placeholder][x]You cum with a [sound], over your [hand].[|]You finish.[/x]",
    climaxPussy: "[placeholder][x]You cum with a [sound], thighs tight on your [hand].[|]You finish.[/x]"
  }
});
