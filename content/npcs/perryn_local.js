// A human Perryn local. The name is a PLACEHOLDER (Writer picks the real one). Human, male, he/him. Market Street by day.
FS.npc("perryn_local", { size: "average", nums: { cockLen: 6, girth: 1.5, ass: 1.4, mouth: 2.0 }, desc: "(placeholder) Sells skewers on Market Street.", faction: "freeholders", level: 1, height: 175, build: "stocky",
    look: `(placeholder) You look [npchim] over.[if stank] [Npche] keeps a step back from you.[/if]`,
    smell: `(placeholder) [Npche] smells of the harbour.[if stank] Mostly, though, you smell yourself.[/if][if inheat] Your body notices [npchis] scent far too much.[/if]`,
    unlock: "meet_ned", name: "Ned Pike", unknownName: "Skewer seller", pro: "he", species: "human", sex: "m",
  intro: `A lanky human with a sunburnt nose is grilling fish skewers over a half-barrel of coals at the corner of Market Street, and losing a running war with the gulls.`, note: "A Perryn local. Name is a placeholder.",
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "friendly", at: 15 }],
    schedule: [{ at: "perryn:market_street", tod: ["morning", "afternoon"] }] });
