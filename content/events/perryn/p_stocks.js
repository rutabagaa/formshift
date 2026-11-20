// The Crown stocks (homage to Dormaus Valley's Otterton rat stocks). A Crown officer keeps one of two named convicts (convict_goblin, convict_fennec; a different one each
// day, see stocksPrisoner) in two-hole stocks with a sentence board (STOCKS_HOURS). Touch the sigil: a full body swap (scenario stocks_<npc>), you serve the sentence in her
// body with her bounty (STOCKS_BOUNTY) and she walks off in yours. Report her: Crown rep. Gone once both convicts have taken a body.
FS.event("p_stocks", { r: "fixed", at: "perryn", area: "southern_docks", hours: { from: 8, to: 20 }, warn: "tf", npc: "crown_officer",
    cond: { anyOf: [{ notFlag: "stocks_swapped_convict_goblin" }, { notFlag: "stocks_swapped_convict_fennec" }] },
    blurb: "[placeholder: someone is locked in the Crown stocks.]", title: "The Crown Stocks", h: 1,
    text: `[placeholder: a Crown officer stands by the stocks. [stocksname] is locked in them; the board says twelve hours. She begs you to touch the sigil on the boards]`,
    choices: [
      { text: "[placeholder: touch the sigil]", fx: [{ k: "stocksSwap" }], next: "stocks_begin" },
      { text: "[placeholder: report her to the officer]", cond: { stocksPrisoner: "convict_goblin" }, ifUnmet: "hide", fx: [{ k: "rep", f: "crown", n: 2 }, { k: "flag", f: "stocks_reported_convict_goblin" }], next: "stocks_reported" },
      { text: "[placeholder: report her to the officer]", cond: { stocksPrisoner: "convict_fennec" }, ifUnmet: "hide", fx: [{ k: "rep", f: "crown", n: 2 }, { k: "flag", f: "stocks_reported_convict_fennec" }], next: "stocks_reported" },
      { text: "Leave" } ] });
FS.scene("stocks_begin", { text: `[placeholder: the world turns over; you are in the stocks, in her body, and she walks off in yours. The board still reads [sentenceleft] hours]` });
FS.scene("stocks_reported", { text: `[placeholder: the officer thanks you and adds a day to her board]` });
FS.scene("stocks_release", { text: `[placeholder: the officer unlocks the boards; your time is served, and her bounty with it]`, fx: [{ k: "clearBounty", f: "crown" }] });
FS.scene("stocks_escape", { text: `[placeholder: the pegs give and you run; the Crown will want you twice as badly now]` });
