FS.event("s_dairy", { r: "local", at: "stangus", area: "farmlands", title: "A Cup at the Dairy", h: 1, text: `[placeholder: the dairy offers you a cup. The Treatment is not written yet]`,
    choices: [{ text: "Drink (stag transformation +2)", fx: [{ k: "pressure", form: "stag", n: 2 }, { k: "lust", n: 5 }] }, { text: "Decline" }] });
