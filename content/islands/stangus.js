FS.island("stangus", { name: "St. Angus", short: "St. Angus", dock: "landing",
    desc: `[placeholder: describe {{St. Angus}}, fertile idyllic farmland. The cows and bulls of {{Hollis Farm}} work the pasture; the sheep of the {{Temperance Flock}} keep the chapel]`,
    lock: { cond: { flag: "found_angus" }, hidden: true, why: `[placeholder: you have not heard of such a place]` },   // hidden: not shown as a destination until discovered (an event with { k: "unlock" } finds it)
    arrive: `[placeholder: you arrive at St. Angus]`,
    areas: {
      landing: { name: "Landing", desc: `[placeholder: describe the landing stage where the ferries and cattle barges come in]` },
      farmlands: { name: "Farmlands", drawChance: 0.33, desc: `[placeholder: describe the farmlands]`,
        ambush: { chance: 0.25, list: [
          { enemy: "cowgirl", w: 2 }, { enemy: "herd_bull", w: 2, cond: { flag: "beat_cowgirl" } },
          { enemy: "minotaur", w: 1, escape: { text: "Stay downwind and slip past (Grace 7+)", cond: { anyOf: [{ statGte: { grace: 7 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 1 }] } }
        ] } },
      backfields: { name: "Back Fields", desc: `[placeholder: describe the back fields]`,
        ambush: { chance: 0.45, list: [
          { enemy: "herd_bull", w: 3, cond: { flag: "beat_cowgirl" } },
          { enemy: "minotaur", w: 3, escape: { text: "Stay downwind and slip past (Grace 7+)", cond: { anyOf: [{ statGte: { grace: 7 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 1 }] } }
        ] } }
    },
    services: [
      { text: "Rent a hay-loft bed (3 coin, sleep 8 hours)", scene: "svc_loft", h: 8, reqs: [{ cond: { coinGte: 3 }, why: "You need 3 coin." }] }
    ] });

FS.note("well_cleared", { at: "stangus", text: "[placeholder] The old well runs clean." });

FS.note("scarecrow_gone", { at: "stangus", text: "[placeholder] The scarecrow is gone from the back fields." });

FS.relieveWhere("stangus", "You find a hollow in the hay and get your hand on yourself.");
