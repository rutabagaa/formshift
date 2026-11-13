// A stranger's drink: one entry from the weighted pool below is rolled each time (w = weight; the player cannot see which). Add a drink by adding an entry.
// Risky drinks have low weights. Odds and the result show in the log in dev mode only.
FS.event("c_drink", { r: "common", title: "A Stranger's Drink", h: 1, text: `[placeholder: a stranger offers you an odd-looking drink]`,
    choices: [
      { text: "Drink it", roll: [
        { id: "grog", w: 30, text: `[placeholder: plain grog, rough and strong]`, fx: [{ k: "lust", n: 3 }, { k: "status", id: "drunk" }] },
        { id: "cider", w: 25, text: `[placeholder: sweet cider, cold and clean]`, fx: [{ k: "mental", n: 8 }] },
        { id: "seawater", w: 20, text: `[placeholder: seawater, and a coin at the bottom of the cup]`, fx: [{ k: "coin", n: 1 }] },
        { id: "grog_gift", w: 6, text: `[placeholder: plain grog, and the stranger presses a spare bottle into your hand]`, fx: [{ k: "lust", n: 3 }, { k: "status", id: "drunk" }, { k: "item", id: "grog_bottle" }] },
        { id: "cider_gift", w: 4, text: `[placeholder: sweet cider, and the stranger gives you a cooling tonic for the road]`, fx: [{ k: "mental", n: 8 }, { k: "item", id: "cooling_tonic" }] },
        { id: "dud", w: 15, text: `[placeholder: nothing happens. The stranger laughs at you]` },
        { id: "corvid", w: 10, text: `[placeholder: it tastes of feathers and rain]`, fx: [{ k: "pressure", form: "corvid", n: 2 }, { k: "lust", n: 4 }] }
      ] },
      { text: "Decline", decline: true }
    ] });
