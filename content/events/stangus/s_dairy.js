FS.event("s_dairy", { r: "local", at: "stangus", area: "farmlands", blurb: "A cowgirl at the dairy door has a cup for you.", warn: "tf", title: "A Cup at the Dairy", h: 1,
    text: `[placeholder: a cowgirl at the {{Hollis Farm}} dairy door pushes a warm cup of milk into your hands before you can say no. "On the house, sweetpea. You look like you need it."]`,
    choices: [{ text: "Drink it", fx: [{ k: "cowgirl", n: 1 }, { k: "lust", n: 5 }, { k: "mental", n: -1 }] }, { text: "Decline" }] });
