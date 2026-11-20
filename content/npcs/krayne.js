// Elias Krayne: heron, male, he/him. Port Perryn's harbourmaster, a Dickensian accountant who keeps the harbour ledgers. Harbour office, Southern Docks. Placeholder: Writer fills it in.
FS.npc("krayne", { unlock: "meet_krayne", name: "Elias Krayne", unknownName: "Harbour-master", pro: "he", species: "heron", sex: "m",
  intro: `The harbour office is a cramped little shack, packed floor to ceiling with ledgers, maps, and loose papers weighed down with stones against the wind. Behind the desk sits Elias Krayne, a thin grey heron in a waistcoat, quill scratching away.`, note: "Harbourmaster. Counts everything, trusts nothing he hasn't counted.",
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "known", at: 15 }],
    schedule: [{ at: "perryn:southern_docks" }] });   // always there: a place you visit (the talk shows as a service), never a random card
