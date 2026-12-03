// Alyssa: the fennec pirate, a named, returning convict who does time in the Crown stocks (p_stocks). A deliberately femme body: a hard one to be stuck in.
// Her/his body (field body) is the one you get if you touch the sigil; the moves and deck are the fennec enemy's. Then Alyssa walks off in your body
// (thief scenario "stocks_convict_fennec", flags stocks_swapped_convict_fennec, convict_fennec_has_your_body). No schedule: met in the stocks.
FS.npc("convict_fennec", { body: { variant: "alyssa" }, name: "Alyssa", unknownName: "Fennec convict", pro: "she", enemy: "fennec", mutPool: ["Paw Tease", "Toe Curl", "Worship Me", "Flick of the Tail", "Whisper", "Hypnotise", "Pocket Watch"],
  deck: ["Hypnotise", "Whisper", "Pocket Watch", "Sand Toss", "Paw Tease", "Toe Curl", "Worship Me!", "Flick of the Tail", "Focus", "Guard"],
  intro: `A tiny, sand-furred fennec with enormous ears, an even more enormous chest, and big, wet eyes that are very good at getting her what she wants.`, note: "Convict in the Crown stocks. Named, returning.",
    affection: { start: 0 }, stages: [{ id: "stranger" }] });
