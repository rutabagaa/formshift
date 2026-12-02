// The Herd Bull once you have beaten a cowgirl (flag beat_cowgirl): hostile, very hard, no fleeing.
FS.event("s_bull_guard", { r: "local", w: 5, at: "stangus", area: "farmlands", cond: { flag: "beat_cowgirl" }, blurb: "The Herd Bull is waiting at the gate.", title: "The Herd Bull", h: 1,
    text: `[placeholder: the Herd Bull is waiting at the gate this time. He knows what you did. He steps out into the lane, snorting, and lowers his horns.]`,
    choices: [
      { text: "Fight him", fx: [{ k: "combat", enemy: "herd_bull", unfleeable: true }] },
      { text: "Run for it", check: { stat: "grace", dc: 110 }, pass: { text: `[placeholder: you vault a fence and keep running]` }, fail: { text: `[placeholder: he runs you down in a dozen strides]`, fx: [{ k: "combat", enemy: "herd_bull", unfleeable: true }] } }
    ] });
