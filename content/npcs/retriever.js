// A Gloryhole partner (content/events/perryn/p_gloryhole.js), met there first: he only shows up in the Underdock once flag met_retriever is set. Placeholder: Writer fills it in.
FS.npc("retriever", { size: "average", nums: { cockLen: 7, girth: 1.9, ass: 1.6, mouth: 2.3 }, desc: "(placeholder) An eager golden retriever.", level: 2, height: 180, build: "athletic",
    look: `(placeholder) You look [npchim] over.[if stank] [Npche] keeps a step back from you.[/if]`,
    smell: `(placeholder) [Npche] smells of the harbour.[if stank] Mostly, though, you smell yourself.[/if][if inheat] Your body notices [npchis] scent far too much.[/if]`,
    name: "The retriever", unknownName: "Golden retriever", stubbornName: true, pro: "he", species: "canine", sex: "m",
  intro: `A golden retriever in a sleeveless shirt is lounging against the pilings under the bridge, tail going like mad, and when he catches you looking, he grins and winks.`, note: "Gloryhole partner.",
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "known", at: 15 }],
    schedule: [{ at: "perryn:underdock", tod: ["evening", "night"], cond: { flag: "met_retriever" } }] });
