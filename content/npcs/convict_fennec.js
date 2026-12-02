// Alyssa: the fennec pirate, a named, returning convict who does time in the Crown stocks (p_stocks). A deliberately femme body: a hard one to be stuck in.
// Her/his body (field body) is the one you get if you touch the sigil; the moves and deck are the fennec enemy's. Then Alyssa walks off in your body
// (thief scenario "stocks_convict_fennec", flags stocks_swapped_convict_fennec, convict_fennec_has_your_body). No schedule: met in the stocks.
FS.npc("convict_fennec", { size: "tiny", nums: { girth: 0, vag: 1.2, ass: 0.9, mouth: 1.2 }, name: "Alyssa", pro: "she", species: "fennec", sex: "f", enemy: "fennec",
  body: { form: "fennec", sex: "f", pro: "she", height: 94, torso: "soft", numbers: { breasts: 4, ass: 7 }, libido: 70, genitals: "fennec_vulpine_f",
    traits: ["vixen_heat", "small_paws", "gold_ring"], bodyStats: { wit: 20, charm: 15, might: -20, will: -10 } },
  mutPool: ["Paw Tease", "Toe Curl", "Worship Me", "Flick of the Tail", "Whisper", "Hypnotise", "Pocket Watch"],
  deck: ["Hypnotise", "Whisper", "Pocket Watch", "Sand Toss", "Paw Tease", "Toe Curl", "Worship Me", "Flick of the Tail", "Focus", "Guard"],
  intro: `Alyssa is a tiny, sand-furred fennec with enormous ears, an even more enormous chest, and big, wet eyes that are very good at getting her what she wants.`, note: "Convict in the Crown stocks. Named, returning.",
    affection: { start: 0 }, stages: [{ id: "stranger" }] });
