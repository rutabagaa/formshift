FS.island("cavalier_wreck", { name: "Wreck of the Cavalier", short: "Wreck of the Cavalier", noCharter: true, lock: { cond: { flag: "found_cavalier" }, hidden: true, why: `[placeholder: you have not heard of such a place]` },
    flavour: [`[placeholder: the wreck creaks]`],
    weather: { clear: 3, overcast: 3, rain: 1, fog: 1, storm: 0.5 },
    desc: `[placeholder: describe the wreck of the Cavalier]`,
    arrive: `[placeholder: you scramble onto the wreck]`,
    services: [] });   // zones: content/zones/cavalier_wreck.js

FS.relieveWhere("cavalier_wreck", "You find a dry corner of the wreck and get your [hand] on yourself.");
