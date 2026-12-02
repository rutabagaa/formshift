// Trixie: the goblin pirate, a named, returning convict who does time in the Crown stocks (p_stocks). A deliberately femme body: a hard one to be stuck in.
// Her/his body (field body) is the one you get if you touch the sigil; the moves and deck are the goblin_f enemy's. Then Trixie walks off in your body
// (thief scenario "stocks_convict_goblin", flags stocks_swapped_convict_goblin, convict_goblin_has_your_body). No schedule: met in the stocks.
FS.npc("convict_goblin", { size: "tiny", nums: { girth: 0, vag: 1.1, ass: 0.8, mouth: 1.1 }, name: "Trixie", pro: "she", species: "goblin", sex: "f", enemy: "goblin_f",
  body: { form: "goblin", sex: "f", pro: "she", height: 124, torso: "soft", numbers: { breasts: 5, ass: 9 }, libido: 95,
    traits: ["goblin_breeder"], bodyStats: { might: -10, grace: 15, will: -15, charm: 15, luck: 10 } },
  mutPool: ["Jiggle", "Grab and Grind", "Breeding Press", "Lust Draught", "Big Jug", "Squeal", "Bratty Pout"],   // what her body turns cards into (mutations prefer these)
  deck: ["Hip Bump", "Jiggle", "Grab and Grind", "Lust Draught", "Big Jug", "Breeding Press", "Bratty Pout", "Squeal", "Focus", "Guard"],
  intro: `Trixie is a goblin woman, all soft green curves and gold earrings, with a grin full of far too many teeth and a mouth to match.`, note: "Convict in the Crown stocks. Named, returning.",
    affection: { start: 0 }, stages: [{ id: "stranger" }] });
