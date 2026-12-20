// Perryn Beach Cave: hit-or-miss finds. Three distinct approaches per event (different stats, Luck, bold or careful gambles), each with its own reward and penalty mix. ALL PROSE IS PLACEHOLDER for the Writer.

FS.event("p_cave_ledge", { r: "local", at: "perryn", area: "cave", cooldown: 12, h: 1,
    blurb: "[placeholder] A bundle sits on a ledge above the path.", title: "[placeholder] The High Ledge",
    text: `[placeholder: an oilskin bundle wedged on a ledge, just out of easy reach, above slick rock.]`,
    choices: [
      { text: "[placeholder] Climb for it", check: { stat: "grace", dc: 60 },
        pass: { text: `[placeholder: you reach the ledge and pull the bundle free. It is heavy with coin.]`, fx: [{ k: "coin", n: 16 }] },
        fail: { text: `[placeholder: your foot slips and you land hard on the rock.]`, fx: [{ k: "hp", n: -6 }, { k: "status", id: "drain_grace" }] } },
      { text: "[placeholder] Knock it down with a thrown stone", check: { stat: "luck", dc: 65 },
        pass: { text: `[placeholder: the bundle tumbles down and splits open at your feet.]`, fx: [{ k: "coin", n: 12 }] },
        fail: { text: `[placeholder: the stone rebounds off the ledge and cracks you on the head.]`, fx: [{ k: "hp", n: -4 }, { k: "status", id: "drain_wit" }] } },
      { text: "[placeholder] Jump and grab it", check: { stat: "might", dc: 65 },
        pass: { text: `[placeholder: you catch the ledge, haul yourself up, and take the bundle.]`, fx: [{ k: "coin", n: 14 }, { k: "hp", n: -2 }] },
        fail: { text: `[placeholder: you miss, fall back, and land in a heap, winded and red-faced.]`, fx: [{ k: "hp", n: -7 }, { k: "status", id: "weak_knees" }] } }
    ] });
