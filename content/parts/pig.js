// The pig species: its label, body numbers, parts, genitals, form preset and relief text. For now its only road in is the pig pirate's hex spreading
// (the Hair Trigger curse's `spread`, see content/curses/hair_trigger.js), so every text here is a placeholder.
// Template and notes: content/README.md

FS.part("head", "pig", { name: "pig snout", noun: "snout", species: "pig", tags: ["pig"], cards: ["Wild Strike"],
      desc: `[placeholder] Your face pushes forward into a broad, flat pig's snout with a wet pink nose that never stops snuffling. Floppy ears hang either side of it.`,
      tf: `[placeholder] Your nose flattens and pushes out into a wet pink snout, and your ears flop down. You snort without meaning to.` });

FS.part("covering", "pig", { name: "pig hide", noun: "skin", color: "pink", species: "pig", tags: ["pig"],
      desc: `[placeholder] Your skin is thick, pink and sparsely bristled, and it flushes darker whenever you are warm or worked up.`,
      tf: `[placeholder] Your skin thickens and turns a blotchy pink, and coarse little bristles prickle up all over it.` });

FS.part("arms", "pig", { name: "pig hands", noun: "hands", species: "pig", tags: ["pig"],
      desc: `[placeholder] Your hands are thick and stubby, the fingers short and blunt, the nails dark and hard like little hooves.`,
      tf: `[placeholder] Your fingers shorten and thicken, and your nails darken into hard, blunt hoof-tips.` });

FS.part("lowerBody", "pig", { name: "pig legs", noun: "legs", species: "pig", tags: ["pig", "biped", "hooved"],
      desc: `[placeholder] You stand on stout pink legs that end in small cloven trotters. They clack on hard floors.`,
      tf: `[placeholder] Your feet fold and harden into small cloven trotters, and your legs thicken above them.` });

FS.part("tail", "pig", { name: "curly tail", noun: "tail", species: "pig", tags: ["pig", "tailed"],
      desc: `[placeholder] A short pink corkscrew tail sits above your ass. It wiggles when you are pleased.`,
      tf: `[placeholder] Something itches above your ass, then twists out into a little pink corkscrew tail.` });

FS.genitals("pig", {
  m: ["pig cock", "cock", ["cock", "male", "pig"], `[placeholder] Your cock is a pink, corkscrewed pig's cock, [cocklen] inches long, with a heavy pair of balls the size of [ballobj] under it.`],
  f: ["pig pussy", "pussy", ["pussy", "female", "pig"], `[placeholder] Your pig pussy is pink and puffy, [vdepth] inches deep and [vloose].`],
  cards: ["Tempt"]
});

FS.species("pig", {
  label: "pig-morph",
  endow: {"cockLen":6,"vagDepth":6,"vagLoose":2},
  shape: {"girth":0.2,"ball":0.32,"flare":1,"flareName":""},
  tfPriority: ["tail","head","covering","arms","lowerBody","horns","genitals"],
  form: { name: "Pig-morph", species: "pig", height: 170, torso: "soft",
            parts: { head: "pig", covering: "pig", arms: "pig", lowerBody: "pig", tail: "pig", wings: "none" },
            desc: "Pink, heavy and always hungry." },
  relieve: {
    cock: ["[x][placeholder] You grab your pig cock and pump it, grunting through your snout.[|]You take the edge off, grunting.[/x]"],
    pussy: ["[x][placeholder] You rub your puffy pig pussy, grunting through your snout.[|]You take the edge off, grunting.[/x]"],
    climaxCock: "[x][placeholder] You come with a long squeal.[|]You finish with a grunt.[/x]",
    climaxPussy: "[x][placeholder] You come with a long squeal, soaking your hand.[|]You finish with a grunt.[/x]"
  }
});
