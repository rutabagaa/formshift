// Perryn Underdock: repeatable Shady Deal. A hooded rat figure pawns off a stolen item for 25 coin. Only while Perryn (freeholders) rep is positive.
// The item is a weighted pick from the stolen pool (a hidden roll inside the buy fx). PINNED for later: a rare ship component or quest item slot in this pool (give it a small weight).
const SHADY_POOL = [
  { id: "pawned_locket", w: 3 },       // sells 40
  { id: "pawned_watch", w: 3 },        // sells 50
  { id: "pawned_goblet", w: 2 },       // sells 33
  { id: "pawned_ring", w: 2 },         // sells 55
  { id: "pawned_candlestick", w: 2 }   // sells 19: the break-even-or-loss one
  // { id: "<rare ship component or quest item>", w: 1 },   // pinned
];
FS.event("p_shady_deal", { r: "local", at: "perryn", area: "underdock", cooldown: 8, h: 1, cond: { repGte: { freeholders: 1 } },
    blurb: "[placeholder] A hooded figure beckons from the shadows.", title: "[placeholder] A Shady Deal",
    text: `[placeholder: a hooded rat figure in the Underdock opens a coat to show something wrapped in cloth, and names a price.]`,
    choices: [
      { text: "[placeholder] Buy it (25 coin)", cond: { coinGte: 25 }, why: "You need 25 coin.",
        fx: [{ k: "coin", n: -25, exact: true }, { k: "roll", list: SHADY_POOL.map(x => ({ id: x.id, w: x.w, text: ITEMS[x.id].text, fx: [{ k: "item", id: x.id }] })) }] },
      { text: "[placeholder] Decline" }
    ] });
