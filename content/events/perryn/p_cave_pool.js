// Perryn Beach Cave: hit-or-miss finds. Three distinct approaches per event (different stats, Luck, bold or careful gambles), each with its own reward and penalty mix. ALL PROSE IS PLACEHOLDER for the Writer.

FS.event("p_cave_pool", { r: "local", at: "perryn", area: "cave", cooldown: 12, h: 1, warn: "tf",
    blurb: "[placeholder] A warm tide pool steams in the dark.", title: "[placeholder] The Warm Pool",
    text: `[placeholder: a tide pool, warmer than it should be, with pale gel drifting under the surface.]`,
    choices: [
      { text: "[placeholder] Wade in and feel around", check: { stat: "luck", dc: 60 },
        pass: { text: `[placeholder: you come up with a handful of coins from the bottom, flushed from the warm water.]`, fx: [{ k: "coin", n: 12 }, { k: "lust", n: 6 }] },
        fail: { text: `[placeholder: the gel clings to you, and a strange warmth spreads under your skin.]`, fx: [{ k: "lust", n: 12 }, { k: "randomTf", pool: "wild", count: 1 }] } },
      { text: "[placeholder] Dive under for the glint at the bottom", check: { stat: "might", dc: 60 },
        pass: { text: `[placeholder: you haul up a sodden purse, coughing up brine.]`, fx: [{ k: "coin", n: 18 }, { k: "hp", n: -3 }] },
        fail: { text: `[placeholder: the gel wraps your legs and drags; you kick free, spent and shaky.]`, fx: [{ k: "hp", n: -5 }, { k: "lust", n: 10 }, { k: "status", id: "weak_knees" }] } },
      { text: "[placeholder] Skim the edge with a stick", roll: [
        { id: "few", w: 2, text: `[placeholder: you hook out a few coins.]`, fx: [{ k: "coin", n: 4 }] },
        { id: "splash", w: 1, text: `[placeholder: the gel splashes up over your arms and leaves them tingling.]`, fx: [{ k: "lust", n: 8 }] },
        { id: "nothing", w: 2, text: `[placeholder: the stick comes back with nothing but weed.]` } ] }
    ] });
