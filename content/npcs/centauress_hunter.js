// Maren, the shy centauress hunter: roams St. Angus meadows, pastures, and town dawn-dusk only (never at night).
// Progresses via monster trophies obtained from monstrous foes in OTHER locations/times (standing progression rule).
// Placeholder prose for the Writer.
FS.npc("centauress_hunter", { body: { variant: "centauress_hunter" }, desc: "[placeholder: a shy centauress hunter with a slung bow and a keen eye for monster tracks.]", level: 3,
    look: `[placeholder: Maren is a lean bay centauress with a hunter's quiver strapped along her equine flank, a plain wool tunic over her human torso, and quick, darting eyes that drop to the grass whenever you catch her looking.]`,
    smell: `[placeholder: she smells of crushed meadow grass, bow-wax, and warm horsehide.]`,
    unlock: "s_centauress_hunter", name: "Maren", unknownName: "Shy centauress hunter", pro: "she",
    intro: `[placeholder: a bay centauress stands near the edge of the path with a bow unstrung in her hands, ear-flicking at every sound and ready to bolt if you step too fast.]`,
    note: "Shy centauress hunter on St. Angus. Collects trophies from monstrous foes outside daytime St. Angus.",
    affection: { start: 0 }, lust: { start: 0 },
    stages: [{ id: "stranger" }, { id: "acquaintance", at: 15 }, { id: "trusted", at: 35 }, { id: "close", at: 60 }],
    schedule: [
      { at: "stangus:meadows", tod: ["morning"] },
      { at: "stangus:pastures", tod: ["afternoon"] },
      { at: "stangus:angus_town", tod: ["evening"] }
    ] });
