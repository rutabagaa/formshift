FS.event("c_flirt", { r: "common", blurb: "Someone is looking your way.", title: "Someone Catches Your Eye", h: 1, cond: { notOrient: ["neither"] }, text: `[placeholder: someone you find attractive is looking at you]`,
    choices: [
      { text: "\"Hello. I saw you looking.\"", check: { stat: "charm", dc: 70 }, pass: { text: `[placeholder: it works]`, fx: [{ k: "lust", n: 6, lib: true }, { k: "stat", s: "charm", n: 5 }] }, fail: { text: `[placeholder: it does not work]`, fx: [{ k: "mental", n: -1 }] } },
      { text: "Walk on" }
    ] });
