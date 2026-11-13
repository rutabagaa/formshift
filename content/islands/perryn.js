FS.island("perryn", { name: "Port Perryn", short: "Perryn", dock: "docks",
    desc: `[placeholder: describe Port Perryn, a ramshackle sailors' port on bridges and floating houses]`,
    arrive: `[placeholder: you arrive at Port Perryn]`,
    areas: {
      docks: { name: "Docks", desc: `[placeholder: describe the docks]` },
      underbridge: { name: "Underbridge", desc: `[placeholder: describe the underbridge]`,
        ambush: { chance: 0.4, list: [
          { enemy: "goblin_m", w: 2, cond: { notTod: ["night"] }, escape: { text: "Slip away into the crowd (Grace 6+)", cond: { anyOf: [{ statGte: { grace: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 1 }] } },
          { enemy: "goblin_f", w: 2, escape: { text: "Shove past her (Might 6+)", cond: { anyOf: [{ statGte: { might: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "might", n: 1 }] } },
          { enemy: "otter", w: 2, escape: { text: "Talk him down (Charm 6+)", cond: { anyOf: [{ statGte: { charm: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "charm", n: 1 }] } },
          { enemy: "fennec", w: 2, escape: { text: "Out-think her (Wit 6+)", cond: { anyOf: [{ statGte: { wit: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "wit", n: 1 }] } },
          { enemy: "imp", w: 2, cond: { tod: ["evening", "night"] }, escape: { text: "Refuse the offer (Will 7+)", cond: { anyOf: [{ statGte: { will: 7 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "will", n: 1 }] } }
        ] } }
    },
    services: [
      { text: "Visit the healer [placeholder NPC]", scene: "svc_healer", h: 1 },
      { text: "Browse the tonic stall [placeholder NPC]", scene: "svc_tonics", h: 1 },
      { text: "Rent a bunk (5 coin, sleep 8 hours)", scene: "svc_bunk", h: 8, reqs: [{ cond: { coinGte: 5 }, why: "You need 5 coin." }] }
    ] });

FS.note("perryn_wall_read", { at: "perryn", text: "[placeholder] Your name is scratched into the wall of tributes." });

FS.note("bridge_fixed", { at: "perryn", text: "[placeholder] The broken bridge is mended." });

FS.relieveWhere("perryn", "You find a quiet corner out of sight on the planks and get your hand on yourself.");
