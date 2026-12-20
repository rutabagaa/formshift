// Perryn Beach Cave: hit-or-miss finds. Each one offers a risky approach (a stat check, sometimes a roll after it) and a safe way out.
// Outcomes: coin, HP loss, lust, TF pressure / randomTf, temporary stat penalties (weak_knees, drain_*). ALL PROSE IS PLACEHOLDER for the Writer.

FS.event("p_cave_pool", { r: "local", at: "perryn", area: "cave", cooldown: 12, h: 1, warn: "tf",
    blurb: "[placeholder] A warm tide pool steams in the dark.", title: "[placeholder] The Warm Pool",
    text: `[placeholder: a tide pool, warmer than it should be, with pale gel drifting under the surface.]`,
    choices: [
      { text: "[placeholder] Wade in and feel around", check: { stat: "luck", dc: 60 },
        pass: { text: `[placeholder: you come up with a handful of coins from the bottom, flushed from the warm water.]`, fx: [{ k: "coin", n: 12 }, { k: "lust", n: 6 }] },
        fail: { text: `[placeholder: the gel clings to you, and a strange warmth spreads under your skin.]`, fx: [{ k: "lust", n: 12 }, { k: "randomTf", pool: "wild", count: 1 }] } },
      { text: "[placeholder] Skim the edge with a stick", roll: [
        { id: "few", w: 2, text: `[placeholder: you hook out a few coins.]`, fx: [{ k: "coin", n: 4 }] },
        { id: "nothing", w: 2, text: `[placeholder: the stick comes back with nothing but weed.]` } ] },
      { text: "Back away" }
    ] });
