// Perryn Beach Cave: hit-or-miss finds. Each one offers a risky approach (a stat check, sometimes a roll after it) and a safe way out.
// Outcomes: coin, HP loss, lust, TF pressure / randomTf, temporary stat penalties (weak_knees, drain_*). ALL PROSE IS PLACEHOLDER for the Writer.

FS.event("p_cave_crevice", { r: "local", at: "perryn", area: "cave", cooldown: 12, h: 1,
    blurb: "[placeholder] Something glints in a crack in the cave wall.", title: "[placeholder] The Crevice",
    text: `[placeholder: a narrow crack in the wet rock, with a glint of metal deep inside it.]`,
    choices: [
      { text: "[placeholder] Reach in", check: { stat: "luck", dc: 55 },
        pass: { text: `[placeholder: your fingers close on a purse of old coins.]`, fx: [{ k: "coin", n: 14 }] },
        fail: { text: `[placeholder: something in the crack bites, and you wrench your arm free.]`, fx: [{ k: "hp", n: -5 }] } },
      { text: "[placeholder] Pry it open", check: { stat: "might", dc: 60 },
        pass: { text: `[placeholder: the rock gives, and a scatter of coin falls out.]`, fx: [{ k: "coin", n: 10 }] },
        fail: { text: `[placeholder: the rock slips and your hands come away scraped and shaking.]`, fx: [{ k: "hp", n: -3 }, { k: "status", id: "weak_knees" }] } },
      { text: "Leave it" }
    ] });
