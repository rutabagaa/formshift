// The Crown Maritime officer who keeps the stocks on the Southern Docks (p_stocks). Placeholder: Writer fills it in.
FS.npc("crown_officer", { size: "average", nums: { cockLen: 6, girth: 1.5, ass: 1.4, mouth: 2.0 }, desc: "(placeholder) A lion in a white Crown coat, keeping the stocks.", faction: "crown", level: 4, height: 195, build: "broad",
    look: `(placeholder) You look [npchim] over.[if stank] [Npche] keeps a step back from you.[/if]`,
    smell: `(placeholder) [Npche] smells of the harbour.[if stank] Mostly, though, you smell yourself.[/if][if inheat] Your body notices [npchis] scent far too much.[/if]`,
    name: "Crown officer", pro: "he", species: "human", sex: "m",
  intro: `A Crown officer in a white coat and polished brass buttons stands beside the stocks, a lion with a ledger tucked under one arm and a stub of chalk for the sentence board, watching the docks with the patience of somebody who is paid by the hour.`, note: "Crown Maritime Company officer. Keeps the stocks.",
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "known", at: 15 }],
    schedule: [{ at: "perryn:southern_docks", tod: ["morning", "afternoon"] }] });
