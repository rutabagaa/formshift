// Perryn Beach Cave: hit-or-miss finds. Each one offers a risky approach (a stat check, sometimes a roll after it) and a safe way out.
// Outcomes: coin, HP loss, lust, TF pressure / randomTf, temporary stat penalties (weak_knees, drain_*). ALL PROSE IS PLACEHOLDER for the Writer.

FS.event("p_cave_ledge", { r: "local", at: "perryn", area: "cave", cooldown: 12, h: 1,
    blurb: "[placeholder] A bundle sits on a ledge above the path.", title: "[placeholder] The High Ledge",
    text: `[placeholder: an oilskin bundle wedged on a ledge, just out of easy reach, above slick rock.]`,
    choices: [
      { text: "[placeholder] Climb for it", check: { stat: "grace", dc: 60 },
        pass: { text: `[placeholder: you reach the ledge and pull the bundle free. It is heavy with coin.]`, fx: [{ k: "coin", n: 16 }] },
        fail: { text: `[placeholder: your foot slips and you land hard on the rock.]`, fx: [{ k: "hp", n: -6 }, { k: "status", id: "drain_grace" }] } },
      { text: "Leave it" }
    ] });
