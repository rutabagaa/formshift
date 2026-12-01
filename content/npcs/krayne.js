// Elias Krayne: heron, male, he/him. Port Perryn's harbourmaster, a Dickensian accountant who keeps the harbour ledgers. Harbour office, Southern Docks. Placeholder: Writer fills it in.
FS.npc("krayne", { size: "average", nums: { cockLen: 5, girth: 1.2, ass: 1.3, mouth: 1.8 }, desc: "(placeholder) The harbour-master. Ledgers, stamps, spectacles.", faction: "crown", level: 3, height: 200, build: "tall and spindly",
    look: `(placeholder) You look [npchim] over.[if stank] [Npche] keeps a step back from you.[/if]`,
    smell: `(placeholder) [Npche] smells of the harbour.[if stank] Mostly, though, you smell yourself.[/if][if inheat] Your body notices [npchis] scent far too much.[/if]`,
    unlock: "meet_krayne", name: "Elias Krayne", unknownName: "Harbour-master", pro: "he", species: "heron", sex: "m",
  intro: `The harbour office is a cramped little shack, packed floor to ceiling with ledgers, maps, and loose papers weighed down with stones against the wind. Behind the desk sits Elias Krayne, a thin grey heron in a waistcoat, quill scratching away.`, note: "Harbourmaster. Counts everything, trusts nothing he hasn't counted.",
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "known", at: 15 }],
    schedule: [{ at: "perryn:southern_docks", tod: ["morning", "afternoon"] }, { at: "perryn:market_street", tod: ["evening"] }] });   // at the harbour by day, on Market Street in the evening, and off the sidebar at night
