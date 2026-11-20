// A prison card (dealt only while you serve a prison sentence; placeholder text: Writer fills it in).
FS.event("pr_cellmate", { r: "common", at: "sentence", sentence: "prison", blurb: "[placeholder] Cellmate.", title: "Cellmate", h: 2,
    text: `[placeholder: whoever shares your cell wants to talk, or more]`, fx: [{ k: "lust", n: 8 }] });
