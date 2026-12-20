// Perryn Beach Cave: hit-or-miss finds. Three distinct approaches per event (different stats, Luck, bold or careful gambles), each with its own reward and penalty mix. ALL PROSE IS PLACEHOLDER for the Writer.

FS.event("p_cave_crevice", { r: "local", at: "perryn", area: "cave", cooldown: 12, h: 1, warn: "tf",
    blurb: "[placeholder] Something glints in a crack in the cave wall.", title: "[placeholder] The Crevice",
    text: `[placeholder: a narrow crack in the wet rock, with a glint of metal deep inside it.]`,
    choices: [
      { text: "[placeholder] Reach in", check: { stat: "luck", dc: 55 },
        pass: { text: `[placeholder: your fingers close on a purse of old coins.]`, fx: [{ k: "coin", n: 14 }] },
        fail: { text: `[placeholder: something slick in the crack bites and clings, and you wrench your arm free, flushed.]`, fx: [{ k: "hp", n: -5 }, { k: "lust", n: 8 }] } },
      { text: "[placeholder] Pry it open", check: { stat: "might", dc: 60 },
        pass: { text: `[placeholder: the rock gives, and a scatter of coin falls out.]`, fx: [{ k: "coin", n: 10 }] },
        fail: { text: `[placeholder: the rock slips and your hands come away scraped and shaking.]`, fx: [{ k: "hp", n: -3 }, { k: "status", id: "weak_knees" }] } },
      { text: "[placeholder] Feel around blindly with a stick", roll: [
        { id: "prize", w: 2, text: `[placeholder: the stick hooks a small bundle of coins.]`, fx: [{ k: "coin", n: 8 }] },
        { id: "ooze", w: 2, text: `[placeholder: the stick comes back coated in warm, tingling ooze that gets on your hands.]`, fx: [{ k: "lust", n: 10 }, { k: "randomTf", pool: "wild", count: 1 }] },
        { id: "nothing", w: 1, text: `[placeholder: the stick snaps off inside.]`, fx: [{ k: "status", id: "drain_luck" }] } ] }
    ] });
