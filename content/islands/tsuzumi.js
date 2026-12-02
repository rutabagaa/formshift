FS.island("tsuzumi", { name: "Tsuzumi Isle", short: "Tsuzumi", dock: "pier",
    flavour: [`The lanterns {sway|bob|tilt} gently, though there's no wind at all.`, `A tanuki attendant passes with a tray of {drinks|pears|steamed buns}, and very politely does not look at you.`, { text: `The lanterns come on all at once, as if somebody had clapped their hands.`, tod: ["evening"] }, { text: `Steam hangs over the springs in the rain, and the lantern-light glows through it.`, weather: ["rain"] }, `From somewhere up on the veranda comes the clatter of dice, and a great roar of laughter.`],
    desc: `[placeholder: describe Tsuzumi Isle, Nuki's resort-casino. Yokai and spirit content lives here]`,
    lock: { cond: { flag: "found_tsuzumi" }, hidden: true, why: `[placeholder: you have not heard of such a place]` },   // hidden: not shown as a destination until discovered (an event with { k: "unlock" } finds it)
    arrive: `[placeholder: you arrive at Tsuzumi Isle]`,
    areas: {
      fox_steps: { name: "Fox Shrine Steps", landmark: true, discover: { from: ["path"], cond: { tod: ["evening", "night"] }, w: 1 }, travelH: 1,
        found: `Off the Lantern Path, where you'd swear there was only forest a moment ago, a stair of small red gates climbs into the trees. A little stone fox sits beside each one.`,
        desc: `The stair climbs through gate after small red gate, each with its stone fox, some of them wearing little red bibs gone pale with the weather. At the top is a tiny shrine under the trees, swept clean, with a dish of fried tofu set out on the step[if night] and a single candle burning beside it, though you haven't seen anybody come up[/if].`, brief: `The Fox Shrine Steps climb away through their red gates, [if night]dark but for the candle at the top[else]quiet in the dusk[/if].` },
      back_kitchen: { name: "Back Kitchen", landmark: true, discover: { from: ["veranda"], w: 1 }, travelH: 0,
        found: `Off the veranda, a door is marked STAFF ONLY in neat brush lettering. On inspection, it isn't locked.`,
        desc: `Behind the door is the back kitchen: hot, loud, and full of steam, with tanuki cooks shouting orders over the hiss of the woks and the clatter of the dish-pans. Nobody asks you what you're doing there. One of them puts a dumpling in your hand on the way past, without looking.`, brief: `The Back Kitchen is all steam and shouting, as ever, and nobody asks you anything.` },
      pier: { name: "Pier", desc: `[placeholder: describe the resort pier and its lanterns]`,
        services: [
          { text: "Read the notice board", scene: "svc_board", h: 0 },
          { text: "Try the shell game on the pier", scene: "svc_shells", h: 1 },
          { text: "Book a room (10 coin)", scene: "svc_room", h: 8, reqs: [{ cond: { coinGte: 10 }, why: "You need 10 coin." }] }
        ] },
      veranda: { name: "Veranda", drawChance: 0.38, cap: 4, desc: `[placeholder: describe the veranda and the casino floor]`,
        services: [
          { text: "Sit down in the tanuki parlour", scene: "svc_chohan", h: 1 },
          { text: "Take a seat at Nuki's table", scene: "svc_nuki_table", h: 1, reqs: [{ cond: { debtLt: NUKI_DEBT_CAP }, why: "You owe Nuki too much. The clerk won't seat you until you settle your tab." }] }
        ] },
      springs: { name: "Hot Springs", desc: `[placeholder: describe the hot springs]`,
        services: [
          { text: "Browse the curio stall", scene: "svc_curios", h: 0 }
        ] },
      path: { name: "Lantern Path", desc: `[placeholder: describe the lantern path]`,
        ambush: { chance: 0.4, list: [
          { enemy: "orc", w: 3, escape: { text: "Show you are a guest", cond: { anyOf: [{ statGte: { charm: 36 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "charm", n: 5 }] } },
          { enemy: "fennec", w: 1, escape: { text: "Out-think her", cond: { statGte: { wit: 36 } }, h: 1, fx: [{ k: "stat", s: "wit", n: 5 }] } }
        ] } }
    },
    services: [] });   // Here lists live on each area. Island-wide entries would use everywhere: true here.

FS.note("nuki_guest", { at: "tsuzumi", text: "[placeholder] Nuki has written your name in his guest book." });

FS.note("scalefall_open", { at: "tsuzumi", text: "[placeholder] You know the way to Scalefall." });

FS.relieveWhere("tsuzumi", "You find a screened corner away from the lanterns and get your hand on yourself.");
