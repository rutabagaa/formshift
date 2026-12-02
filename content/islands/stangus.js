FS.island("stangus", { name: "St. Angus", short: "St. Angus", dock: "landing",
    flavour: [`[placeholder] A cow lows, long and low, somewhere out of sight.`, `[placeholder] The wind brings hay and dung and, faintly, the sea.`, { text: `[placeholder] A bell rings across the fields for milking.`, tod: ["morning"] }],
    weather: { clear: 4, overcast: 3, rain: 3, fog: 1, storm: 0.3 },
    desc: `[placeholder: describe {{St. Angus}}, fertile idyllic farmland. The cows and bulls of {{Hollis Farm}} work the pasture; the sheep of the {{Temperance Flock}} keep the chapel]`,
    lock: { cond: { flag: "found_angus" }, hidden: true, why: `[placeholder: you have not heard of such a place]` },   // hidden: not shown as a destination until discovered (an event with { k: "unlock" } finds it)
    arrive: `[placeholder: you arrive at St. Angus]`,
    areas: {
      standing_stone: { name: "Standing Stone", landmark: true, discover: { from: ["backfields", "farmlands"], w: 1 }, travelH: 1,
        found: `[placeholder: at the far edge of the back fields, the grass has been worn flat around a tall grey stone]`,
        desc: `[placeholder: a tall standing stone, polished by generations of cattle rubbing against it. [if rain]Rain runs down the grooves.[/if]]`, brief: `[placeholder: the Standing Stone, [if fog]a shape in the fog[else]warm in the sun[/if].]` },
      landing: { name: "Landing", desc: `[placeholder: describe the landing stage where the ferries and cattle barges come in]` },
      farmlands: { name: "Farmlands", drawChance: 0.33, desc: `[placeholder: describe the farmlands]`,
        ambush: { chance: 0.25, list: [
          { enemy: "cowgirl", w: 2 }, { enemy: "herd_bull", w: 2, cond: { flag: "beat_cowgirl" } },
          { enemy: "minotaur", w: 1, escape: { text: "Stay downwind and slip past", cond: { anyOf: [{ statGte: { grace: 42 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 5 }] } }
        ] } },
      backfields: { name: "Back Fields", desc: `[placeholder: describe the back fields]`,
        ambush: { chance: 0.45, list: [
          { enemy: "herd_bull", w: 3, cond: { flag: "beat_cowgirl" } },
          { enemy: "minotaur", w: 3, escape: { text: "Stay downwind and slip past", cond: { anyOf: [{ statGte: { grace: 42 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 5 }] } }
        ] } }
    },
    services: [
      { text: "Read the notice board", scene: "svc_board", h: 0, area: "landing" },
      { text: "Rent a hay-loft bed (3 coin)", scene: "svc_loft", h: 8, reqs: [{ cond: { coinGte: 3 }, why: "You need 3 coin." }] }
    ] });

FS.note("well_cleared", { at: "stangus", text: "[placeholder] The old well runs clean." });

FS.note("scarecrow_gone", { at: "stangus", text: "[placeholder] The scarecrow is gone from the back fields." });

FS.relieveWhere("stangus", "You find a hollow in the hay and get your hand on yourself.");
