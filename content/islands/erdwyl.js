FS.island("erdwyl", { name: "Erdwyl", short: "Erdwyl", range: 2, lock: { cond: { flag: "found_erdwyl" }, hidden: true, why: `[placeholder: you have not heard of such a place]` },
    flavour: [`[placeholder: Erdwyl flavour]`],
    weather: { clear: 3, overcast: 3, rain: 1, fog: 1, storm: 0.5 },
    desc: `[placeholder: describe Erdwyl]`,
    arrive: `[placeholder: you land at Keenport, on Erdwyl]`,
    services: [] });   // zones: content/zones/erdwyl.js

FS.relieveWhere("erdwyl", "You find a quiet corner and get your [hand] on yourself.");
