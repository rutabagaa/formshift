// Towns only (cond remote: false: a populated zone). A stranger's drink: one entry from the weighted pool below is rolled each time (w = weight; the player cannot see which). Add a drink by adding an entry.
// Risky drinks have low weights. Odds and the result show in the log in dev mode only.
FS.event("c_drink", { r: "local", at: ["perryn", "tsuzumi"], cond: { remote: false }, blurb: "A stranger offers you a cloudy drink.", title: "A Stranger's Drink", h: 1, text: `A stranger slides a cup across to you and nods at it. The drink is cloudy and a little green, and it smells of fruit and tar.`,
    choices: [
      { text: "Drink it", roll: [
        { id: "grog", w: 30, text: `It's grog, rough and strong. It burns all the way down and leaves your face hot.`, fx: [{ k: "lust", n: 3 }, { k: "status", id: "drunk" }] },
        { id: "cider", w: 25, text: `It's sweet cider, cold and clean. Your head clears.`, fx: [{ k: "mental", n: 8 }] },
        { id: "seawater", w: 20, text: `It's seawater. You spit most of it back out. At the bottom of the cup, a coin glints, and you keep it.`, fx: [{ k: "coin", n: 1 }] },
        { id: "grog_gift", w: 6, text: `It's grog, rough and strong, and it burns all the way down. The stranger laughs, claps your shoulder and presses a spare bottle into your hand.`, fx: [{ k: "lust", n: 3 }, { k: "status", id: "drunk" }, { k: "item", id: "grog_bottle" }] },
        { id: "cider_gift", w: 4, text: `It's sweet cider, cold and clean. Before the stranger goes, they push a little blue bottle into your hand. "For the road. Takes the heat out."`, fx: [{ k: "mental", n: 8 }, { k: "item", id: "cooling_tonic" }] },
        { id: "dud", w: 15, text: `You drink it. Nothing happens. The stranger watches you, waits, then bursts out laughing and walks off.` },
        { id: "corvid", w: 10, text: `It tastes like rainwater with grit in it. Your shoulder blades start to itch, and the tip of your nose goes hard.`, fx: [{ k: "pressure", form: "corvid", n: 2 }, { k: "lust", n: 4 }] }
      ] },
      { text: "Decline", decline: true }
    ] });
