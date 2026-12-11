// Body-state templates with no species: taint (corruption, lust, bimbo: they stay until cleansed) and generic part cards. Only random mutations draw on these.
FS.template("bimbo", { need: { anyOf: [{ flag: "bimbo" }, { willLt: 5 }] }, taint: true, sticky: true, pools: { Status: ["Giggle", "Airhead"], Trick: ["Blow a Kiss"] },
  becomes: { Flirt: "Blow a Kiss", Focus: "Airhead" }, note: "placeholder: nothing sets the bimbo flag yet" });
FS.template("lust", { need: { lustGte: 60 }, taint: true, sticky: true, pools: { Status: ["Throb"] } });
FS.template("corruption", { need: { corrGte: 15 }, taint: true, sticky: true, pools: { cards: ["Wicked Grope", { card: "Seduce", need: { corrGte: 30 } }, { card: "Drain", need: { corrGte: 50 } }] } });
FS.template("clawed", { need: { tag: "clawed" }, pools: { Physical: ["Swipe"] } });
FS.template("hooved", { need: { tag: "hooved" }, pools: { Physical: ["Stomp"] } });
// Milky: a bovine or sheep body (4+ parts) that lactates (the "lactating" body tag) with an enormous chest (bust over 10). Losing any of it reverts the card.
FS.template("milky", { need: { anyOf: [{ spGte: ["bull", 4] }, { spGte: ["ram", 4] }], tag: "lactating", measure: { bust: { gt: 10 } } }, pools: { Trick: ["Titty Squeeze"] } });
