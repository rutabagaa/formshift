// Perryn Underdock: repeatable Shady Deal. A hooded rat figure pawns off a stolen item. Only while Perryn (freeholders) rep is positive.
// Each deal rolls its own asking price (15-40 coin) and its own resale price (10-60 coin, stored as the item's value for this run; merchants pay half of value).
// So the player reads or moves the deal rather than learning fixed prices:
//   buy blind | appraise (Wit, DC 60: tells you if it will likely sell above or below the asking price; a miss tells you nothing) | haggle (Charm, DC 60: -25% price, a miss and he walks) | walk away.
// PINNED for later: a rare ship component or quest item slot in this pool (give it a small weight).
const SHADY_POOL = [
  { id: "pawned_locket", w: 3 },
  { id: "pawned_watch", w: 3 },
  { id: "pawned_goblet", w: 2 },
  { id: "pawned_ring", w: 2 },
  { id: "pawned_candlestick", w: 2 }
  // { id: "<rare ship component or quest item>", w: 1 },   // pinned
];
const SHADY_ROLL = { k: "dealRoll", pool: SHADY_POOL, price: [15, 40], sell: [10, 60], priceFlag: "shady_price", itemFlag: "shady_item" };
const SHADY_BUY = { text: "[placeholder] Buy it ([shadyprice] coin)", cond: { coinGteFlag: "shady_price" }, why: "You can't afford it.",
  fx: [{ k: "coin", flag: "shady_price", pay: true }, { k: "dealBuy", itemFlag: "shady_item" }] };

FS.event("p_shady_deal", { r: "local", at: "perryn", area: "underdock", cooldown: 8, h: 1, cond: { repGte: { freeholders: 1 } },
    fx: [SHADY_ROLL, { k: "unflag", f: "shady_read" }],
    blurb: "[placeholder] A hooded figure beckons from the shadows.", title: "[placeholder] A Shady Deal",
    text: "[placeholder: a hooded rat figure in the Underdock opens a coat to show something wrapped in cloth, and asks [shadyprice] coin for it.]",
    choices: [
      SHADY_BUY,
      { text: "[placeholder] Look it over first", check: { stat: "wit", dc: 60 },
        pass: { text: "[placeholder: you judge the piece.]", fx: [{ k: "dealRead", f: "shady_read", itemFlag: "shady_item", priceFlag: "shady_price" }], next: "shady_appraised" },
        fail: { text: "[placeholder: you can't tell what it's worth.]", next: "shady_appraised" } },
      { text: "[placeholder] Haggle", check: { stat: "charm", dc: 60 },
        pass: { text: "[placeholder: he grumbles and comes down.]", fx: [{ k: "dealCut", flag: "shady_price", pct: 0.25 }], next: "shady_haggled" },
        fail: { text: "[placeholder: he takes offence, wraps it up and melts back into the dark.]" } },
      { text: "[placeholder] Walk away", decline: true }
    ] });

// After appraising: the read is shown only if the check passed (flag shady_read). Resale compared with the asking price.
FS.scene("shady_appraised", { text: "[placeholder: you turn the piece over.][if flag:shady_read:good] [placeholder: a merchant would likely pay more than [shadyprice] coin for this.][/if][if flag:shady_read:bad] [placeholder: a merchant would likely pay less than [shadyprice] coin for this.][/if]",
    choices: [SHADY_BUY, { text: "[placeholder] Walk away", decline: true }] });
FS.scene("shady_haggled", { text: "[placeholder: he names his new price, [shadyprice] coin.]",
    choices: [SHADY_BUY, { text: "[placeholder] Walk away", decline: true }] });
