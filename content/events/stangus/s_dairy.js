FS.event("s_dairy", { r: "local", at: "stangus", area: "farmlands", title: "A Cup at the Dairy", h: 1,
    text: `[placeholder: a cowgirl at the {{Hollis Farm}} dairy door pushes a warm cup of milk into your hands before you can say no. "On the house, sweetpea. You look like you need it."]`,
    choices: [{ text: "Drink it (cow change)", fx: [{ k: "tf", form: "bull", n: 1 }, { k: "grow", what: "bust", n: 1 }, { k: "lust", n: 5 }, { k: "mental", n: -1 }] }, { text: "Decline" }] });
