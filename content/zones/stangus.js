// Zones of stangus: the landmarks moved over from the island file; the rest are in this file below. FS.zone docs: docs/FORMATS.md "Islands and zones".
FS.zone("stangus", "standing_stone", { name: "Standing Stone", landmark: true, discover: { from: ["backfields", "farmlands"], w: 1 }, travelH: 1,
        found: `At the far edge of the back fields, the grass has been worn flat in a wide ring around a tall grey stone.`,
        desc: `The standing stone is taller than a bull at the shoulder, grey and lichened, and rubbed smooth all along one side where generations of cattle have leaned on it to scratch. It's warm to the touch, even in the shade. [if rain]Rain runs down the grooves in it and pools in the hollow at its foot.[else]The grass around it is flattened and full of hoofprints, but there isn't a cow anywhere near it.[/if]`, brief: `The Standing Stone is [if fog]a tall shape in the fog[else]warm in the sun[/if], and the herd is nowhere near it.`});


FS.zone("stangus", "angus_town", { name: "St. Angus Town", kind: "town", dock: true, danger: "safe", hub: true, drawChance: 0.3, aliases: ["landing"], desc: `[placeholder: describe St. Angus town: the ferry landing, the market street, the bounty board]`, links: { hollis_farm: true, pastures: true },
    services: [
      { text: "Read the notice board", scene: "svc_board", h: 0 },
      { text: "Rent a hay-loft bed (3 coin)", scene: "svc_loft", h: 8, reqs: [{ cond: { coinGte: 3 }, why: "You need 3 coin." }] },
      { text: "Browse the market", scene: "svc_stub", h: 0 }, { text: "Visit the apothecary", scene: "svc_stub", h: 0 }
    ] });
FS.zone("stangus", "hollis_farm", { name: "Hollis Farm", kind: "farm", danger: "safe", drawChance: 0.33, aliases: ["farmlands"], desc: `[placeholder: describe Hollis Farm: the big dairy holding]`,
    accost: { chance: 0.25, scene: "accost_hollis_farm" } });   // accost hook: a generic explore card here may turn into the guards stopping you (add cond to limit when)
FS.zone("stangus", "pastures", { name: "Pastures", kind: "wild", aliases: ["backfields"], desc: `[placeholder: describe the pastures]`, links: { meadows: true },
    danger: { base: "rough", when: [{ cond: { flag: "hollis_angered" }, level: "dangerous" }] },   // dangerous once the farm is angered (flag hollis_angered)
    encounters: { list: [
      { enemy: "cowgirl", w: 2 },
      { enemy: "horse_man", w: 1 },
      { enemy: "imp", w: 2, cond: { tod: ["night"] } },
      { enemy: "werewolf", w: 2, cond: { tod: ["night"] }, evenSafe: true },
      { enemy: "herd_bull", w: 2, cond: { flag: "hollis_angered" } },
      { enemy: "minotaur", w: 1, cond: { flag: "hollis_angered" }, escape: { text: "Stay downwind and slip past", cond: { anyOf: [{ statGte: { grace: 42 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 5 }] } }
    ] } });
FS.zone("stangus", "meadows", { name: "Meadows", kind: "wild", desc: `[placeholder: describe the meadows, where the grass turns sweeter and the air thicker]`, links: { bliss: true },
    danger: { base: "safe", when: [{ cond: { corrGte: 1 }, level: "dangerous" }] },   // dangerous once you carry any corruption
    encounters: { list: [{ enemy: "imp", w: 2, cond: { tod: ["night"] } }, { enemy: "cowgirl", w: 1 }, { enemy: "horse_man", w: 1 }, { enemy: "werewolf", w: 2, cond: { tod: ["night"] }, evenSafe: true }] } });
FS.zone("stangus", "bliss", { name: "Bliss", kind: "town", danger: "safe", desc: `[placeholder: describe Bliss, the Temperance Flock's town]`,
    services: [{ text: "Visit the church", scene: "svc_stub", h: 0 }, { text: "Visit the store", scene: "svc_stub", h: 0 }] });   // the Temperance Flock's town
