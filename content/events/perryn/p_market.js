FS.event("p_market", { r: "timed", at: "perryn", area: "docks", time: ["evening", "night"], title: "Lantern Market", h: 2, text: `[placeholder: lantern stalls open along the docks after dark]`,
    choices: [
      { text: "Buy a sea-glass charm (12 coin)", cond: { coinGte: 12, notItem: "sea_charm" }, why: "You need 12 coin and no charm yet.", fx: [{ k: "coin", n: -12 }, { k: "item", id: "sea_charm" }] },
      { text: "Browse", fx: [{ k: "mental", n: 1 }] }
    ] });
