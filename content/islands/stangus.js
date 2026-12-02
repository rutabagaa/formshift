FS.island("stangus", { name: "St. Angus", short: "St. Angus", dock: "landing",
    flavour: [`A {cow|heifer|calf} lows, long and low, somewhere out of sight.`, `The wind brings {hay|clover|warm milk} and, faintly, the sea.`, { text: `A bell rings across the fields, calling the herd in for milking.`, tod: ["morning"] }, { text: `Rain patters on the hedgerows and the whole island smells of wet grass.`, weather: ["rain"] }, { text: `Somewhere a gate bangs, and a sheep complains about it.`, tod: ["afternoon", "evening"] }],
    weather: { clear: 4, overcast: 3, rain: 3, fog: 1, storm: 0.3 },
    desc: `[placeholder: describe {{St. Angus}}, fertile idyllic farmland. The cows and bulls of {{Hollis Farm}} work the pasture; the sheep of the {{Temperance Flock}} keep the chapel]`,
    lock: { cond: { flag: "found_angus" }, hidden: true, why: `[placeholder: you have not heard of such a place]` },   // hidden: not shown as a destination until discovered (an event with { k: "unlock" } finds it)
    arrive: `[placeholder: you arrive at St. Angus]`,
    areas: {
      standing_stone: { name: "Standing Stone", landmark: true, discover: { from: ["backfields", "farmlands"], w: 1 }, travelH: 1,
        found: `At the far edge of the back fields, the grass has been worn flat in a wide ring around a tall grey stone.`,
        desc: `The standing stone is taller than a bull at the shoulder, grey and lichened, and rubbed smooth all along one side where generations of cattle have leaned on it to scratch. It's warm to the touch, even in the shade. [if rain]Rain runs down the grooves in it and pools in the hollow at its foot.[else]The grass around it is flattened and full of hoofprints, but there isn't a cow anywhere near it.[/if]`, brief: `The Standing Stone is [if fog]a tall shape in the fog[else]warm in the sun[/if], and the herd is nowhere near it.` },
      landing: { name: "Landing", desc: `[placeholder: describe the landing stage where the ferries and cattle barges come in]`,
        services: [
          { text: "Read the notice board", scene: "svc_board", h: 0 }
        ] },
      farmlands: { name: "Farmlands", drawChance: 0.33, desc: `[placeholder: describe the farmlands]`,
        services: [
          { text: "Rent a hay-loft bed (3 coin)", scene: "svc_loft", h: 8, reqs: [{ cond: { coinGte: 3 }, why: "You need 3 coin." }] }
        ],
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
    services: [] });   // Here lists live on each area. Island-wide entries would use everywhere: true here.

FS.note("well_cleared", { at: "stangus", text: "[placeholder] The old well runs clean." });

FS.note("scarecrow_gone", { at: "stangus", text: "[placeholder] The scarecrow is gone from the back fields." });

FS.relieveWhere("stangus", "You find a hollow in the hay and get your hand on yourself.");
