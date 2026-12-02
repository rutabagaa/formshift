// PLACEHOLDER island: a very large jungle, the next island to write. Locked until found (sea event sea_jungle_smoke, or f_jungle_view on Scalefall).
FS.island("jungle", { name: "Tekoro", short: "Tekoro", range: 1,   // range 1: needs the first core upgrade
    flavour: [`Something {calls|cries|whistles} up in the canopy, and something else answers it, further off.`, `Water drips from every leaf, all the time, whether it's raining or not.`, { text: `The rain comes down in a solid roar, and the path turns to a stream around your ankles.`, weather: ["rain", "storm"] }, { text: `Insects start up all at once as the light goes, loud enough to drown out the sea.`, tod: ["evening"] }],
    weather: { clear: 3, overcast: 3, rain: 4, fog: 1, storm: 1 },
    lock: { cond: { flag: "found_jungle" }, hidden: true, why: `[placeholder: you have not heard of such a place]` },
    desc: `[placeholder: describe Tekoro, a very large jungle island, far bigger than the others]`,
    arrive: `[placeholder: you arrive at Tekoro]`,
    services: [] });

FS.relieveWhere("jungle", "You find a screened spot under the broad leaves and get your [hand] on yourself.");
