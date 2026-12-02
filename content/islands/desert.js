FS.island("desert", { name: "(Desert Isle)", short: "(Desert Isle)", range: 1, travel: "trek", lock: { cond: { flag: "found_desert" }, hidden: true, why: `[placeholder: you have not heard of such a place]` },
    flavour: [`[placeholder: heat shimmers off the sand]`],
    weather: { clear: 6, overcast: 2, rain: 0.1, fog: 0.3, storm: 0.5 },
    desc: `[placeholder: describe the desert island: dunes, a big town, a Crown port]`,
    arrive: `[placeholder: you arrive in the desert]`,
    services: [] });   // zones: content/zones/desert.js

FS.relieveWhere("desert", "You find a patch of shade behind a rock and get your [hand] on yourself.");
