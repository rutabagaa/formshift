// Mudge: a gnoll, a named, returning convict who does time in the Crown stocks (p_stocks). Locked up for indecency. Very fat, hairy (pits and butt) and permanently stanky: his body carries traits stank, pithair, butthair.
// Her/his body (field body) is the one you get if you touch the sigil; the moves and deck are the gnoll enemy's. Then Mudge walks off in your body
// (thief scenario "stocks_convict_gnoll", flags stocks_swapped_convict_gnoll, convict_gnoll_has_your_body). No schedule: met in the stocks.
FS.npc("convict_gnoll", { size: "large", nums: { cockLen: 7, girth: 2.1, ass: 2.2, mouth: 2.8 }, name: "Mudge", pro: "he", species: "gnoll", sex: "m", enemy: "gnoll",
  body: { form: "gnoll", sex: "m", pro: "he", height: 190, torso: "obese", numbers: { ass: 10 }, libido: 75,
    traits: ["stank", "pithair", "butthair", "slob"], bodyStats: { might: 25, will: 10, wit: -20, grace: -10, charm: -15 } },
  mutPool: ["Pit Stuff", "Sit On Them", "Belly Flop", "Meathead", "Brain Rattle", "Wild Swing", "Gnoll Haymaker", "Belch"],
  deck: ["Gnoll Haymaker", "Belly Flop", "Sit On Them", "Pit Stuff", "Meathead", "Brain Rattle", "Wild Swing", "Rough Shove", "Guard", "Focus"],
  intro: `Mudge is a huge, fat, spotted gnoll with a sagging belly, hairy pits, and a wheezy giggle, and you can smell him from the jetty. The Crown locked him up for indecency, which he's very proud of.`, note: "Convict in the Crown stocks. Named, returning. Locked up for indecency.",
    affection: { start: 0 }, stages: [{ id: "stranger" }] });
