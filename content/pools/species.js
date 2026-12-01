// Mutation pools for species-themed attack / utility cards. The body's own pool (c.sigPool) is rolled first (src/deck.js).
// Strike / Surge / TF cards are also DECK_RULES entries and join the same rolls. need: 1+ part of the species.
FS.pool("rat", { need: { spGte: ["rat", 1] }, form: "rat",
  cards: ["Gutter Bite", "Swarm Scurry"], becomes: { Strike: "Gutter Bite", Focus: "Swarm Scurry" } });
FS.pool("stag", { need: { spGte: ["stag", 1] }, form: "stag",
  cards: ["Rut Display", "Antler Catch"], becomes: { Flirt: "Rut Display", Strike: "Antler Catch" } });
FS.pool("corvid", { need: { spGte: ["corvid", 1] }, form: "corvid",
  cards: ["Beak Pick", "Mocking Call", "Wing Buffet"], becomes: { Strike: "Beak Pick", Focus: "Mocking Call", Guard: "Wing Buffet" } });
FS.pool("goblin", { need: { spGte: ["goblin", 1] }, form: "goblin",
  cards: ["Dirty Trick", "Nasty Flask", "Swarm Poke"], becomes: { Strike: "Dirty Trick", Focus: "Nasty Flask" } });
FS.pool("fennec", { need: { spGte: ["fennec", 1] }, form: "fennec",
  cards: ["Fox Stare", "Ear Flick", "Dust Charm"], becomes: { Focus: "Fox Stare", Guard: "Ear Flick", Flirt: "Dust Charm" } });
FS.pool("gnoll", { need: { spGte: ["gnoll", 1] }, form: "gnoll",
  cards: ["Hyena Laugh", "Pack Bite", "Carrion Grin"], becomes: { Focus: "Hyena Laugh", Strike: "Pack Bite" } });
FS.pool("otter", { need: { spGte: ["otter", 1] }, form: "otter",
  cards: ["River Twist", "Playful Tumble", "Otter Slide"], becomes: { Guard: "River Twist", Flirt: "Playful Tumble" } });
FS.pool("pig", { need: { spGte: ["pig", 1] }, form: "pig",
  cards: ["Mud Wallow", "Truffle Snuff", "Hog Slam"], becomes: { Guard: "Mud Wallow", Focus: "Truffle Snuff", Strike: "Hog Slam" } });
