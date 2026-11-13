// events that only appear while you carry a particular curse (curses are conditions: they change which cards you are dealt)
FS.event("p_brand", { r: "local", at: "perryn", area: "docks", cond: { curse: "Demon's Brand" }, title: "A Sailor Sees the Brand", h: 1, text: `[placeholder: a sailor stares at your Demon's Brand]`,
    choices: [{ text: "Show it off", check: { stat: "charm", dc: 8 }, pass: { text: `[placeholder: it earns you a drink and a coin]`, fx: [{ k: "coin", n: 10 }] }, fail: { text: `[placeholder: they back away]`, fx: [{ k: "mental", n: -3 }] } }, { text: "Cover it up" }] });
