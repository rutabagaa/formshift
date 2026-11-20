// A stocks card (dealt only while you serve a stocks sentence; placeholder text: Writer fills it in).
FS.event("st_pressure", { r: "common", at: "sentence", sentence: "stocks", blurb: "[placeholder] No Relief.", title: "No Relief", h: 2,
    text: `[placeholder: you can't move, and your body won't stop wanting]`, fx: [{ k: "lust", n: 15 }, { k: "mental", n: -2 }] });
