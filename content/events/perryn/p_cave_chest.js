// Perryn Beach Cave: hit-or-miss finds. Three distinct approaches per event (different stats, Luck, bold or careful gambles), each with its own reward and penalty mix. ALL PROSE IS PLACEHOLDER for the Writer.

FS.event("p_cave_chest", { r: "local", at: "perryn", area: "cave", cooldown: 12, h: 1, warn: "tf",
    blurb: "[placeholder] A barnacled chest sits half-buried.", title: "[placeholder] The Buried Chest",
    text: `[placeholder: a small chest, crusted with barnacles, half-buried where the tide reaches.]`,
    choices: [
      { text: "[placeholder] Force the lid", check: { stat: "might", dc: 65 },
        pass: { text: `[placeholder: the lid cracks open on a pile of coin.]`, fx: [{ k: "coin", n: 18 }] },
        fail: { text: `[placeholder: the lid snaps back on your fingers.]`, fx: [{ k: "hp", n: -4 }] } },
      { text: "[placeholder] Pick the lock", check: { stat: "wit", dc: 60 },
        pass: { text: `[placeholder: the lock gives, and inside is coin and a trinket.]`, fx: [{ k: "coin", n: 12 }] },
        fail: { text: `[placeholder: the lock jams, and something inside sprays a puff of stinging dust.]`, fx: [{ k: "status", id: "drain_wit" }] } },
      { text: "[placeholder] Smash it open on the rocks", roll: [
        { id: "spill", w: 2, text: `[placeholder: the chest bursts and coin scatters across the sand.]`, fx: [{ k: "coin", n: 15 }, { k: "hp", n: -2 }] },
        { id: "vial", w: 1, text: `[placeholder: a sealed vial inside shatters and soaks you in something warm.]`, fx: [{ k: "lust", n: 10 }, { k: "randomTf", pool: "wild", count: 1 }] },
        { id: "stub", w: 1, text: `[placeholder: the chest holds, and your arms ache from the effort.]`, fx: [{ k: "status", id: "weak_knees" }] } ] }
    ] });
