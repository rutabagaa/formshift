// PLACEHOLDER island: a very large jungle, the next island to write. Locked until found (sea event sea_jungle_smoke, or f_jungle_view on Scalefall).
FS.island("jungle", { name: "(Jungle Isle)", short: "(Jungle Isle)", dock: "landing",
    flavour: [`Something {calls|cries|whistles} up in the canopy, and something else answers it, further off.`, `Water drips from every leaf, all the time, whether it's raining or not.`, { text: `The rain comes down in a solid roar, and the path turns to a stream around your ankles.`, weather: ["rain", "storm"] }, { text: `Insects start up all at once as the light goes, loud enough to drown out the sea.`, tod: ["evening"] }],
    weather: { clear: 3, overcast: 3, rain: 4, fog: 1, storm: 1 },
    lock: { cond: { flag: "found_jungle" }, hidden: true, why: `[placeholder: you have not heard of such a place]` },
    desc: `[placeholder: describe (Jungle Isle), a very large jungle island, far bigger than the others]`,
    arrive: `[placeholder: you arrive at (Jungle Isle)]`,
    areas: {
      fig_hollow: { name: "Strangler Fig Hollow", landmark: true, discover: { from: ["canopy"], w: 1 }, travelH: 1,
        found: `The roots of a huge strangler fig have grown down and around each other into something very like a room, and there's a gap between two of them that you might just squeeze through.`,
        desc: `Inside the strangler fig, the roots arch up and over into a hollow the size of a small cabin, green-lit through the gaps and damp underfoot with old leaves. [if rain]Rain runs down the inside of the roots in shining threads, and the whole tree creaks.[else]It's still and warm in here, and the noise of the jungle comes through muffled, as if from another room.[/if]`, brief: `The Fig Hollow is green and damp and close, [if rain]and loud with rain on the leaves[else]and quiet[/if].` },
      landing: { name: "Landing", desc: `[placeholder: describe the landing where the jungle meets the water]` },
      canopy: { name: "Canopy Trail", desc: `[placeholder: describe the trail under the canopy]` }
    },
    services: [] });

FS.relieveWhere("jungle", "You find a screened spot under the broad leaves and get your hand on yourself.");
