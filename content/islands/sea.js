// The open sea (docs/WORLD.md "Open ocean"): an island whose zones are the waters tiers (WATERS in src/constants.js maps tier, zone and islands). Boat only: no walking in, no charter.
// You are always on your boat here: no docks, no shore. The zones deal at: "sea" events (cond { waters: "inner" | "outer" | "distant" }) and their own encounter table. Zones: content/zones/sea.js.
FS.island("sea", { name: "The Open Sea", short: "Open Sea", sea: true, travel: "sail", noCharter: true,
    flavour: [`[placeholder: the swell lifts the boat and sets it down again]`, `A {gull|cormorant|petrel} wheels over the wake and gives up on you.`, { text: `[placeholder: the stars are out in their strange new places, and the wake glows faintly green]`, tod: ["night"] }],
    weather: { clear: 4, overcast: 3, rain: 1, fog: 1.5, storm: 1.5 },
    desc: `[placeholder: open water in every direction]`,
    arrive: `[placeholder: you reach open water]`,
    services: [] });

