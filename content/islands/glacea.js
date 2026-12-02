FS.island("glacea", { name: "Glacea", short: "Glacea", range: 2, lock: { cond: { flag: "found_glacea" }, hidden: true, why: `[placeholder: you have not heard of such a place]` },
    flavour: [`[placeholder: Glacea flavour]`],
    weather: { clear: 3, overcast: 3, rain: 1, fog: 1, storm: 0.5 },
    desc: `[placeholder: describe Glacea: ice, a research camp, a prison]`,
    arrive: `[placeholder: you arrive at Glacea]`,
    services: [] });   // zones: content/zones/glacea.js

FS.relieveWhere("glacea", "You find a spot out of the wind and get your [hand] on yourself.");
