FS.island("tsuzumi", { name: "Tsuzumi Isle", short: "Tsuzumi", dock: "pier",
    desc: `[placeholder: describe Tsuzumi Isle, Nuki's resort-casino. Yokai and spirit content lives here]`,
    lock: { cond: { flag: "found_tsuzumi" }, hidden: true, why: `[placeholder: you have not heard of such a place]` },   // hidden: not shown as a destination until discovered (an event with { k: "unlock" } finds it)
    arrive: `[placeholder: you arrive at Tsuzumi Isle]`,
    areas: {
      pier: { name: "Pier", desc: `[placeholder: describe the resort pier and its lanterns]` },
      veranda: { name: "Veranda", drawChance: 0.38, cap: 4, desc: `[placeholder: describe the veranda and the casino floor]` },
      springs: { name: "Hot Springs", desc: `[placeholder: describe the hot springs]` },
      path: { name: "Lantern Path", desc: `[placeholder: describe the lantern path]`,
        ambush: { chance: 0.4, list: [
          { enemy: "orc", w: 3, escape: { text: "Show you are a guest", cond: { anyOf: [{ statGte: { charm: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "charm", n: 1 }] } },
          { enemy: "fennec", w: 1, escape: { text: "Out-think her", cond: { statGte: { wit: 6 } }, h: 1, fx: [{ k: "stat", s: "wit", n: 1 }] } }
        ] } }
    },
    services: [
      { text: "Try the shell game on the pier", scene: "svc_shells", h: 1 },
      { text: "Sit down in the tanuki parlour", scene: "svc_chohan", h: 1 },
      { text: "Take a seat at Nuki's table", scene: "svc_nuki_table", h: 1, reqs: [{ cond: { debtLt: NUKI_DEBT_CAP }, why: "You owe Nuki too much. The clerk won't seat you until you settle your tab." }] },
      { text: "Browse the curio stall", scene: "svc_curios", h: 1 },
      { text: "Book a room (10 coin)", scene: "svc_room", h: 8, reqs: [{ cond: { coinGte: 10 }, why: "You need 10 coin." }] }
    ] });

FS.note("nuki_guest", { at: "tsuzumi", text: "[placeholder] Nuki has written your name in his guest book." });

FS.note("scalefall_open", { at: "tsuzumi", text: "[placeholder] You know the way to Scalefall." });

FS.relieveWhere("tsuzumi", "You find a screened corner away from the lanterns and get your hand on yourself.");
