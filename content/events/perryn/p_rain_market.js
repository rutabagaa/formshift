FS.event("p_rain_market", { r: "local", at: "perryn", area: "market_street", weather: ["rain", "storm"], w: 3, blurb: "Rain drives everyone under the awnings.", title: "Rain on the Awnings", h: 1,
    text: `[placeholder: rain hammers the awnings and the whole market squeezes together under them, wet and warm and elbow to elbow. [if tiny]You are wedged between two barrels and a fishwife.[/if]]`,
    choices: [{ text: "Squeeze in and wait it out", fx: [{ k: "lust", n: 6 }, { k: "mental", n: 1 }] }, { text: "Run for it" }] });
