// Port Perryn as sub-areas (docs/FORMATS.md, sub-areas). Southern Docks and Underdock are the old Docks and Underbridge (same text, events and encounters).
// Market Street and Fishery are new, with placeholder text. Events keep their own area: (southern_docks / underdock).
FS.areas("perryn", {
  southern_docks: { name: "Southern Docks", dock: true, danger: "safe", drawChance: 0.38, hub: true,
    flavour: [`[placeholder] A deckhand coils a rope that was already coiled.`, { text: `[placeholder] Fog lies on the water and the foghorn answers itself.`, weather: ["fog"] }, { text: `[placeholder] A gull walks off with somebody's lunch.`, tod: ["morning", "afternoon"] }, { text: `[placeholder] The docks are quiet but for rigging ticking on the masts.`, tod: ["night"] }],   // busy: more cards turn up
    desc: `The jetties are crowded with boats of every kind, from trim white sloops with polished brass to fat little traders painted like sweets. [if night]Most of the crews are ashore, and the only sounds are rigging ticking against masts and laughter drifting down from the bridges.[else]Otter- and seal-folk haul crates up the gangways, orcs haggle over prices on the boardwalk, and a gull is [pick]helping itself to someone's lunch[|]sitting on a sleeping sailor[|]fighting another gull over a fish head[/pick].[/if] Your boat sits tied up at the end of a jetty.`,
    brief: `The docks are [if night]quiet, save for the creak of rigging[else]as busy as ever, all crates and gulls and shouting[/if]; your skiff is still tied up at the end of the jetty.`,
    links: { market_street: true, underdock: true, fishery: true } },
  market_street: { name: "Market Street", danger: "safe", drawChance: 0.38, hub: true,
    flavour: [`[placeholder] A stallholder shouts a price, then a lower one.`, { text: `[placeholder] Rain drums on the awnings and everyone crowds under them.`, weather: ["rain", "storm"] }, { text: `[placeholder] Lamps come on along the rafts, one at a time.`, tod: ["evening"] }],
    desc: `Market Street isn't really a street at all - it's a long row of rafts lashed together under patched awnings, rising and falling gently with the lagoon. Stalls sell everything from dried fish and rope to [pick]charms of questionable use[|]bottled tonics in every colour[|]shells carved into very rude shapes[/pick], and the stallholders shout over each other to be heard[if large]; the raft dips under you with every step, and more than one of them eyes you nervously[/if]. [if night]Most of the awnings are rolled down for the night, though a few lantern-lit stalls stay open for anyone with coin and odd hours.[else]Somewhere in the crush, a tonic seller is hawking something that smells of burnt sugar, and a healer's sign hangs over an awning at the far end.[/if][if firstvisit] You learn quickly to watch your feet; the gaps between rafts are just wide enough to swallow one.[/if]`,
    brief: `Market Street sways under your feet, [if night]mostly shuttered for the night[else]loud with stallholders calling out their prices[/if].`,
    links: { underdock: true } },
  underdock: { name: "Underdock", danger: "dangerous", hub: true,
    flavour: [`[placeholder] Somebody coughs in the dark, once, and stops.`, `[placeholder] Water laps at the underside of the planks.`, { text: `[placeholder] Footsteps on the bridge above, slow, then fast.`, tod: ["night"] }],
    desc: `Below the bridges, the colour drains out of Perryn. The walkways are narrow and slick, barely above the waterline, and [if night]the only light comes from doorways[else]the light comes down in stripes between the planks[/if]. The doors down here open onto rooms nobody rents twice[if corrupt], and something in the dark seems to know you[/if]. People pass close enough to touch you, and some of them do.`,
    brief: `The Underdock is as dark and narrow as you remember, and [pick]somebody brushes past you a little too closely[|]a door creaks shut just as you glance at it[|]water drips steadily from the bridges overhead[/pick].`,
    encounters: { chance: 0.4, list: [
          { enemy: "goblin_m", w: 2, cond: { notTod: ["night"] }, escape: { text: "Slip away into the crowd", cond: { anyOf: [{ statGte: { grace: 36 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 5 }] } },
          { enemy: "goblin_f", w: 2, escape: { text: "Shove past her", cond: { anyOf: [{ statGte: { might: 36 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "might", n: 5 }] } },
          { enemy: "otter", w: 2, escape: { text: "Talk him down", cond: { anyOf: [{ statGte: { charm: 36 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "charm", n: 5 }] } },
          { enemy: "fennec", w: 2, escape: { text: "Out-think her", cond: { anyOf: [{ statGte: { wit: 36 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "wit", n: 5 }] } },
          { enemy: "size_thief", w: 1, cooldown: 36, cond: { flag: "met_size_orc" }, escape: { text: "Slip him in the crowd", cond: { anyOf: [{ statGte: { grace: 42 } }, { statGte: { wit: 42 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 5 }] } },
          { enemy: "imp", w: 2, cond: { tod: ["evening", "night"] }, escape: { text: "Refuse the offer", cond: { anyOf: [{ statGte: { will: 42 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "will", n: 5 }] } }
        ] } },
  fishery: { name: "Fishery", danger: "rough", hub: true,
    flavour: [`[placeholder] A knife goes through a fish with a wet crack.`, `[placeholder] Gulls argue over a barrel of heads.`, { text: `[placeholder] The fog makes the gutting tables look like an altar.`, weather: ["fog"] }],
    desc: `The Fishery sits on the far side of the lagoon, where the water turns cloudy and the gulls gather thickest. Long gutting tables run the length of the boardwalk, slick with scales, and crews of seal- and otter-folk work through the day's catch with short, quick knives. The smell reaches you long before any of it comes into view. [if night]At night the tables are scrubbed down and empty, and the crews drink in a loose huddle around a brazier, watching you without much warmth.[else]Nobody stops working when you pass, but they all look, and nobody seems especially pleased to have a visitor.[/if]`,
    brief: `The Fishery stinks of fish guts, as always, and the crews [if night]huddle around their brazier[else]keep gutting[/if] without giving you more than a glance.` },
  // Landmarks (Phase D): hidden until found by exploring, a rumour or an event; then you can walk to them directly from anywhere on the island. Placeholder text.
  old_cistern: { name: "Old Cistern", landmark: true, discover: { from: ["underdock"], w: 2 }, travelH: 1, danger: "safe",
    found: `[placeholder: behind a loose plank under the bridge you find a stair going down to an old rainwater cistern]`,
    desc: `[placeholder: a vaulted stone cistern below the Underdock, half full of black water. [if rain]Rain drums on the grating above.[else]Water drips somewhere in the dark.[/if]]`,
    brief: `[placeholder: the Old Cistern, [if rain]loud with rain[else]cool and echoing[/if].]`,
    flavour: [`[placeholder] Your footsteps come back to you a moment late.`, { text: `[placeholder] Rain runs down the walls in long, dark sheets.`, weather: ["rain", "storm"] }, `[placeholder] Something small plops into the water.`] },
  lamp_stair: { name: "Lamp Stair", landmark: true, discover: { from: ["fishery", "market_street"], w: 1 }, travelH: 1, danger: "safe",
    found: `[placeholder: past the last gutting table, an iron stair climbs the old harbour lamp, and nobody has painted over the arrow]`,
    desc: `[placeholder: a spiral iron stair up the dead harbour lamp, with the whole lagoon spread below. [if night]The lamp itself has been lit by someone.[/if]]`,
    brief: `[placeholder: the Lamp Stair, [if fog]lost in fog[else]high over the lagoon[/if].]`,
    flavour: [`[placeholder] The iron hums faintly in the wind.`, { text: `[placeholder] Far below, a lantern bobs along the water.`, tod: ["evening", "night"] }] },
  smugglers_steps: { name: "Smugglers' Steps", landmark: true, discover: { from: ["southern_docks", "underdock"], cond: { tod: ["evening", "night"] }, w: 1 }, travelH: 1, danger: "dangerous",
    found: `[placeholder: you notice a stair cut into the seawall, wet and green, where the lamplight doesn't reach]`,
    desc: `[placeholder: slick steps down the seawall to a landing where boats come in without lamps.]`, brief: `[placeholder: the Smugglers' Steps, wet and quiet.]`,
    encounters: { chance: 0.3, list: [{ enemy: "goblin_m", w: 2 }, { enemy: "otter", w: 2 }, { enemy: "size_thief", w: 1, cooldown: 36, cond: { flag: "met_size_orc" } }] } }
});
