// A Gloryhole partner (content/events/perryn/p_gloryhole.js), met there first: he only shows up in the Underdock once flag met_retriever is set. Placeholder: Writer fills it in.
FS.npc("retriever", { name: "The retriever", unknownName: "Golden retriever", stubbornName: true, pro: "he", species: "canine", sex: "m",
  intro: `A golden retriever in a sleeveless shirt is lounging against the pilings under the bridge, tail going like mad, and when he catches you looking, he grins and winks.`, note: "Gloryhole partner.",
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "known", at: 15 }],
    schedule: [{ at: "perryn:underdock", tod: ["evening", "night"], cond: { flag: "met_retriever" } }] });
