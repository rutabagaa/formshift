// Zones of jungle: the landmarks moved over from the island file; the rest are in this file below. FS.zone docs: docs/FORMATS.md "Islands and zones".
FS.zone("jungle", "fig_hollow", { name: "Strangler Fig Hollow", landmark: true, discover: { from: ["jungle_hills"], w: 1 }, travelH: 1,
        found: `The roots of a huge strangler fig have grown down and around each other into something very like a room, and there's a gap between two of them that you might just squeeze through.`,
        desc: `Inside the strangler fig, the roots arch up and over into a hollow the size of a small cabin, green-lit through the gaps and damp underfoot with old leaves. [if rain]Rain runs down the inside of the roots in shining threads, and the whole tree creaks.[else]It's still and warm in here, and the noise of the jungle comes through muffled, as if from another room.[/if]`, brief: `The Fig Hollow is green and damp and close, [if rain]and loud with rain on the leaves[else]and quiet[/if].`});


FS.zone("jungle", "ixhela", { name: "Ixhela", kind: "town", dock: true, danger: "safe", hub: true, aliases: ["landing"], desc: `[placeholder: describe Ixhela, the jungle capital]`, links: { sun_temple: true, lowlands: true },
    services: [{ text: "Read the notice board", scene: "svc_board", h: 0 }, { text: "Visit the apothecary", scene: "svc_stub", h: 0 }, { text: "Browse the shops", scene: "svc_stub", h: 0 }] });   // the capital: apothecary and shops
FS.zone("jungle", "sun_temple", { name: "Sun Temple", kind: "interior", danger: "safe", desc: `[placeholder: describe the Sun Temple, a vast sun-lit interior]` });   // a large interior
FS.zone("jungle", "lowlands", { name: "Lowlands", kind: "wild", danger: "dangerous", desc: `[placeholder: describe the lowlands]`, links: { jungle_hills: true },
    encounters: { list: [{ enemy: "gnoll", w: 2 }, { enemy: "goblin_f", w: 1 }] },
    services: [{ text: "Visit the friendly house", scene: "svc_stub", h: 0 }] });   // dangerous; a friendly NPC house (stub)
FS.zone("jungle", "jungle_hills", { name: "Jungle Hills", kind: "wild", danger: "safe", landmark: true, discover: { from: ["lowlands"], w: 1 }, travelH: 2, links: { tokko_mas: true, crater: true },
    found: `[placeholder: a track climbs out of the lowlands into the hills]`, desc: `[placeholder: describe the jungle hills]` });   // found from the Lowlands; leads to Tokko Mas and the Crater
FS.zone("jungle", "tokko_mas", { name: "Tokko Mas", kind: "town", danger: "safe", desc: `[placeholder: describe Tokko Mas, the treetop capital]`,
    air: { cond: { flag: "sea_plane" }, h: 2 } });   // the primates' treetop capital: via the Jungle Hills, or straight in by sea-plane
FS.zone("jungle", "crater", { name: "Crater", kind: "dungeon", danger: "dangerous", desc: `[placeholder: describe the crater]`,
    encounters: { chance: 0.65, list: [{ enemy: "gnoll", w: 2 }, { enemy: "imp", w: 1, cond: { tod: ["night"] } }] },   // highly dangerous
    services: [{ text: "Visit the camp", scene: "svc_stub", h: 0 }] });   // a camp (stub)
