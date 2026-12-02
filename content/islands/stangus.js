FS.island("stangus", { name: "St. Angus", short: "St. Angus",
    flavour: [`A {cow|heifer|calf} lows, long and low, somewhere out of sight.`, `The wind brings {hay|clover|warm milk} and, faintly, the sea.`, { text: `A bell rings across the fields, calling the herd in for milking.`, tod: ["morning"] }, { text: `Rain patters on the hedgerows and the whole island smells of wet grass.`, weather: ["rain"] }, { text: `Somewhere a gate bangs, and a sheep complains about it.`, tod: ["afternoon", "evening"] }],
    weather: { clear: 4, overcast: 3, rain: 3, fog: 1, storm: 0.3 },
    desc: `[placeholder: describe {{St. Angus}}, fertile idyllic farmland. The cows and bulls of {{Hollis Farm}} work the pasture; the sheep of the {{Temperance Flock}} keep the chapel]`,
    lock: { cond: { flag: "found_angus" }, hidden: true, why: `[placeholder: you have not heard of such a place]` },   // hidden: not shown as a destination until discovered (an event with { k: "unlock" } finds it)
    arrive: `[placeholder: you arrive at St. Angus]`,
    services: [] });   // Here lists live on each area. Island-wide entries would use everywhere: true here.

FS.note("well_cleared", { at: "stangus", text: "[placeholder] The old well runs clean." });

FS.note("scarecrow_gone", { at: "stangus", text: "[placeholder] The scarecrow is gone from the back fields." });

FS.relieveWhere("stangus", "You find a hollow in the hay and get your [hand] on yourself.");
