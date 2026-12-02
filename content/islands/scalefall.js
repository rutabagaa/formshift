FS.island("scalefall", { name: "Scalefall", short: "Scalefall", noCharter: true,
    access: [{ cond: { flag: "hull_reinforced" }, why: `[placeholder: the black surf would tear an unreinforced hull apart. The hull needs reinforcing]` }],   // landing needs a reinforced hull (placeholder flag hull_reinforced); no charter
    flavour: [`{Ash|Cinder|Soot} drifts down in a thin, silent snow, and settles on everything.`, `The ground ticks as it cools.`, { text: `Something very large shifts in its sleep, a long way off, and the rocks shift with it.`, tod: ["night"] }, `A warm gust comes up out of a crack in the ground and smells of struck flint.`, { text: `Far overhead, the shape of a dragon crosses the cloud and is gone.`, tod: ["morning", "afternoon"] }],
    weather: { clear: 3, overcast: 4, rain: 0.5, fog: 2, storm: 1 },
    desc: `[placeholder: describe Scalefall, a scorched dragon homeland]`,
    lock: { cond: { flag: "scalefall_open" }, hidden: true, why: `[placeholder: you do not know the way yet. The dragon at Tsuzumi Isle might]` },   // hidden: not shown as a destination until discovered (an event with { k: "unlock" } finds it)
    arrive: `[placeholder: you arrive at Scalefall]`,
    services: [] });   // Here lists live on each area. Island-wide entries would use everywhere: true here.

FS.note("hoard_open", { at: "scalefall", text: "[placeholder] The sealed door in the roost stands open." });

FS.note("egg_found", { at: "scalefall", text: "[placeholder] You found the cracked egg on the ash flats." });

FS.relieveWhere("scalefall", "You find a warm ledge out of the wind and get your [hand] on yourself.");
