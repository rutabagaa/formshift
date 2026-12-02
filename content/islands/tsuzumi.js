FS.island("tsuzumi", { name: "Tsuzumi Isle", short: "Tsuzumi", dock: "pier",
    flavour: [`[placeholder] Lanterns sway though there is no wind.`, `[placeholder] A tanuki attendant passes with a tray, and does not look at you, politely.`, { text: `[placeholder] The lanterns come on all at once, as if someone had clapped.`, tod: ["evening"] }, { text: `[placeholder] Steam hangs over the springs in the rain.`, weather: ["rain"] }],
    desc: `[placeholder: describe Tsuzumi Isle, Nuki's resort-casino. Yokai and spirit content lives here]`,
    lock: { cond: { flag: "found_tsuzumi" }, hidden: true, why: `[placeholder: you have not heard of such a place]` },   // hidden: not shown as a destination until discovered (an event with { k: "unlock" } finds it)
    arrive: `[placeholder: you arrive at Tsuzumi Isle]`,
    areas: {
      fox_steps: { name: "Fox Shrine Steps", landmark: true, discover: { from: ["path"], cond: { tod: ["evening", "night"] }, w: 1 }, travelH: 1,
        found: `[placeholder: off the Lantern Path, a stair of small red gates climbs into the trees, each with a stone fox]`,
        desc: `[placeholder: a long stair of small red gates, and at the top a shrine with offerings of fried tofu.]`, brief: `[placeholder: the Fox Shrine Steps, red gates in the dusk.]` },
      back_kitchen: { name: "Back Kitchen", landmark: true, discover: { from: ["veranda"], w: 1 }, travelH: 0,
        found: `[placeholder: a door marked STAFF ONLY is, on inspection, not locked]`,
        desc: `[placeholder: a hot, loud kitchen of tanuki cooks, and nobody asks what you are doing there.]`, brief: `[placeholder: the Back Kitchen, steam and shouting.]` },
      pier: { name: "Pier", desc: `[placeholder: describe the resort pier and its lanterns]` },
      veranda: { name: "Veranda", drawChance: 0.38, cap: 4, desc: `[placeholder: describe the veranda and the casino floor]` },
      springs: { name: "Hot Springs", desc: `[placeholder: describe the hot springs]` },
      path: { name: "Lantern Path", desc: `[placeholder: describe the lantern path]`,
        ambush: { chance: 0.4, list: [
          { enemy: "orc", w: 3, escape: { text: "Show you are a guest", cond: { anyOf: [{ statGte: { charm: 36 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "charm", n: 5 }] } },
          { enemy: "fennec", w: 1, escape: { text: "Out-think her", cond: { statGte: { wit: 36 } }, h: 1, fx: [{ k: "stat", s: "wit", n: 5 }] } }
        ] } }
    },
    services: [
      { text: "Read the notice board", scene: "svc_board", h: 0, area: "pier" },
      { text: "Try the shell game on the pier", scene: "svc_shells", h: 1 },
      { text: "Sit down in the tanuki parlour", scene: "svc_chohan", h: 1 },
      { text: "Take a seat at Nuki's table", scene: "svc_nuki_table", h: 1, reqs: [{ cond: { debtLt: NUKI_DEBT_CAP }, why: "You owe Nuki too much. The clerk won't seat you until you settle your tab." }] },
      { text: "Browse the curio stall", scene: "svc_curios", h: 0 },
      { text: "Book a room (10 coin)", scene: "svc_room", h: 8, reqs: [{ cond: { coinGte: 10 }, why: "You need 10 coin." }] }
    ] });

FS.note("nuki_guest", { at: "tsuzumi", text: "[placeholder] Nuki has written your name in his guest book." });

FS.note("scalefall_open", { at: "tsuzumi", text: "[placeholder] You know the way to Scalefall." });

FS.relieveWhere("tsuzumi", "You find a screened corner away from the lanterns and get your hand on yourself.");
