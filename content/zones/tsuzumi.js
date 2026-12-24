// Zones of tsuzumi: the landmarks moved over from the island file; the rest are in this file below. FS.zone docs: docs/FORMATS.md "Islands and zones".
FS.zone("tsuzumi", "fox_steps", { name: "Fox Shrine Steps", landmark: true, discover: { from: ["path"], cond: { tod: ["evening", "night"] }, w: 1 }, travelH: 1,
        found: `Off the Lantern Path, where you'd swear there was only forest a moment ago, a stair of small red gates climbs into the trees. A little stone fox sits beside each one.`,
        desc: `The stair climbs through gate after small red gate, each with its stone fox, some of them wearing little red bibs gone pale with the weather. At the top is a tiny shrine under the trees, swept clean, with a dish of fried tofu set out on the step[if night] and a single candle burning beside it, though you haven't seen anybody come up[/if].`, brief: `The Fox Shrine Steps climb away through their red gates, [if night]dark but for the candle at the top[else]quiet in the dusk[/if].`});

FS.zone("tsuzumi", "back_kitchen", { name: "Back Kitchen", landmark: true, discover: { from: ["veranda"], w: 1 }, travelH: 0,
        found: `Off the veranda, a door is marked STAFF ONLY in neat brush lettering. On inspection, it isn't locked.`,
        desc: `Behind the door is the back kitchen: hot, loud, and full of steam, with tanuki cooks shouting orders over the hiss of the woks and the clatter of the dish-pans. Nobody asks you what you're doing there. One of them puts a dumpling in your hand on the way past, without looking.`, brief: `The Back Kitchen is all steam and shouting, as ever, and nobody asks you anything.`});


FS.zone("tsuzumi", "courtyard", { name: "Courtyard", kind: "town", dock: true, danger: "safe", hub: true, drawChance: 0.38, cap: 4, aliases: ["pier", "veranda", "springs"], desc: `[placeholder: describe the resort courtyard: the pier, the lanterns, the veranda, the springs]`, links: { gilded_halls: true, swamp: true },
    services: [
      { text: "Read the notice board", scene: "svc_board", h: 0 },
      { text: "Try the shell game on the pier", scene: "svc_shells", h: 1 },
      { text: "Sit down in the tanuki parlour", scene: "svc_chohan", h: 1 },
      { text: "Book a room (10 coin)", scene: "svc_room", h: 8, reqs: [{ cond: { coinGte: 10 }, why: "You need 10 coin." }] }
    ] });
FS.zone("tsuzumi", "gilded_halls", { name: "Gilded Halls", kind: "town", danger: "safe", desc: `[placeholder: describe the gilded halls]`, links: { executive_suites: true },
    lock: { cond: { anyOf: [{ repGte: { nuki: NUKI_HALLS_REP } }, { flag: "nuki_task_1" }] }, why: `[placeholder: the attendants stop you at the foot of the stairs: not yet, guest]` },   // open at Nuki's House rep >= NUKI_HALLS_REP (src/constants.js); the old flag nuki_task_1 still opens it
    services: [
      { text: "Take a seat at Nuki's table", scene: "svc_nuki_table", h: 1, reqs: [{ cond: { debtLt: NUKI_DEBT_CAP }, why: "You owe Nuki too much. The clerk won't seat you until you settle your tab." }] },
      { text: "Browse the curio stall", scene: "svc_curios", h: 0 }
    ] });
FS.zone("tsuzumi", "executive_suites", { name: "Executive Suites", kind: "town", danger: "safe", desc: `[placeholder: describe the executive suites]`,
    lock: { cond: { anyOf: [{ repGte: { nuki: NUKI_SUITES_REP } }, { flag: "nuki_task_2" }] }, why: `[placeholder: a door with no handle, and a very polite guard]` } });   // TODO: maybe a Madame Ren rep gate instead, once she has content. Now Nuki's House rep >= NUKI_SUITES_REP
FS.zone("tsuzumi", "swamp", { name: "Swamp", kind: "wild", aliases: ["path"], delve: { max: 3, labels: ["Edge", "Boardwalks", "Deep Bog", "Heart"], retreat: true, deeperText: "You find yourself having wandered deeper into the swamp.", shallowerText: "You pick your way back toward the edge of the swamp." }, desc: `[placeholder: describe the swamp behind the resort]`,
    danger: "dangerous", encounters: { chance: 0.2, list: [   // rare, but strong foes (the old Lantern Path list)
      { enemy: "orc", w: 3, escape: { text: "Show you are a guest", cond: { anyOf: [{ statGte: { charm: 36 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "charm", n: 5 }] } },
      { enemy: "oni_shaman", w: 2 },
      { enemy: "kitsune_rogue", w: 2 },
      { enemy: "fennec", w: 1, escape: { text: "Out-think her", cond: { statGte: { wit: 36 } }, h: 1, fx: [{ k: "stat", s: "wit", n: 5 }] } }
    ] } });
FS.zone("tsuzumi", "rens_house", { name: "Ren's House", kind: "town", danger: "safe", inDelve: "swamp", desc: `[placeholder: describe Madame Ren's kitsune house in the swamp: paper screens, lanterns, incense, cushions]`, links: { swamp: true },
    lock: { cond: { flag: "rens_house_found" }, hidden: true, why: `[placeholder: you have not found the lantern-lit path to Ren's House yet.]` } });   // Unlocked via kitsune post-combat sex (3x, kitsune_rogue) or delayed swamp courier (t_kitsune_courier, 4+ days after first swamp visit). TODO (late game): Nuki telling you about Ren's House.
