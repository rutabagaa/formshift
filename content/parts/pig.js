// The pig species, which for now is one pig: the pig pirate (PIG_PIRATE_NAME), whose cock the Underbridge gloryhole hex gives you (parts/pig_pirate.js).
// Every part here is HIS: the hex spreading (the Hair Trigger curse's `spread`, content/curses/hair_trigger.js) turns you into him piece by piece.
// He is a real enemy too (content/enemies/pig_pirate.js), with this body and a stored deck. Placeholder text throughout.
// Template and notes: content/README.md

FS.part("head", "pigpirate", { name: "pig pirate's snout", noun: "snout", species: "pig", tags: ["pig"],
      desc: `[placeholder] Your face is the pig pirate's: a broad boar's snout with a brass ring through the septum, two stubby yellow tusks, one ear torn ragged at the tip, and small, shrewd eyes.`,
      tf: `[placeholder] Your nose flattens and pushes out into a wet snout, two stubby tusks crack up through your lip, and something tugs at one ear until it tears. A brass ring is through your snout. You never put it there.` });

FS.part("covering", "pigpirate", { name: "pig pirate's hide", noun: "skin", color: "pink", species: "pig", tags: ["pig"],
      desc: `[placeholder] Your skin is thick, sunburnt pink and bristled, with faded anchor and mermaid tattoos down the forearms and an old cutlass scar across the belly. It always smells of rum and sweat.`,
      tf: `[placeholder] Your skin thickens and goes a sunburnt, bristly pink. Faded tattoos rise up out of it, anchors and a mermaid, and an old scar you never earned.` });

FS.part("arms", "pigpirate", { name: "pig pirate's hands", noun: "hands", species: "pig", tags: ["pig"],
      desc: `[placeholder] Your arms are thick and hairy, rope-burnt at the wrists, and end in stubby, hoof-nailed fingers with a gold ring on each pinky.`,
      tf: `[placeholder] Your arms thicken and coarse hair comes up along them. Your fingers shorten, the nails go hard and dark, and a gold ring is suddenly tight on each pinky.` });

FS.part("lowerBody", "pigpirate", { name: "pig pirate's legs", noun: "legs", species: "pig", tags: ["pig", "biped", "hooved"],
      desc: `[placeholder] You stand bow-legged on short, stout legs that end in cloven trotters, the walk of someone who has spent more years on a deck than on land.`,
      tf: `[placeholder] Your feet fold and harden into cloven trotters, and your legs bow out under you into a sailor's rolling stance.` });

FS.part("tail", "pigpirate", { name: "pig pirate's tail", noun: "tail", species: "pig", tags: ["pig", "tailed"],
      desc: `[placeholder] A short, pink corkscrew tail sits above your ass. It wags when you smell rum.`,
      tf: `[placeholder] Something itches above your ass, then twists out into a short pink corkscrew tail.` });

FS.genitals("pig", {
  m: ["pig cock", "cock", ["cock", "male", "pig"], `Your pig cock is corkscrewed and [cockcolor], [cockadj] and [girthadj][if balls], with [ballcount] [ballsadj] balls the size of [ballobj] swinging under it[/if].`],
  f: ["pig pussy", "pussy", ["pussy", "female", "pig"], `[placeholder] Your pig pussy is pink and puffy, [vdepth] and [vloose].`],
  cards: ["Tempt"]
});

FS.species("pig", {
  label: "pig-morph",
  endow: {"cockLen":4,"vagDepth":6,"vagLoose":2},
  shape: {"girth":0.5,"ball":0.3,"flare":1,"flareName":""},
  tfPriority: ["tail","head","covering","arms","lowerBody","horns","genitals"],
  form: { name: "Pig Pirate", species: "pig", height: 168, build: "stocky",
            parts: { head: "pigpirate", covering: "pigpirate", arms: "pigpirate", lowerBody: "pigpirate", tail: "pigpirate", wings: "none" },
            desc: "Pink, heavy, rum-soaked and loud." },
  relieve: {
    cock: [
      "[x]You flop down and take your [cock] in your [hand:adj] [hand], [cockadj] and [girthadj], and work it with greedy, snuffling enthusiasm, grunting through your [face:word].[if cock:pig] It is a stubby, twisting thing, and it slicks up fast.[/if][if balls] Your [balls] jiggle in time.[/if][|]You take the edge off, grunting happily.[/x]",
      "[x]You pump yourself in quick, sloppy strokes with no shame whatsoever, wriggling in the dirt like a pig in a wallow.[if balls] Your [ballsadj] balls, the size of [ballobj], bounce with every stroke.[/if][|]You take the edge off, grunting.[/x]"
    ],
    pussy: [
      "[x]You rub your puffy [pussy], [vloose] and [vdepth], with eager, snuffling grunts until you are slick and your thighs rub together.[|]You take the edge off, grunting happily.[/x]",
      "[x]You roll onto your back with a wet snort and work your [hand] over yourself, squirming happily in the muck as you grow slicker and louder.[|]You take the edge off, grunting.[/x]"
    ],
    climaxCock: "[x]You cum with a [sound], long and loud, and wriggle through every last pulse.[|]You finish with a satisfied grunt.[/x]",
    climaxPussy: "[x]You cum with a [sound], soaking your [hand], and wriggle through every last pulse.[|]You finish with a satisfied grunt.[/x]"
  }
});
