// PLACEHOLDER island: a very large jungle, the next island to write. Locked until found (sea event sea_jungle_smoke, or f_jungle_view on Scalefall).
FS.island("jungle", { name: "(Jungle Isle)", short: "(Jungle Isle)", dock: "landing",
    flavour: [`[placeholder] Something calls in the canopy and is answered.`, `[placeholder] Water drips from every leaf, all the time.`, { text: `[placeholder] The rain comes down in a solid roar.`, weather: ["rain", "storm"] }],
    weather: { clear: 3, overcast: 3, rain: 4, fog: 1, storm: 1 },
    lock: { cond: { flag: "found_jungle" }, hidden: true, why: `[placeholder: you have not heard of such a place]` },
    desc: `[placeholder: describe (Jungle Isle), a very large jungle island, far bigger than the others]`,
    arrive: `[placeholder: you arrive at (Jungle Isle)]`,
    areas: {
      fig_hollow: { name: "Strangler Fig Hollow", landmark: true, discover: { from: ["canopy"], w: 1 }, travelH: 1,
        found: `[placeholder: the roots of a huge fig have grown into a room, with a way in if you squeeze]`,
        desc: `[placeholder: a hollow in the roots of a strangler fig, green-lit and damp.]`, brief: `[placeholder: the Fig Hollow, green and damp.]` },
      landing: { name: "Landing", desc: `[placeholder: describe the landing where the jungle meets the water]` },
      canopy: { name: "Canopy Trail", desc: `[placeholder: describe the trail under the canopy]` }
    },
    services: [] });

FS.relieveWhere("jungle", "You find a screened spot under the broad leaves and get your hand on yourself.");
