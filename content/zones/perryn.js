// Perryn zones. Port Town folds the old Southern Docks, Market Street and Fishery into one (absorbs: their services / flavour / links merge, old area ids still resolve). Underdock and the landmarks stay in content/areas/perryn.js.
FS.zone("perryn", "port_town", { name: "Port Town", kind: "town", dock: true, danger: "safe", drawChance: 0.38, hub: true, absorbs: ["southern_docks", "market_street", "fishery"], links: { underdock: true, beach: true } });
FS.zone("perryn", "beach", { name: "Beach", kind: "wild", danger: "safe", desc: `[placeholder: a stretch of shingle and driftwood east of the harbour]`, links: { cave: true } });
FS.zone("perryn", "cave", { name: "Cave", kind: "dungeon", danger: "dangerous", desc: `[placeholder: a sea cave in the cliff, dark and wet, with something living in the back of it]`,
    encounters: { list: [{ enemy: "giant_bat", w: 2 }, { enemy: "saline_slime", w: 2 }] } });   // placeholder foes: dungeon-like, leads from the Beach
