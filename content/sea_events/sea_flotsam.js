FS.event("sea_flotsam", { r: "common", at: "sea", title: "Flotsam", h: 1, text: `[placeholder: crates and rope float past the ship]`,
    choices: [{ text: "Haul it in", check: { stat: "luck", dc: 8 }, pass: { text: `[placeholder: one crate is sealed and dry]`, fx: [{ k: "coin", n: 10 }] }, fail: { text: `[placeholder: it is all rotten]` } }, { text: "Sail on" }] });
