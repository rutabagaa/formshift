// Perryn Beach Cave: hit-or-miss finds. Each one offers a risky approach (a stat check, sometimes a roll after it) and a safe way out.
// Outcomes: coin, HP loss, lust, TF pressure / randomTf, temporary stat penalties (weak_knees, drain_*). ALL PROSE IS PLACEHOLDER for the Writer.

FS.event("p_cave_chest", { r: "local", at: "perryn", area: "cave", cooldown: 12, h: 1,
    blurb: "[placeholder] A barnacled chest sits half-buried.", title: "[placeholder] The Buried Chest",
    text: `[placeholder: a small chest, crusted with barnacles, half-buried where the tide reaches.]`,
    choices: [
      { text: "[placeholder] Force the lid", check: { stat: "might", dc: 65 },
        pass: { text: `[placeholder: the lid cracks open on a pile of coin.]`, fx: [{ k: "coin", n: 18 }] },
        fail: { text: `[placeholder: the lid snaps back on your fingers.]`, fx: [{ k: "hp", n: -4 }] } },
      { text: "[placeholder] Pick the lock", check: { stat: "wit", dc: 60 },
        pass: { text: `[placeholder: the lock gives, and inside is coin and a trinket.]`, fx: [{ k: "coin", n: 12 }] },
        fail: { text: `[placeholder: the lock jams, and something inside sprays a puff of stinging dust.]`, fx: [{ k: "status", id: "drain_wit" }] } },
      { text: "Leave it" }
    ] });
