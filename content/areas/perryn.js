// Port Perryn as sub-areas (docs/FORMATS.md, sub-areas). Southern Docks and Underdock are the old Docks and Underbridge (same text, events and encounters).
// Market Street and Fishery are new, with placeholder text. Events keep their own area: (southern_docks / underdock).
FS.areas("perryn", {
  southern_docks: { name: "Southern Docks", dock: true, danger: "safe", drawChance: 0.38,   // busy: more cards turn up
    desc: `The jetties are crowded with boats of every kind, from trim white sloops with polished brass to fat little traders painted like sweets. [if night]Most of the crews are ashore, and the only sounds are rigging ticking against masts and laughter drifting down from the bridges.[else]Otter- and seal-folk haul crates up the gangways, orcs haggle over prices on the boardwalk, and a gull is [pick]helping itself to someone's lunch[|]sitting on a sleeping sailor[|]fighting another gull over a fish head[/pick].[/if] Your boat sits tied up at the end of a jetty.`,
    brief: `The docks are [if night]quiet, save for the creak of rigging[else]as busy as ever, all crates and gulls and shouting[/if]; your skiff is still tied up at the end of the jetty.`,
    links: { market_street: true, underdock: true, fishery: true } },
  market_street: { name: "Market Street", danger: "safe", drawChance: 0.38,
    desc: `Market Street isn't really a street at all - it's a long row of rafts lashed together under patched awnings, rising and falling gently with the lagoon. Stalls sell everything from dried fish and rope to [pick]charms of questionable use[|]bottled tonics in every colour[|]shells carved into very rude shapes[/pick], and the stallholders shout over each other to be heard[if large]; the raft dips under you with every step, and more than one of them eyes you nervously[/if]. [if night]Most of the awnings are rolled down for the night, though a few lantern-lit stalls stay open for anyone with coin and odd hours.[else]Somewhere in the crush, a tonic seller is hawking something that smells of burnt sugar, and a healer's sign hangs over an awning at the far end.[/if][if firstvisit] You learn quickly to watch your feet; the gaps between rafts are just wide enough to swallow one.[/if]`,
    brief: `Market Street sways under your feet, [if night]mostly shuttered for the night[else]loud with stallholders calling out their prices[/if].`,
    links: { underdock: true } },
  underdock: { name: "Underdock", danger: "dangerous",
    desc: `Below the bridges, the colour drains out of Perryn. The walkways are narrow and slick, barely above the waterline, and [if night]the only light comes from doorways[else]the light comes down in stripes between the planks[/if]. The doors down here open onto rooms nobody rents twice[if corrupt], and something in the dark seems to know you[/if]. People pass close enough to touch you, and some of them do.`,
    brief: `The Underdock is as dark and narrow as you remember, and [pick]somebody brushes past you a little too closely[|]a door creaks shut just as you glance at it[|]water drips steadily from the bridges overhead[/pick].`,
    encounters: { chance: 0.4, list: [
          { enemy: "goblin_m", w: 2, cond: { notTod: ["night"] }, escape: { text: "Slip away into the crowd", cond: { anyOf: [{ statGte: { grace: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 1 }] } },
          { enemy: "goblin_f", w: 2, escape: { text: "Shove past her", cond: { anyOf: [{ statGte: { might: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "might", n: 1 }] } },
          { enemy: "otter", w: 2, escape: { text: "Talk him down", cond: { anyOf: [{ statGte: { charm: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "charm", n: 1 }] } },
          { enemy: "fennec", w: 2, escape: { text: "Out-think her", cond: { anyOf: [{ statGte: { wit: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "wit", n: 1 }] } },
          { enemy: "imp", w: 2, cond: { tod: ["evening", "night"] }, escape: { text: "Refuse the offer", cond: { anyOf: [{ statGte: { will: 7 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "will", n: 1 }] } }
        ] } },
  fishery: { name: "Fishery", danger: "rough",
    desc: `The Fishery sits on the far side of the lagoon, where the water turns cloudy and the gulls gather thickest. Long gutting tables run the length of the boardwalk, slick with scales, and crews of seal- and otter-folk work through the day's catch with short, quick knives. The smell reaches you long before any of it comes into view. [if night]At night the tables are scrubbed down and empty, and the crews drink in a loose huddle around a brazier, watching you without much warmth.[else]Nobody stops working when you pass, but they all look, and nobody seems especially pleased to have a visitor.[/if]`,
    brief: `The Fishery stinks of fish guts, as always, and the crews [if night]huddle around their brazier[else]keep gutting[/if] without giving you more than a glance.` }
});
