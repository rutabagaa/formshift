FS.island("scalefall", { name: "Scalefall", short: "Scalefall", dock: "beach",
    desc: `[placeholder: describe Scalefall, a scorched dragon homeland]`,
    lock: { cond: { flag: "scalefall_open" }, hidden: true, why: `[placeholder: you do not know the way yet. The dragon at Tsuzumi Isle might]` },   // hidden: not shown as a destination until discovered (an event with { k: "unlock" } finds it)
    arrive: `[placeholder: you arrive at Scalefall]`,
    areas: {
      beach: { name: "Black Beach", desc: `[placeholder: describe the black beach where your ship is pulled up]` },
      flats: { name: "Ash Flats", desc: `[placeholder: describe the ash flats]`,
        ambush: { chance: 0.45, list: [
          { enemy: "imp", w: 3, escape: { text: "Refuse the offer (Will 7+)", cond: { anyOf: [{ statGte: { will: 7 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "will", n: 1 }] } },
          { enemy: "orc", w: 1, escape: { text: "Face him down (Will 7+)", cond: { statGte: { will: 7 } }, h: 1, fx: [{ k: "stat", s: "will", n: 1 }] } }
        ] } },
      roost: { name: "Roost", desc: `[placeholder: describe the dragon roost]` }
    },
    services: [
      { text: "Sleep in the warm stone (sleep 8 hours)", scene: "svc_warm", h: 8 }
    ] });

FS.note("hoard_open", { at: "scalefall", text: "[placeholder] The sealed door in the roost stands open." });

FS.note("egg_found", { at: "scalefall", text: "[placeholder] You found the cracked egg on the ash flats." });

FS.relieveWhere("scalefall", "You find a warm ledge out of the wind and get your hand on yourself.");
