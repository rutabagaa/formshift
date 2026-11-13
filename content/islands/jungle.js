// PLACEHOLDER island: a very large jungle, the next island to write. Locked until found (sea event sea_jungle_smoke, or f_jungle_view on Scalefall).
FS.island("jungle", { name: "(Jungle Isle)", short: "(Jungle Isle)", dock: "landing",
    lock: { cond: { flag: "found_jungle" }, hidden: true, why: `[placeholder: you have not heard of such a place]` },
    desc: `[placeholder: describe (Jungle Isle), a very large jungle island, far bigger than the others]`,
    arrive: `[placeholder: you arrive at (Jungle Isle)]`,
    areas: {
      landing: { name: "Landing", desc: `[placeholder: describe the landing where the jungle meets the water]` },
      canopy: { name: "Canopy Trail", desc: `[placeholder: describe the trail under the canopy]` }
    },
    services: [] });

FS.relieveWhere("jungle", "You find a screened spot under the broad leaves and get your hand on yourself.");
