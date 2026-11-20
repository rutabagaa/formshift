// A Gloryhole partner (content/events/perryn/p_gloryhole.js), met there first: he only shows up in the Underdock once flag met_retriever is set. Placeholder: Writer fills it in.
FS.npc("retriever", { name: "The retriever", pro: "he", species: "canine", sex: "m",
  intro: `[placeholder: A golden retriever in a sleeveless shirt, the one from the other side of the gloryhole wall]`, note: "[placeholder] Gloryhole partner.",
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "known", at: 15 }],
    schedule: [{ at: "perryn:underdock", tod: ["evening", "night"], cond: { flag: "met_retriever" } }] });
