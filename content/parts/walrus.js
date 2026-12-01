// The walrus species (Phase C): a walrus bull, huge, tusked, wrinkled, with a thick blubbery build. Source: the Walrus Bull (content/enemies/walrus_bull.js), a sea ambush near the wrecks.
// Placeholder descs. The tusks sit in the horns slot but are NOT tagged horned (no horn scenes fire). Slow on land ("slow" tag), fat, strong.
FS.part("head", "walrus", { name: "walrus head", noun: "face", species: "walrus", tags: ["walrus", "whiskered"],
    desc: `[placeholder] Your face is broad and heavy, with a bristling whiskered muzzle, small deep-set eyes and a thick, wrinkled brow.`,
    tf: `[placeholder] Your face broadens and your muzzle bristles with thick whiskers, your brow wrinkling heavy over your eyes.` });
FS.part("covering", "walrus", { name: "wrinkled hide", noun: "hide", color: "pink-brown", species: "walrus", tags: ["walrus", "slick", "furred"],
    desc: `[placeholder] Thick, wrinkled, pink-brown hide, sparsely furred, lies over a deep layer of blubber.`,
    tf: `[placeholder] Your skin thickens into a wrinkled pink-brown hide, the fur thinning to a short bristle.` });
FS.part("arms", "walrus", { name: "walrus flippers", noun: "flippers", species: "walrus", tags: ["walrus", "flippered"], cards: ["Tusk Jab"],
    desc: `[placeholder] Your arms are thick and strong and end in broad, wrinkled flippers.`,
    tf: `[placeholder] Your arms thicken and your hands spread into broad, wrinkled flippers.` });
FS.part("lowerBody", "walrus", { name: "walrus legs", noun: "legs", species: "walrus", tags: ["walrus", "aquatic", "slow", "fat"], heightMod: 0,
    desc: `[placeholder] Your legs are thick, short and heavy, ending in broad flipper-feet; on land you lumber.`,
    tf: `[placeholder] Your legs thicken and shorten, your feet spreading into heavy flippers.`,
    passives: [{ id: "bulk", text: "Bulk: start every combat with 4 block.", mods: { openBlock: 4 } }] });
FS.part("horns", "walrus", { name: "walrus tusks", noun: "tusks", species: "walrus", tags: ["walrus", "tusked"],
    desc: `[placeholder] Two long ivory tusks curve down from your upper lip.`,
    tf: `[placeholder] Two long ivory tusks push down out of your upper lip.` });
FS.part("tail", "walrus", { name: "walrus tail", noun: "tail", species: "walrus", tags: ["walrus", "tailed"],
    desc: `[placeholder] A short, blunt stub of a tail sits over your rump.`,
    tf: `[placeholder] A short, blunt tail stub forms over your rump.` });
FS.genitals("walrus", {
  m: ["walrus cock", "cock", ["cock", "male", "walrus"], `[placeholder] Your walrus cock is [cockadj] and [girthadj], hidden in a thick sheath, with heavy balls the size of [ballobj] deep in the blubber.`],
  f: ["walrus pussy", "pussy", ["pussy", "female", "walrus"], `[placeholder] Your walrus pussy is a thick-lipped, slick slit, [vdepth] and [vloose].`],
  cards: ["Charm"]
});
FS.species("walrus", {
  label: "walrus-morph",
  endow: {"cockLen":9,"vagDepth":7,"vagLoose":3},
  shape: {"girth":0.3,"ball":0.35,"flare":1,"flareName":""},
  tfPriority: ["horns","head","covering","arms","lowerBody","tail","wings","genitals"],
  form: { name: "Walrus-morph", species: "walrus", height: 200, torso: "obese",
            parts: { head: "walrus", covering: "walrus", arms: "walrus", lowerBody: "walrus", tail: "walrus", horns: "walrus", wings: "none" },
            desc: "Huge, tusked and slow on land." },
  relieve: {
    cock: ["[placeholder] You work your thick walrus cock out of its sheath and stroke it slow and heavy, [cockadj] and [girthadj]."],
    pussy: ["[placeholder] You rub your thick-lipped walrus pussy with a flipper until your belly shakes."],
    climaxCock: "[placeholder] You come with a deep bellow, belly rolling.",
    climaxPussy: "[placeholder] You come with a deep bellow, belly rolling and tusks scraping the boards."
  }
});
