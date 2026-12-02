FS.island("scalefall", { name: "Scalefall", short: "Scalefall", dock: "beach",
    flavour: [`{Ash|Cinder|Soot} drifts down in a thin, silent snow, and settles on everything.`, `The ground ticks as it cools.`, { text: `Something very large shifts in its sleep, a long way off, and the rocks shift with it.`, tod: ["night"] }, `A warm gust comes up out of a crack in the ground and smells of struck flint.`, { text: `Far overhead, the shape of a dragon crosses the cloud and is gone.`, tod: ["morning", "afternoon"] }],
    weather: { clear: 3, overcast: 4, rain: 0.5, fog: 2, storm: 1 },
    desc: `[placeholder: describe Scalefall, a scorched dragon homeland]`,
    lock: { cond: { flag: "scalefall_open" }, hidden: true, why: `[placeholder: you do not know the way yet. The dragon at Tsuzumi Isle might]` },   // hidden: not shown as a destination until discovered (an event with { k: "unlock" } finds it)
    arrive: `[placeholder: you arrive at Scalefall]`,
    areas: {
      cinder_cave: { name: "Cinder Cave", landmark: true, discover: { from: ["flats"], w: 1 }, travelH: 1,
        found: `A draught of warm air on your face leads you to a crack in the rock, tall and narrow, and big enough to walk into.`,
        desc: `The Cinder Cave is warm and close, the floor deep in soft grey ash that puffs up around every step. The walls are scored with old scratches, long and parallel, high up the walls, and spaced wider apart than any hand. [if night]The rock gives off a faint red glow from deep in the back.[else]It's dim, and quiet, and smells of a hearth gone cold.[/if]`, brief: `The Cinder Cave is warm and close, and the ash still holds your old footprints.`,
        services: [
          { text: "Sleep in the warm stone", scene: "svc_warm", h: 8 }
        ] },
      beach: { name: "Black Beach", desc: `[placeholder: describe the black beach where your ship is pulled up]`,
        services: [
          { text: "Read the notice board", scene: "svc_board", h: 0 }
        ] },
      flats: { name: "Ash Flats", desc: `[placeholder: describe the ash flats]`,
        ambush: { chance: 0.45, list: [
          { enemy: "imp", w: 3, escape: { text: "Refuse the offer", cond: { anyOf: [{ statGte: { will: 42 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "will", n: 5 }] } },
          { enemy: "orc", w: 1, escape: { text: "Face him down", cond: { statGte: { will: 42 } }, h: 1, fx: [{ k: "stat", s: "will", n: 5 }] } }
        ] } },
      roost: { name: "Roost", desc: `[placeholder: describe the dragon roost]` }
    },
    services: [] });   // Here lists live on each area. Island-wide entries would use everywhere: true here.

FS.note("hoard_open", { at: "scalefall", text: "[placeholder] The sealed door in the roost stands open." });

FS.note("egg_found", { at: "scalefall", text: "[placeholder] You found the cracked egg on the ash flats." });

FS.relieveWhere("scalefall", "You find a warm ledge out of the wind and get your hand on yourself.");
