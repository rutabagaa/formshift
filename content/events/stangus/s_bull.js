FS.event("s_bull", { r: "local", at: "stangus", area: "backfields", blurb: "A minotaur stands in the path.", title: "A Bull in the Path", h: 1, text: `[placeholder: a minotaur stands in the path, huge and in rut, and the wind is carrying his scent straight to you]`,
    choices: [
      { text: "Fight him", fx: [{ k: "combat", enemy: "minotaur" }] },
      { text: "Slip past", check: { stat: "grace", dc: 10 }, pass: { text: `[placeholder: you get past him]`, fx: [{ k: "stat", s: "grace", n: 1 }] }, fail: { text: `[placeholder: he notices you]`, fx: [{ k: "combat", enemy: "minotaur" }] } },
      { text: "Turn back" }
    ] });
