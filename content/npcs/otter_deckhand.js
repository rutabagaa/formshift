// Tam, the otter deckhand (id kept as otter_deckhand so saves carry over): a lewd otter who is into guys. Male, he/him. Seen in p_grunt_reaction, and the DIALOGUE PILOT (content/dialogue/otter_deckhand.js). Placeholder numbers: Writer / the user retune freely.
// Cock AREA = length x girth in inches (a 6" human cock is about 8).
FS.npc("otter_deckhand", { name: "Tam", pro: "he", attracted: { presents: "masc" },   // only warms to masc-presenting players
    species: "otter", sex: "m", crew: "now",
  intro: `[placeholder: a short intro. The otter deckhand is mending a net and looks up as you come over]`, note: "[placeholder] Tam. A lewd otter deckhand, into guys. Easygoing, takes a lot, likes a lot.",
    fit: { min: 6, max: 45 }, prefer: { min: 12, max: 30 },
    prejudice: { monstrous: "wary", demon: "wary" },
    affection: { start: 0 }, lust: { start: 10 },
    stages: [{ id: "stranger" }, { id: "drinking_buddy", at: 15 }, { id: "regular", at: 40, cond: { npcFlag: "loft" }, sticky: true }, { id: "cold", at: -20 }],
    lustStages: [{ id: "cool" }, { id: "interested", at: 30 }],
    likes: { furred: 2, otter: 3 }, dislikes: { corrupt: -2 },
    // where he is: away while the flag is set, the Southern Docks by day, Market Street in the evening, nowhere at night
    schedule: [{ away: true, cond: { anyOf: [{ flag: "otter_deckhand_shipped_out" }, { flag: "tam_away" }] } },   // tam_away: he took the loan and works his own ship
      { at: "perryn:southern_docks", tod: ["morning", "afternoon"] }, { at: "perryn:market_street", tod: ["evening"] }] });
