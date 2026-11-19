FS.event("s_herd_breakfast", { r: "fixed", at: "stangus", area: "farmlands", hours: { from: 5, to: 9 }, title: "Breakfast with the Herd", h: 2,
    text: `[placeholder: the cowgirls of {{Hollis Farm}} sit you down at the long table and keep filling your cup. Every one of them has an opinion on how much you need to grow.]`,
    choices: [
      { text: "Eat everything they give you (big cow change)", fx: [{ k: "tf", form: "bull", n: 2 }, { k: "grow", what: "bust", n: 2 }, { k: "grow", what: "ass", n: 1 }, { k: "grow", what: "height", n: 1 }, { k: "mental", n: -3 }, { k: "healFull" }] },
      { text: "Just a glass", fx: [{ k: "grow", what: "bust", n: 1 }, { k: "lust", n: 4 }, { k: "hp", n: 8 }] },
      { text: "Leave them to it" }
    ] });
