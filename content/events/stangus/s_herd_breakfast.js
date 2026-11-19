FS.event("s_herd_breakfast", { r: "fixed", at: "stangus", area: "farmlands", hours: { from: 5, to: 9 }, blurb: "The herd sets a place for you.", warn: "tf", title: "Breakfast with the Herd", h: 2,
    text: `[placeholder: the cowgirls of {{Hollis Farm}} sit you down at the long table and keep filling your cup. Every one of them has an opinion on how much you need to grow.]`,
    choices: [
      { text: "Eat everything they give you", fx: [{ k: "cowgirl", n: 2 }, { k: "mental", n: -3 }, { k: "healFull" }] },
      { text: "Just a glass", fx: [{ k: "cowgirl", n: 1 }, { k: "lust", n: 4 }, { k: "hp", n: 8 }] },
      { text: "Leave them to it" }
    ] });
