// Marrow: seal, female, she/her. Forewoman of the Fishery (the seal-woman in p_nets). Placeholder: Writer fills it in.
FS.npc("marrow", { name: "Marrow", pro: "she", species: "seal", sex: "f",
  intro: `[placeholder: Marrow, the seal forewoman, looks up from the gutting tables]`, note: "[placeholder] Forewoman of the Fishery. Blunt, hard-working.",
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "known", at: 10 }],
    schedule: [{ at: "perryn:fishery" }] });   // always there: a place you visit (the talk shows as a service), never a random card
