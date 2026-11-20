// Elias Krayne: heron, male, he/him. Port Perryn's harbourmaster, a Dickensian accountant who keeps the harbour ledgers. Harbour office, Southern Docks. Placeholder: Writer fills it in.
FS.npc("krayne", { name: "Elias Krayne", pro: "he", species: "heron", sex: "m",
  intro: `[placeholder: Elias Krayne, the heron harbourmaster, looks up from his ledger in the harbour office]`, note: "[placeholder] Harbourmaster. Counts everything, trusts nothing he hasn't counted.",
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "known", at: 15 }],
    schedule: [{ at: "perryn:southern_docks" }] });   // always there: a place you visit (the talk shows as a service), never a random card
