// A Gloryhole partner (content/events/perryn/p_gloryhole.js), met there first: he only shows up in the Underdock once flag met_clydesdale is set. Placeholder: Writer fills it in.
FS.npc("clydesdale", { size: "huge", nums: { cockLen: 18, girth: 3.4, ass: 2.4, mouth: 3.2 }, desc: "(placeholder) A huge, slow-spoken draft horse.", level: 4, height: 240, build: "massive",
    look: `(placeholder) You look [npchim] over.[if stank] [Npche] keeps a step back from you.[/if]`,
    smell: `(placeholder) [Npche] smells of the harbour.[if stank] Mostly, though, you smell yourself.[/if][if inheat] Your body notices [npchis] scent far too much.[/if]`,
    name: "The Clydesdale", unknownName: "Big Clydesdale", stubbornName: true, pro: "he", species: "equine", sex: "m",
  intro: `A Clydesdale is stooping under the low beams of the bridge, huge and heavy and in no hurry, with his great feathered hooves planted in the wet. He catches your eye and winks.`, note: "Gloryhole partner.",
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "known", at: 15 }],
    schedule: [{ at: "perryn:underdock", tod: ["afternoon", "evening"], cond: { flag: "met_clydesdale" } }] });
