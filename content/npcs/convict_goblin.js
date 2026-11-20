// Trixie: the goblin pirate, a named, returning convict who does time in the Crown stocks (p_stocks). A deliberately femme body: a hard one to be stuck in.
// Her/his body (field body) is the one you get if you touch the sigil; the moves and deck are the goblin_f enemy's. Then Trixie walks off in your body
// (thief scenario "stocks_convict_goblin", flags stocks_swapped_convict_goblin, convict_goblin_has_your_body). No schedule: met in the stocks.
FS.npc("convict_goblin", { name: "Trixie", pro: "she", species: "goblin", sex: "f", enemy: "goblin_f",
  body: { form: "goblin", sex: "f", pro: "she", height: 140, torso: "soft", numbers: { breasts: 13, ass: 10 } },
  intro: `Trixie is a goblin woman, all soft green curves and gold earrings, with a grin full of far too many teeth and a mouth to match.`, note: "[placeholder] Convict in the Crown stocks. Named, returning.",
    affection: { start: 0 }, stages: [{ id: "stranger" }] });
