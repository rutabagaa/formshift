// A Gloryhole partner (content/events/perryn/p_gloryhole.js), met there first: he only shows up in the Underdock once flag met_clydesdale is set. Placeholder: Writer fills it in.
FS.npc("clydesdale", { name: "The Clydesdale", unknownName: "Big Clydesdale", stubbornName: true, pro: "he", species: "equine", sex: "m",
  intro: `A Clydesdale is stooping under the low beams of the bridge, huge and heavy and in no hurry, with his great feathered hooves planted in the wet. He catches your eye and winks.`, note: "Gloryhole partner.",
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "known", at: 15 }],
    schedule: [{ at: "perryn:underdock", tod: ["afternoon", "evening"], cond: { flag: "met_clydesdale" } }] });
