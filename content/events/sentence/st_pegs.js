// A stocks card (dealt only while you serve a stocks sentence; placeholder text: Writer fills it in).
FS.event("st_pegs", { r: "common", at: "sentence", sentence: "stocks", blurb: "[placeholder] Loose Pegs.", title: "Loose Pegs", h: 1,
    text: `[placeholder: one of the pegs is loose]`,
    choices: [{ text: "[placeholder: work it loose and run]", check: { stat: "grace", dc: 12 }, pass: { text: `[placeholder: it comes free]`, fx: [{ k: "escapeSentence" }], next: "stocks_escape" }, fail: { text: `[placeholder: it holds]` } },
      { text: "Leave it" } ] });
