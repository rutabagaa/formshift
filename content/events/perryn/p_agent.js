FS.event("p_agent", { r: "local", at: "perryn", area: "underdock", blurb: "A well-dressed stranger has an offer.", warn: "tf", title: "A Demon's Agent", h: 1, text: `[placeholder: a demon's agent offers you a bargain: coin and power in exchange for your signature]`,
    choices: [
      { text: "Sign", fx: [{ k: "corr", n: 8 }, { k: "coin", n: 30 }, { k: "tf", form: "demon", n: 1 }, { k: "curse", pool: ["Demon's Brand"] }, { k: "libido", n: 5 }] },
      { text: "Decline" }
    ] });
