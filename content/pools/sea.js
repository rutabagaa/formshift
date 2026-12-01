// The seal, eel and walrus mutation pools: what those bodies turn your cards into. Strike / Surge / TF cards are DECK_RULES entries too.
FS.pool("seal", { need: { spGte: ["seal", 1] }, form: "seal",
  cards: ["Flipper Slap", "Blubber Wall", "Slick Slide", "Seal Bark"],
  becomes: { Strike: "Flipper Slap", Guard: "Blubber Wall", Focus: "Slick Slide", Flirt: "Seal Bark" } });
FS.pool("eel", { need: { spGte: ["eel", 1] }, form: "eel",
  cards: ["Coil", "Static Kiss", "Spark Lash", "Slip Through"],
  becomes: { Guard: "Coil", Flirt: "Static Kiss", Strike: "Spark Lash", Focus: "Slip Through" } });
FS.pool("walrus", { need: { spGte: ["walrus", 1] }, form: "walrus",
  cards: ["Tusk Jab", "Tusk Bellow", "Haul Out", "Beach Slam"],
  becomes: { Strike: "Tusk Jab", Focus: "Tusk Bellow", Guard: "Haul Out" } });
