// The Lantern Guild's fixer: a female goblin, she/her, in the Underdock (the Underbridge). The name is a PLACEHOLDER. Flagged as a future crew recruit (crew: "future").
FS.npc("lantern_fixer", { size: "tiny", nums: { girth: 0, vag: 1.1, ass: 0.8, mouth: 1.1 }, desc: "(placeholder) A goblin who fixes lamps, and other things.", level: 2, height: 105, build: "small and scrappy",
    look: `(placeholder) You look [npchim] over.[if stank] [Npche] keeps a step back from you.[/if]`,
    smell: `(placeholder) [Npche] smells of the harbour.[if stank] Mostly, though, you smell yourself.[/if][if inheat] Your body notices [npchis] scent far too much.[/if]`,
    name: "Pell", unknownName: "Goblin fixer", stubbornName: true, pro: "she", attracted: { hasCock: true },   // only wants players with a cock
    species: "goblin", sex: "f", crew: "future",
  intro: `A goblin woman is leaning in a doorway under the bridge with her arms folded, beside a lantern on a hook whose glass has been painted over until only a thin slot of light gets out. She looks you up and down, slow, the way a fence prices a pocket watch[if wants], and takes a good while longer over the front of your trousers[/if], and doesn't say a word until she's done.`, note: "Lantern Guild fixer. Name is a placeholder. A future crew recruit.",
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "contact", at: 15 }],
    schedule: [{ at: "perryn:underdock", tod: ["evening", "night"] }] });
