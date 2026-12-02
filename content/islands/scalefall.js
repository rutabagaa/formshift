FS.island("scalefall", { name: "Scalefall", short: "Scalefall", dock: "beach",
    flavour: [`[placeholder] Ash drifts down in a thin, silent snow.`, `[placeholder] The ground ticks as it cools.`, { text: `[placeholder] Something very large shifts in its sleep, a long way off.`, tod: ["night"] }],
    weather: { clear: 3, overcast: 4, rain: 0.5, fog: 2, storm: 1 },
    desc: `[placeholder: describe Scalefall, a scorched dragon homeland]`,
    lock: { cond: { flag: "scalefall_open" }, hidden: true, why: `[placeholder: you do not know the way yet. The dragon at Tsuzumi Isle might]` },   // hidden: not shown as a destination until discovered (an event with { k: "unlock" } finds it)
    arrive: `[placeholder: you arrive at Scalefall]`,
    areas: {
      cinder_cave: { name: "Cinder Cave", landmark: true, discover: { from: ["flats"], w: 1 }, travelH: 1,
        found: `[placeholder: a draught of warm air leads you to a crack in the rock, big enough to walk into]`,
        desc: `[placeholder: a warm cave floored with soft grey ash, and old scratches on the walls too high to be yours.]`, brief: `[placeholder: the Cinder Cave, warm and close.]` },
      beach: { name: "Black Beach", desc: `[placeholder: describe the black beach where your ship is pulled up]` },
      flats: { name: "Ash Flats", desc: `[placeholder: describe the ash flats]`,
        ambush: { chance: 0.45, list: [
          { enemy: "imp", w: 3, escape: { text: "Refuse the offer", cond: { anyOf: [{ statGte: { will: 42 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "will", n: 5 }] } },
          { enemy: "orc", w: 1, escape: { text: "Face him down", cond: { statGte: { will: 42 } }, h: 1, fx: [{ k: "stat", s: "will", n: 5 }] } }
        ] } },
      roost: { name: "Roost", desc: `[placeholder: describe the dragon roost]` }
    },
    services: [
      { text: "Read the notice board", scene: "svc_board", h: 0, area: "beach" },
      { text: "Sleep in the warm stone", scene: "svc_warm", h: 8 }
    ] });

FS.note("hoard_open", { at: "scalefall", text: "[placeholder] The sealed door in the roost stands open." });

FS.note("egg_found", { at: "scalefall", text: "[placeholder] You found the cracked egg on the ash flats." });

FS.relieveWhere("scalefall", "You find a warm ledge out of the wind and get your hand on yourself.");
