// The open sea (docs/WORLD.md "Open ocean"): an island whose zones are the waters tiers (WATERS in src/constants.js maps tier, zone and islands). Boat only: no walking in, no charter.
// You are always on your boat here: no docks, no shore. The zones deal at: "sea" events (cond { waters: "inner" | "outer" | "distant" }) and their own encounter table. Zones: content/zones/sea.js.
FS.island("sea", { name: "The Open Sea", short: "Open Sea", sea: true, travel: "sail", noCharter: true,
    flavour: [
        `The swell lifts the boat and sets it down again, slow and even.`,
        `A {gull|cormorant|petrel} wheels over the wake, circles once, and heads back toward land.`,
        `The mana-light in the wake leaves a pale blue line behind you, and the engine hums steadily under the deck.`,
        `A flying fish breaks the surface, skips across the swell in three long jumps, and drops back in.`,
        `A rainbow hangs in the spray at the bow, and stays there for a mile.`,
        { text: `The evening sun turns the sea copper, and your shadow stretches out long across the swell.`, tod: ["evening"] },
        { text: `The stars are out overhead, and the wake glows faintly green.`, tod: ["night"] },
        { text: `Fog closes in until you can't see past the bow, and the engine's hum is the only sound.`, weather: ["fog"] },
        { text: `Rain pocks the water in wide rings, and the rune-plate under the helm glows steadily against the damp.`, weather: ["rain"] }],
    weather: { clear: 4, overcast: 3, rain: 1, fog: 1.5, storm: 1.5 },
    desc: `Open water runs to the edge of the sky in every direction, blue where the swell is deep and green where the light comes through it. There's no other boat in sight. Yours rides the long swell with a steady hum from its mana core, and your wake is a white line that fades out a few boat-lengths back. [if night]The stars go right down to the water.[else]The sky is wide and high, with small white clouds scattered across it.[/if]`,
    arrive: `The last of the land drops behind you, and there's nothing ahead but water and sky. The engine settles into a long, even hum, and the boat picks up speed on the swell.`,
    services: [] });
