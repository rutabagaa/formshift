// The Wreck of the Cavalier: its own sail destination near Scalefall. Needs a ship (no charter), no reinforcement.
FS.zone("cavalier_wreck", "wreck_deck", { name: "Wreck Deck", kind: "wild", dock: true, danger: "safe", desc: `[placeholder: describe the broken deck of the Cavalier, wedged on the rocks]`, links: { wreck_hold: true } });
FS.zone("cavalier_wreck", "wreck_hold", { name: "Wreck Hold", kind: "dungeon", danger: "dangerous", desc: `[placeholder: describe the flooded hold]`,
    encounters: { list: [{ enemy: "pig_pirate", w: 1 }] } });   // placeholder foes
