// Zones of scalefall: the landmarks moved over from the island file; the rest are in this file below. FS.zone docs: docs/FORMATS.md "Islands and zones".
FS.zone("scalefall", "cinder_cave", { name: "Cinder Cave", landmark: true, discover: { from: ["flats"], w: 1 }, travelH: 1,
        found: `A draught of warm air on your face leads you to a crack in the rock, tall and narrow, and big enough to walk into.`,
        desc: `The Cinder Cave is warm and close, the floor deep in soft grey ash that puffs up around every step. The walls are scored with old scratches, long and parallel, high up the walls, and spaced wider apart than any hand. [if night]The rock gives off a faint red glow from deep in the back.[else]It's dim, and quiet, and smells of a hearth gone cold.[/if]`, brief: `The Cinder Cave is warm and close, and the ash still holds your old footprints.`,
        services: [
          { text: "Sleep in the warm stone", scene: "svc_warm", h: 8 }
        ]});


FS.zone("scalefall", "black_beach", { name: "Black Beach", kind: "wild", dock: true, danger: "safe", aliases: ["beach"], desc: `[placeholder: describe the black beach where your ship is pulled up]`, links: { ash_barrens: true },
    services: [{ text: "Read the notice board", scene: "svc_board", h: 0 }] });   // the island needs a reinforced hull (island access), and there is no charter
FS.zone("scalefall", "ash_barrens", { name: "Ash Barrens", kind: "wild", danger: "dangerous", aliases: ["flats"], desc: `[placeholder: describe the ash barrens]`, links: { jagged_peaks: true },
    encounters: { list: [
      { enemy: "imp", cond: { tod: ["night"] }, w: 3, escape: { text: "Refuse the offer", cond: { anyOf: [{ statGte: { will: 42 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "will", n: 5 }] } },
      { enemy: "orc", w: 1, escape: { text: "Face him down", cond: { statGte: { will: 42 } }, h: 1, fx: [{ k: "stat", s: "will", n: 5 }] } }
    ] } });
FS.zone("scalefall", "jagged_peaks", { name: "Jagged Peaks", kind: "wild", danger: "dangerous", aliases: ["roost"], desc: `[placeholder: describe the jagged peaks and the roost among them]`, links: { labyrinth: true },
    encounters: { list: [{ enemy: "orc", w: 1 }] } });   // placeholder foes; the old Roost (the dragon's roost) is here
FS.zone("scalefall", "labyrinth", { name: "Labyrinth", kind: "dungeon", danger: "dangerous", delve: { max: 3, labels: ["Entrance", "Passages", "Deep", "Heart"], retreat: true }, desc: `[placeholder: describe the labyrinth, a dungeon under the peaks]`,
    lock: { cond: { flag: "found_labyrinth" }, hidden: true, why: `[placeholder: you have not found a way in]` },
    encounters: { list: [{ enemy: "imp", cond: { tod: ["night"] }, w: 1 }, { enemy: "orc", w: 1 }] } });   // dungeon stub
