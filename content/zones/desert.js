// Desert zones. The island travels by trek (every link here is a trek: fixed hours, a small drain, later fewer choices), and so do the returns to the hidden places.
FS.zone("desert", "zahar", { name: "Zahar", kind: "town", dock: true, danger: "safe", hub: true, desc: `[placeholder: describe Zahar, the largest town in the desert]`, links: { port_keene: true },
    services: [{ text: "Browse the market", scene: "svc_stub", h: 0 }, { text: "Read the notice board", scene: "svc_board", h: 0 }] });   // the biggest town
FS.zone("desert", "port_keene", { name: "Port Keene", kind: "town", danger: "safe", desc: `[placeholder: describe Port Keene, the Crown port]`,
    air: { h: 2, cost: 60, free: { flag: "sea_plane" } } });   // the Crown's port: by trek, by sea-plane, or a paid pilot (60 coin, free with the sea_plane flag)
FS.zone("desert", "oasis", { name: "Oasis", kind: "wild", danger: "safe", landmark: true, discover: { from: ["zahar", "port_keene"], cond: { flag: "desert_clue" }, w: 0.5 }, found: `[placeholder: a green smudge between the dunes]`, desc: `[placeholder: describe the oasis]` });   // hidden: hard to find, then returnable by trek
FS.zone("desert", "pyramid", { name: "Pyramid", kind: "dungeon", danger: "dangerous", delve: { max: 3, labels: ["Entrance", "Passages", "Inner Chambers", "Sanctum"], retreat: true }, landmark: true, discover: { from: ["zahar"], cond: { flag: "desert_clue" }, w: 0.5 }, found: `[placeholder: a point of stone where there should only be sand]`, desc: `[placeholder: describe the pyramid, a dungeon]`,
    encounters: { list: [{ enemy: "imp", w: 1, cond: { tod: ["night"] } }] } });
FS.zone("desert", "djinn_bazaar", { name: "Djinn Bazaar", kind: "town", danger: "safe", landmark: true, discover: { from: ["oasis"], w: 0.5 }, found: `[placeholder: a stall of brass lamps that was not there a moment ago]`, desc: `[placeholder: describe the Djinn Bazaar]`,
    services: [{ text: "Browse the bazaar", scene: "svc_stub", h: 0 }] });
