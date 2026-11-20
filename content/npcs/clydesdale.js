// A Gloryhole partner (content/events/perryn/p_gloryhole.js), met there first: he only shows up in the Underdock once flag met_clydesdale is set. Placeholder: Writer fills it in.
FS.npc("clydesdale", { name: "The Clydesdale", pro: "he", species: "equine", sex: "m",
  intro: `[placeholder: A Clydesdale stooping under the bridge, feathered hooves and all, the one from the other side of the gloryhole wall]`, note: "[placeholder] Gloryhole partner.",
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "known", at: 15 }],
    schedule: [{ at: "perryn:underdock", tod: ["afternoon", "evening"], cond: { flag: "met_clydesdale" } }] });
