// Mudge: a gnoll, a named, returning convict who does time in the Crown stocks (p_stocks). Locked up for indecency. Very fat, hairy (pits and butt) and permanently stanky: his body carries traits stank, pithair, butthair.
// Her/his body (field body) is the one you get if you touch the sigil; the moves and deck are the gnoll enemy's. Then Mudge walks off in your body
// (thief scenario "stocks_convict_gnoll", flags stocks_swapped_convict_gnoll, convict_gnoll_has_your_body). No schedule: met in the stocks.
FS.npc("convict_gnoll", { name: "Mudge", pro: "he", species: "gnoll", sex: "m", enemy: "gnoll",
  body: { form: "gnoll", sex: "m", pro: "he", height: 190, torso: "obese", traits: ["stank", "pithair", "butthair"] },
  intro: `[placeholder: a huge, fat, spotted gnoll, and you can smell him from the jetty, locked in the stocks, head and wrists through the boards, for indecency]`, note: "[placeholder] Convict in the Crown stocks. Named, returning. Locked up for indecency.",
    affection: { start: 0 }, stages: [{ id: "stranger" }] });
