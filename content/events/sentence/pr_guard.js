// A prison card (dealt only while you serve a prison sentence; placeholder text: Writer fills it in).
FS.event("pr_guard", { r: "common", at: "sentence", sentence: "prison", blurb: "[placeholder] The Guard.", title: "The Guard", h: 2,
    text: `[placeholder: a guard looks in on you]`, fx: [{ k: "mental", n: -2 }] });
