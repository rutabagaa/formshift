// A Gloryhole partner (content/events/perryn/p_gloryhole.js), met there first: he only shows up in the Underdock once flag met_size_orc is set. Placeholder: Writer fills it in.
FS.npc("rughar", { size: "huge", nums: { cockLen: 14, girth: 3.6, ass: 2.6, mouth: 3.4 }, desc: "(placeholder) A very big orc.", level: 5, height: 230, build: "huge",
    look: `(placeholder) You look [npchim] over.[if stank] [Npche] keeps a step back from you.[/if]`,
    smell: `(placeholder) [Npche] smells of the harbour.[if stank] Mostly, though, you smell yourself.[/if][if inheat] Your body notices [npchis] scent far too much.[/if]`,
    name: "Buff orc", stubbornName: true, trueName: SIZE_ORC_NAME, knownFlag: "rughar_named",   // "Buff orc" until he names himself (flag rughar_named)
    pro: "he", species: "orc", sex: "m",
  intro: `An orc, broad as a door, is leaning on a piling under the bridge with his arms folded and a gold ring glinting on one tusk. The front of his trousers bulges, heavy and obvious,[if flag:stolen_inches], and you've a fair idea whose inches some of that is[/if].`, note: "Gloryhole partner.",
    affection: { start: 0 }, stages: [{ id: "stranger" }, { id: "known", at: 15 }],
    schedule: [{ at: "perryn:underdock", tod: ["night"], cond: { flag: "met_size_orc" } }] });
