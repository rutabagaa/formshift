FS.island("kirr_vashah", { name: "Kirr Vashah", short: "Kirr Vashah", range: 2, noCharter: true, access: [{ cond: { flag: "hull_reinforced" }, why: `[placeholder: the surf would tear an unreinforced hull apart]` }], lock: { cond: { flag: "found_kirr_vashah" }, hidden: true, why: `[placeholder: you have not heard of such a place]` },
    flavour: [`[placeholder: Kirr Vashah flavour]`],
    weather: { clear: 3, overcast: 3, rain: 1, fog: 1, storm: 0.5 },
    desc: `[placeholder: describe Kirr Vashah, the main quest island]`,
    arrive: `[placeholder: you arrive at Kirr Vashah]`,
    services: [] });   // zones: content/zones/kirr_vashah.js

FS.relieveWhere("kirr_vashah", "You find a hidden corner and get your [hand] on yourself.");
