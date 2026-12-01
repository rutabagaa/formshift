// The cow pool: cards a cow body can mutate your cards into (each card has its own need on top of the pool's). Hoof Stamp, Titty Squeeze and Herd Call are
// DECK_RULES entries (src/constants.js) and join the same rolls; `becomes` names hand-written transitions that win when that card is hit.
FS.pool("cow", { need: { spGte: ["bull", 1] }, form: "bull",
  cards: [{ card: "Moo", need: { part: ["head", "bull"] } }, { card: "Udder Sway", need: { tag: "bigbust" } }, "Horn Sweep"],
  becomes: { Focus: "Moo", Guard: "Udder Sway", Strike: "Hoof Stamp" } });
