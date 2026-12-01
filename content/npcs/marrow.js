// Marrow: seal, female, she/her. Forewoman of the Fishery (the seal-woman in p_nets). Placeholder: Writer fills it in.
FS.npc("marrow", { size: "large", nums: { girth: 0, vag: 3.0, ass: 1.8, mouth: 2.6 }, desc: "(placeholder) Forewoman of the fishery. Loud, broad and wet.", faction: "freeholders", level: 3, height: 185, build: "heavyset",
    look: `(placeholder) You look [npchim] over.[if stank] [Npche] keeps a step back from you.[/if]`,
    smell: `(placeholder) [Npche] smells of the harbour.[if stank] Mostly, though, you smell yourself.[/if][if inheat] Your body notices [npchis] scent far too much.[/if]`,
    unlock: "meet_marrow", name: "Marrow", unknownName: "Seal forewoman", pro: "she", species: "seal", sex: "f",
  intro: `Marrow, the Fishery's forewoman, is a broad seal-woman with thick forearms and a knife on her belt, and she runs the gutting tables like a ship's deck.`, note: "Forewoman of the Fishery. Blunt, hard-working.",
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "known", at: 10 }],
    schedule: [{ at: "perryn:fishery" }] });   // always there: a place you visit (the talk shows as a service), never a random card
