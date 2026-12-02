FS.island("pencreak", { name: "Pencreak", short: "Pencreak", range: 3, noCharter: true, lock: { cond: { flag: "found_pencreak" }, hidden: true, why: `[placeholder: you have not heard of such a place]` },
    flavour: [`[placeholder: Pencreak flavour]`],
    weather: { clear: 3, overcast: 3, rain: 1, fog: 1, storm: 0.5 },
    desc: `[placeholder: describe Pencreak, the far end of the map]`,
    arrive: `[placeholder: you arrive at Pencreak]`,
    services: [] });   // zones: content/zones/pencreak.js

FS.relieveWhere("pencreak", "You find a quiet corner and get your [hand] on yourself.");
