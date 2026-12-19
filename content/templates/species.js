// Species templates: which cards a species gives a deck (docs/COMBAT.md §12). Edit freely: add a card name to a pool, or a pool to a template.
//   FS.template(id, { body, pools: { poolName: ["Card", "@sharedPool", { card: "X", w: 2, need: { part: ["head", "bull"] } }] }, weights: { poolName: n }, becomes: { Flirt: "Card" } })
// pools: the species' pool names are free (core tags or any label). weights: share of the species' few cards. A "@name" entry is a shared list from shared.js.
// A foe of the species gets 3 of these (the rest is its kit: the enemy's moves); a TF toward the species swaps up to 4 into the player's deck.
FS.template("rat", { body: "rat", pools: { Physical: ["Gnaw"], Trick: ["Scurry", "@sneaky"] }, weights: { Physical: 1, Trick: 2 }, becomes: { Guard: "Scurry" } });
FS.template("demon", { body: "demon", pools: { demon: ["Infernal Invitation", "Drain Will", "Brimstone Kiss"], flirt: ["@flirt"], lustcast: ["@lustcast"], sneaky: ["@sneaky"] }, weights: { demon: 3, flirt: 1, lustcast: 1, sneaky: 1 }, becomes: { Flirt: "Infernal Invitation", Focus: "Drain Will" } });
FS.template("stag", { body: "stag", pools: {}, weights: {} });   // empty on purpose, for you to fill
FS.template("corvid", { body: "corvid", pools: { Physical: ["Peck"], Strategy: ["CAW!"], Trick: ["Trinket Snatch"], avian: ["@avian"] }, weights: { Physical: 1, Strategy: 1, Trick: 1, avian: 1 } });
FS.template("goblin", { body: "goblin", pools: { Trick: ["Needle Jibe", "@sneaky"], Physical: ["Quick Strike"] }, weights: { Trick: 2, Physical: 1 } });   // potions belong to the alchemist kit (goblin_f moves)
FS.template("fennec", { body: "fennec", pools: { Trick: ["Sand Toss", "Flick of the Tail"] }, weights: { Trick: 1 } });   // hypnosis is an archetype kit (fennec moves)
FS.template("gnoll", { body: "gnoll", pools: { Physical: ["Pack Bite"], Trick: ["Cackle"] }, weights: { Physical: 1, Trick: 1 } });
FS.template("otter", { body: "otter", pools: { Trick: ["Playful Tumble"], Physical: ["Tail Slap"] }, weights: { Trick: 1, Physical: 1 } });
FS.template("pig", { body: "pig", pools: { Physical: ["Wallow"], heavy: ["@heavy"] }, weights: { Physical: 1, heavy: 2 } });
FS.template("bull", { body: "bull", pools: { Physical: ["Gore", "Stomp"], Status: [{ card: "Moo", need: { part: ["head", "bull"] } }] }, weights: { Physical: 2, Status: 1 } });
FS.template("seal", { body: "seal", pools: { pinniped: ["@pinniped"], heavy: ["@heavy"] }, weights: { pinniped: 2, heavy: 1 } });
FS.template("eel", { body: "eel", pools: { Physical: ["Coil", "Spark Lash"], Trick: ["Static Kiss", "Slip Through"] }, weights: { Physical: 1, Trick: 1 } });
FS.template("walrus", { body: "walrus", pools: { Physical: ["Tusk Jab"], pinniped: ["@pinniped"], heavy: ["@heavy"] }, weights: { Physical: 1, pinniped: 1, heavy: 1 } });
FS.template("human", { body: "human", pools: { Physical: ["@quick"], Trick: ["Analyze"] }, weights: { Physical: 2, Trick: 1 } });
FS.template("crab", { body: "crab", pools: { Physical: ["Crab Pinch", "Crab Shell Up"] }, weights: { Physical: 1 } });
FS.template("tanuki", { body: "tanuki", pools: { Trick: ["Belly Drum"] }, weights: { Trick: 1 } });
