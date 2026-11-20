// The Crown stocks (homage to Dormaus Valley's Otterton rat stocks). A Crown officer keeps one of three named convicts (convict_goblin Trixie, convict_fennec Alyssa, convict_gnoll Mudge; a different one each
// day, see stocksPrisoner) in two-hole stocks with a sentence board (STOCKS_HOURS). Touch the sigil: a full body swap (scenario stocks_<npc>), you serve the sentence in her
// body with her bounty (STOCKS_BOUNTY) and she walks off in yours. Report her: Crown rep. Gone once all three have taken a body. Tags: [stocksname], [stockshe] [stockshim] [stockshis] (capitalised [Stockshe]), [if stocks:<npc>].
FS.event("p_stocks", { r: "fixed", at: "perryn", area: "southern_docks", hours: { from: 8, to: 20 }, warn: "tf", npc: "crown_officer",
    cond: { stocksOpen: true },
    blurb: "[placeholder: someone is locked in the Crown stocks.]", title: "The Crown Stocks", h: 1,
    text: `[placeholder: a Crown officer stands by the stocks. [stocksname] is locked in them; the board says twelve hours. [Stockshe] begs you to touch the sigil on the boards]`,
    choices: [
      { text: "[placeholder: touch the sigil]", fx: [{ k: "stocksSwap" }], next: "stocks_begin" },
      { text: "[placeholder: report [stockshim] to the officer]", fx: [{ k: "rep", f: "crown", n: 2 }, { k: "stocksReport" }], next: "stocks_reported" },
      { text: "Leave" } ] });
FS.scene("stocks_begin", { text: `[placeholder: the world turns over; you are in the stocks, in [stockshis] body, and [stockshe] walks off in yours. The board still reads [sentenceleft] hours]` });
FS.scene("stocks_reported", { text: `[placeholder: the officer thanks you and adds a day to [stockshis] board]` });
FS.scene("stocks_release", { text: `[placeholder: the officer unlocks the boards; your time is served, and [stockshis] bounty with it]`, fx: [{ k: "clearBounty", f: "crown" }] });
FS.scene("stocks_escape", { text: `[placeholder: the pegs give and you run; the Crown will want you twice as badly now]` });
