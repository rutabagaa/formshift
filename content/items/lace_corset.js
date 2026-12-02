// Gear (Phase B): a sidegrade, not flat power. Fields: src/wear.js and FORMATS.md. Writer text (batch 1); placeholder numbers.
FS.item("lace_corset", { name: "Lace Corset", text: "A tight, laced corset in black and cream. It does wonders for the figure and nothing at all for the lungs, and it won't survive much growing.",
    equip: { slot: "upper", wear: "You are laced into a tight corset that cinches your waist[if breasts] and lifts your [bustadj] chest[/if].", stats: { charm: 10, might: -5 }, mods: { lustTakenPct: 10 },
      fit: { notTag: ["bigbust", "fat", "taur"], sizeMax: "average", burst: true, why: "There isn't enough of the corset to go around you.", burstText: "The laces go with a crack like a pistol shot, and the corset flies off you in two pieces." } } });
