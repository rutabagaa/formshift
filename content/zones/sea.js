// The three waters tiers (WATERS in src/constants.js). Each is a zone of the "sea" island: a danger level, an encounter table (foes you meet here while you wait or sail on), and its own events:
// an event with at: "sea" and cond { waters: "inner" } (or "outer" / "distant"), optionally area: "<zone>", is dealt here and during voyages of that tier. All text is a placeholder.
// You sail out from a harbour of the tier (the dock zone is inner_waters, the entry); the other two are reached by the zone links, behind the boat-upgrade flags (core_upgrade_1 / _2).
const SEA_ESC = (text, stat, n) => ({ text, cond: { anyOf: [{ statGte: { [stat]: n } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: stat, n: 5 }] });
FS.zone("sea", "inner_waters", { name: "Inner Waters", kind: "sea", dock: true, danger: "rough", links: { outer_reaches: 3 },
    desc: `[placeholder: the sheltered water between Perryn, Tsuzumi and Scalefall]`, brief: `[placeholder: the inner waters, still and busy with small boats]`,
    services: [{ text: "Sleep aboard", scene: "svc_ship", h: 8 }],
    encounters: { chance: 0.3, list: [
      { enemy: "otter", w: 2, escape: SEA_ESC("Bluff them off", "charm", 36) },
      { enemy: "goblin_m", w: 2, escape: SEA_ESC("Outrun them", "grace", 36) },
      { enemy: "fennec", w: 1, escape: SEA_ESC("Out-sail her", "wit", 36) } ] } });
FS.zone("sea", "outer_reaches", { name: "Outer Reaches", kind: "sea", danger: "dangerous", links: { distant_tides: 4 },
    lock: { cond: { flag: "core_upgrade_1" }, why: `[placeholder: your boat cannot take the outer reaches yet]` },   // the boat upgrade (placeholder flag); leads toward the desert and jungle islands
    desc: `[placeholder: open water toward the desert and the jungle: long swells and no land in sight]`,
    services: [{ text: "Sleep aboard", scene: "svc_ship", h: 8 }],
    encounters: { chance: 0.4, list: [
      { enemy: "walrus_bull", w: 2, escape: SEA_ESC("Row past his spit", "might", 36) },
      { enemy: "seal_matron", w: 1, escape: SEA_ESC("Steer wide of the rock", "wit", 30) },
      { enemy: "moray", w: 1, escape: SEA_ESC("Keep clear of the wreck-water", "grace", 36) },
      { enemy: "pig_pirate", w: 1 } ] } });
FS.zone("sea", "distant_tides", { name: "Distant Tides", kind: "sea", danger: "dangerous", 
    lock: { cond: { flag: "core_upgrade_2" }, why: `[placeholder: your boat cannot take the distant tides yet]` },
    desc: `[placeholder: far water, where the sea does not look like the sea]`,
    services: [{ text: "Sleep aboard", scene: "svc_ship", h: 8 }],
    encounters: { chance: 0.5, list: [
      { enemy: "pig_pirate", w: 2 }, { enemy: "orc", w: 1 }, { enemy: "minotaur", w: 1 } ] } });
