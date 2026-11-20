// A Gloryhole partner (content/events/perryn/p_gloryhole.js), met there first: he only shows up in the Underdock once flag met_size_orc is set. Placeholder: Writer fills it in.
FS.npc("rughar", { name: "Buff orc", stubbornName: true, trueName: SIZE_ORC_NAME, knownFlag: "rughar_named",   // "Buff orc" until he names himself (flag rughar_named)
    pro: "he", species: "orc", sex: "m",
  intro: `An orc, broad as a door, is leaning on a piling under the bridge with his arms folded and a gold ring glinting on one tusk. The front of his trousers bulges, heavy and obvious,[if flag:stolen_inches], and you've a fair idea whose inches some of that is[/if].`, note: "Gloryhole partner.",
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "known", at: 15 }],
    schedule: [{ at: "perryn:underdock", tod: ["night"], cond: { flag: "met_size_orc" } }] });
