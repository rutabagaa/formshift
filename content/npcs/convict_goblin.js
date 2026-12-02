// Trixie: the goblin pirate, a named, returning convict who does time in the Crown stocks (p_stocks). A deliberately femme body: a hard one to be stuck in.
// Her/his body (field body) is the one you get if you touch the sigil; the moves and deck are the goblin_f enemy's. Then Trixie walks off in your body
// (thief scenario "stocks_convict_goblin", flags stocks_swapped_convict_goblin, convict_goblin_has_your_body). No schedule: met in the stocks.
FS.npc("convict_goblin", { body: { variant: "trixie" }, name: "Trixie", unknownName: "Goblin convict", pro: "she", enemy: "goblin_f", mutPool: ["Jiggle", "Grab and Grind", "Breeding Press", "Lust Draught", "Big Jug", "Squeal", "Bratty Pout"],   // what her body turns cards into (mutations prefer these)
  deck: ["Hip Bump", "Jiggle", "Grab and Grind", "Lust Draught", "Big Jug", "Breeding Press", "Bratty Pout", "Squeal", "Focus", "Guard"],
  intro: `A goblin woman, all soft green curves and gold earrings, with a grin full of far too many teeth and a mouth to match.`, note: "Convict in the Crown stocks. Named, returning.",
    affection: { start: 0 }, stages: [{ id: "stranger" }] });
