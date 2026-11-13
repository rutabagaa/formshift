FS.event("sea_squall", { r: "common", at: "sea", title: "A Squall", h: 1, text: `[placeholder: a squall comes down on the ship]`,
    choices: [{ text: "Ride it out", check: { stat: "grace", dc: 8 }, pass: { text: `[placeholder: you keep the ship steady]`, fx: [{ k: "stat", s: "grace", n: 1 }] }, fail: { text: `[placeholder: the sea throws you across the deck]`, fx: [{ k: "hp", n: -6 }] } }] });
