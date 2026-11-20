// A Gloryhole partner (content/events/perryn/p_gloryhole.js), met there first: he only shows up in the Underdock once flag met_size_orc is set. Placeholder: Writer fills it in.
FS.npc("rughar", { name: "Buff orc", trueName: SIZE_ORC_NAME, knownFlag: "rughar_named",   // "Buff orc" until he names himself (flag rughar_named)
    pro: "he", species: "orc", sex: "m",
  intro: `[placeholder: An orc, broad as a door, with a gold ring on one tusk: the one who milked your inches through the gloryhole]`, note: "[placeholder] Gloryhole partner.",
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "known", at: 15 }],
    schedule: [{ at: "perryn:underdock", tod: ["night"], cond: { flag: "met_size_orc" } }] });
