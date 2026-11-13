FS.event("c_curse_itch", { r: "common", title: "Your Curse Acts Up", h: 1, cond: { hasCurse: true }, text: `[placeholder: your curse acts up]`,
    choices: [{ text: "Ride it out", check: { stat: "will", dc: 8 }, pass: { text: `[placeholder: it passes]`, fx: [{ k: "mental", n: 2 }] }, fail: { text: `[placeholder: it does not pass]`, fx: [{ k: "lust", n: 12 }] } }, { text: "Ignore it" }] });
