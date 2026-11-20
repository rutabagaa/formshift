// A human Perryn local. The name is a PLACEHOLDER (Writer picks the real one). Human, male, he/him. Market Street by day.
FS.npc("perryn_local", { unlock: "meet_ned", name: "Ned Pike", unknownName: "Skewer seller", pro: "he", species: "human", sex: "m",
  intro: `A lanky human with a sunburnt nose is grilling fish skewers over a half-barrel of coals at the corner of Market Street, and losing a running war with the gulls.`, note: "A Perryn local. Name is a placeholder.",
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "friendly", at: 15 }],
    schedule: [{ at: "perryn:market_street", tod: ["morning", "afternoon"] }] });
