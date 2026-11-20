// The Crown Maritime officer who keeps the stocks on the Southern Docks (p_stocks). Placeholder: Writer fills it in.
FS.npc("crown_officer", { name: "[placeholder] Crown officer", pro: "he", species: "human", sex: "m",
  intro: `[placeholder: a Crown officer in white and brass, standing guard by the stocks with a ledger under his arm]`, note: "[placeholder] Crown Maritime Company officer. Keeps the stocks.",
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "known", at: 15 }],
    schedule: [{ at: "perryn:southern_docks", tod: ["morning", "afternoon"] }] });
