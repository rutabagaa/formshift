FS.event("c_odd_job", { r: "common", blurb: "Someone needs a hand with a job.", title: "Odd Job", h: 3, text: `[placeholder: someone needs a hand with a job]`,
    choices: [
      { text: "Haul and lift", check: { stat: "might", dc: 60 }, pass: { text: `[placeholder: you do the work well]`, fx: [{ k: "coin", n: 10 }, { k: "stat", s: "might", n: 5 }] }, fail: { text: `[placeholder: you do the work badly]`, fx: [{ k: "coin", n: 3 }, { k: "hp", n: -3 }] } },
      { text: "Run errands", fx: [{ k: "coin", n: 5 }] },
      { text: "Walk away" }
    ] });
