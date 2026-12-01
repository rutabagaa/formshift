// The seal, eel and walrus mutation pools (Phase C): what those bodies turn your cards into. Strike / Surge for each are DECK_RULES entries (src/constants.js).
FS.pool("seal", { need: { spGte: ["seal", 1] }, form: "seal", cards: ["Flipper Slap", "Blubber Wall", "Slick Slide"], becomes: { Strike: "Flipper Slap", Guard: "Blubber Wall", Focus: "Slick Slide" } });
FS.pool("eel", { need: { spGte: ["eel", 1] }, form: "eel", cards: ["Coil", "Static Kiss"], becomes: { Guard: "Coil", Flirt: "Static Kiss" } });
FS.pool("walrus", { need: { spGte: ["walrus", 1] }, form: "walrus", cards: ["Tusk Jab", "Tusk Bellow", "Haul Out"], becomes: { Strike: "Tusk Jab", Focus: "Tusk Bellow", Guard: "Haul Out" } });
