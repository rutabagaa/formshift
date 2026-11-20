// The Lantern Guild's fixer: a female goblin, she/her, in the Underdock (the Underbridge). The name is a PLACEHOLDER. Flagged as a future crew recruit (crew: "future").
FS.npc("lantern_fixer", { name: "Pell", pro: "she", attracted: { hasCock: true },   // only wants players with a cock
    species: "goblin", sex: "f", crew: "future",
  intro: `[placeholder: a goblin woman, Pell (placeholder name), the Lantern Guild's fixer, sizes you up from a doorway]`, note: "[placeholder] Lantern Guild fixer. Name is a placeholder. A future crew recruit.",
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "contact", at: 15 }],
    schedule: [{ at: "perryn:underdock", tod: ["evening", "night"] }] });
