// Port Perryn as sub-areas (docs/FORMATS.md, sub-areas). Southern Docks and Underdock are the old Docks and Underbridge (same text, events and encounters).
// Market Street and Fishery are new, with placeholder text. Events keep their own area: (southern_docks / underdock).
FS.areas("perryn", {
  southern_docks: { name: "Southern Docks", dock: true, danger: "safe", drawChance: 0.38,   // busy: more cards turn up
    desc: `The jetties are crowded with boats of every kind, from trim white sloops with polished brass to fat little traders painted like sweets. [if night]Most of the crews are ashore, and the only sounds are rigging ticking against masts and laughter drifting down from the bridges.[else]Otters and seals haul crates up the gangways, orcs haggle over prices on the boardwalk, and a gull is [pick]helping itself to someone's lunch[|]sitting on a sleeping sailor[|]fighting another gull over a fish head[/pick].[/if] Your boat sits tied up at the end of a jetty.`,
    brief: `[placeholder: brief line for the Southern Docks on a revisit]`,
    links: { market_street: true, underdock: true, fishery: true } },
  market_street: { name: "Market Street", danger: "safe", drawChance: 0.38,
    desc: `[placeholder: Market Street. Stalls on lashed rafts, awnings, the tonic seller and the healer's sign][if firstvisit] [placeholder: a first-visit line][/if]`,
    brief: `[placeholder: brief line for Market Street on a revisit]`,
    links: { underdock: true } },
  underdock: { name: "Underdock", danger: "dangerous",
    desc: `Below the bridges, the colour drains out of Perryn. The walkways are narrow and slick, barely above the waterline, and [if night]the only light comes from doorways[else]the light comes down in stripes between the planks[/if]. The doors down here open onto rooms nobody rents twice[if corrupt], and something in the dark seems to know you[/if]. People pass close enough to touch you, and some of them do.`,
    brief: `[placeholder: brief line for the Underdock on a revisit]`,
    encounters: { chance: 0.4, list: [
          { enemy: "goblin_m", w: 2, cond: { notTod: ["night"] }, escape: { text: "Slip away into the crowd (Grace 6+)", cond: { anyOf: [{ statGte: { grace: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 1 }] } },
          { enemy: "goblin_f", w: 2, escape: { text: "Shove past her (Might 6+)", cond: { anyOf: [{ statGte: { might: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "might", n: 1 }] } },
          { enemy: "otter", w: 2, escape: { text: "Talk him down (Charm 6+)", cond: { anyOf: [{ statGte: { charm: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "charm", n: 1 }] } },
          { enemy: "fennec", w: 2, escape: { text: "Out-think her (Wit 6+)", cond: { anyOf: [{ statGte: { wit: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "wit", n: 1 }] } },
          { enemy: "imp", w: 2, cond: { tod: ["evening", "night"] }, escape: { text: "Refuse the offer (Will 7+)", cond: { anyOf: [{ statGte: { will: 7 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "will", n: 1 }] } }
        ] } },
  fishery: { name: "Fishery", danger: "rough",
    desc: `[placeholder: the Fishery. Gutting tables, gulls, the smell, hard looks from the crews]`,
    brief: `[placeholder: brief line for the Fishery on a revisit]` }
});
