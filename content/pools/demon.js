// The demon pool: lewd Hexes for a demon body. Demon Strike / Tease / Surge are DECK_RULES entries and join the same rolls.
FS.pool("demon", { need: { spGte: ["demon", 1] }, form: "demon",
  cards: ["Seduce", "Brimstone Kiss"], becomes: { Flirt: "Seduce", Strike: "Lustful Strike" } });
