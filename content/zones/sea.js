// The three waters tiers (WATERS in src/constants.js). Each is a zone of the "sea" island: a danger level, an encounter table (foes you meet here while you wait or sail on), and its own events:
// an event with at: "sea" and cond { waters: "inner" } (or "outer" / "distant"), optionally area: "<zone>", is dealt here and during voyages of that tier.
// You sail out from a harbour of the tier (the dock zone is inner_waters, the entry); the other two are reached by the zone links, behind the boat-upgrade flags (core_upgrade_1 / _2).
const SEA_ESC = (text, stat, n) => ({ text, cond: { anyOf: [{ statGte: { [stat]: n } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: stat, n: 5 }] });
FS.zone("sea", "inner_waters", { name: "Inner Waters", kind: "sea", dock: true, danger: "rough", links: { outer_reaches: 3 },
    desc: `The water between Perryn, Tsuzumi Isle, Scalefall, and St. Angus is busy: ferries cross between the harbours with their awnings flapping, fishing skiffs bob beside their floats, and a Crown cutter in white and gold keeps a steady course down the channel with a lion-folk crew at the rail. Every boat flies a pennant, and every one has a rune-plate glowing under the stern. [if night]After dark the masthead lanterns come on across the channels, and you can pick out each boat by its light.[else]The islands aren't far; there's always a hill, a lighthouse, or a line of washing to steer by.[/if]`,
    brief: `[if night]The Inner Waters are full of masthead lanterns, with the islands dark and close beyond them.[else]The Inner Waters are busy with ferries and skiffs, and the islands are never out of sight.[/if]`,
    services: [{ text: "Sleep aboard", scene: "svc_ship", h: 8 }],
    encounters: { chance: 0.3, list: [
      { enemy: "otter", w: 2, escape: SEA_ESC("Bluff them off", "charm", 36) },
      { enemy: "goblin_m", w: 2, escape: SEA_ESC("Outrun them", "grace", 36) },
      { enemy: "fennec", w: 1, escape: SEA_ESC("Out-sail her", "wit", 36) },
      { enemy: "siren", w: 2, escape: SEA_ESC("Plug your ears and hold course", "will", 36) } ] } });
FS.zone("sea", "outer_reaches", { name: "Outer Reaches", kind: "sea", danger: "dangerous", links: { distant_tides: 4 },
    lock: { cond: { flag: "core_upgrade_1" }, why: `Your boat's mana core is too small for the Outer Reaches; a larger core would get you out past the last of the harbour lights.` },   // the boat upgrade (placeholder flag); leads toward the desert and jungle islands
    desc: `Past the last of the little islands, the swell gets longer and slower. The wind comes from two directions: hot and dry, smelling of warm stone, from the desert side, and damp and heavy with flowers from the jungle side. [if night]The stars are thick overhead, and the glow of your mana core is the only light for miles.[else]There aren't many gulls out here, and the few that come are big and white.[/if] The engine hums lower against the open water.`,
    brief: `The Outer Reaches are all long swells and open sky, with a dry desert wind on one side and the jungle's green air on the other.`,
    services: [{ text: "Sleep aboard", scene: "svc_ship", h: 8 }],
    encounters: { chance: 0.4, list: [
      { enemy: "walrus_bull", w: 2, escape: SEA_ESC("Row past his spit", "might", 36) },
      { enemy: "seal_matron", w: 1, escape: SEA_ESC("Steer wide of the rock", "wit", 30) },
      { enemy: "moray", w: 1, escape: SEA_ESC("Keep clear of the wreck-water", "grace", 36) },
      { enemy: "pig_pirate", w: 1 },
      { enemy: "stormcaller_skua", w: 2, escape: SEA_ESC("Duck under the squall-line", "grace", 40) },
      { enemy: "siren", w: 2, escape: SEA_ESC("Plug your ears and hold course", "will", 36) } ] } });
FS.zone("sea", "distant_tides", { name: "Distant Tides", kind: "sea", danger: "dangerous", 
    lock: { cond: { flag: "core_upgrade_2" }, why: `Your boat's mana core can't carry you into the Distant Tides; they need a much bigger core than the Outer Reaches do.` },
    desc: `Out here the sea doesn't look like the sea you've been crossing. The light falls in broad bands, gold in one and pale blue in the next, and sometimes a second, fainter sky hangs just above the first, with a second pale sun in it. Some patches of water are so still that you can see the clouds reflected in them, and long currents wind under the surface in spirals of green and gold. [if night]The stars come in clusters you don't recognise, and the wake glows a steady green.[else]It's quiet out here, with no gulls and no other boats, only the hum of the engine.[/if]`,
    brief: `The Distant Tides lie wide and still, with the light falling in bands and a faint second sky hanging overhead.`,
    services: [{ text: "Sleep aboard", scene: "svc_ship", h: 8 }],
    encounters: { chance: 0.5, list: [
      { enemy: "pig_pirate", w: 2 }, { enemy: "orc", w: 1 }, { enemy: "minotaur", w: 1 }, { enemy: "stormcaller_skua", w: 1 } ] } });
