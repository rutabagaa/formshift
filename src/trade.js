// ---------------------------------------------------------------- src/trade.js: selling items to vendors (docs/FORMATS.md "Selling")
// Item value: item field `value` (0 or noSell: true = can't be sold), else the lowest price any shop choice charges for it (coin fx + item fx on one choice),
// else by `rarity` (ITEM_RARITY_VALUE; gear counts one step up). A vendor sells you nothing new: it BUYS. Give its scene a `sell` field:
//   sell: { mult?: 1, kinds?: ["gear", "use", "loot", <item kind>], ids?: [item ids], cond? }   (kinds: item field `kind`, else gear (equip) / use (use or card) / loot)
// and the scene gets a "Sell something" choice that opens the generic sell list (scene svc_sell, content/scenes/selling.js). Price: value x SELL_RATE x mult, at least 1.
const SELL_RATE = 0.5, ITEM_RARITY_VALUE = { common: 6, uncommon: 16, rare: 40, unique: 90 }, RARITY_STEP = ["common", "uncommon", "rare", "unique"];
let SHOP_PRICES = null;
function shopPrices() {
  if (SHOP_PRICES) return SHOP_PRICES; SHOP_PRICES = {};
  const scan = ch => { const fx = ch.fx || [], cost = fx.filter(f => f.k === "coin" && f.n < 0).reduce((s, f) => s - f.n, 0);
    if (cost) fx.filter(f => f.k === "item" && (f.n == null || f.n > 0) && ITEMS[f.id]).forEach(f => { SHOP_PRICES[f.id] = Math.min(SHOP_PRICES[f.id] || Infinity, cost); }); };
  Object.keys(SCENES).forEach(id => (SCENES[id].choices || []).forEach(scan)); Object.keys(SCENE_CHOICES).forEach(id => SCENE_CHOICES[id].forEach(scan));
  return SHOP_PRICES;
}
const itemKind = id => { const I = ITEMS[id]; return I.kind || (I.equip ? "gear" : I.use || I.card ? "use" : "loot"); };
function itemValue(id) {
  const I = ITEMS[id]; if (!I || I.noSell) return 0;
  if (state && state.itemValues && state.itemValues[id] != null) return state.itemValues[id];   // a value rolled for this run (the Shady Deal, fx dealRoll value)
  if (typeof I.value === "number") return I.value;
  if (shopPrices()[id]) return shopPrices()[id];
  const r = RARITY_STEP.indexOf(I.rarity || "common") + (I.equip ? 1 : 0); return ITEM_RARITY_VALUE[RARITY_STEP[Math.min(r, RARITY_STEP.length - 1)]];
}
const vendorBuys = (V, id) => !!V && itemValue(id) > 0 && (!V.ids || V.ids.includes(id)) && (!V.kinds || V.kinds.includes(itemKind(id)));
const sellPrice = (V, id) => Math.max(1, Math.floor(itemValue(id) * SELL_RATE * ((V && V.mult) || 1)));
const sellVendor = () => { const s = state.sellAt && SCENES[state.sellAt]; return s && s.sell ? s.sell : null; };
// what you could sell here: consumables / loot (p.items) and gear you are not wearing (p.gear, one line per item id)
function sellables(V) {
  const p = state.player, out = [];
  Object.keys(p.items || {}).forEach(id => { if (p.items[id] > 0 && ITEMS[id] && vendorBuys(V, id)) out.push(id); });
  [...new Set((p.gear || []).filter(g => !g.on).map(g => g.id))].forEach(id => { if (vendorBuys(V, id) && !out.includes(id)) out.push(id); });
  return out;
}
function sellItem(id) {
  const p = state.player, V = sellVendor(); if (!vendorBuys(V, id)) return false; const price = sellPrice(V, id);
  if ((p.items || {})[id] > 0) p.items[id]--;
  else { const i = (p.gear || []).findIndex(g => g.id === id && !g.on); if (i < 0) return false; p.gear.splice(i, 1); }
  p.coin += price; log(`*Sold: ${ITEMS[id].name} (+${price} coin).*`); return true;
}
// the generated choices: the vendor scene's "Sell something" (sell field) and the list itself (gen: "sell")
function sellChoices(s) {
  const out = [];
  if (s.sell && (!s.sell.cond || checkCond(s.sell.cond))) out.push({ text: "Sell something", fx: [{ k: "sellAt", scene: s._id }], next: "svc_sell" });
  if (s.gen === "sell") { const V = sellVendor(), from = state.sellAt;
    sellables(V).forEach(id => { const n = (state.player.items || {})[id] || (state.player.gear || []).filter(g => g.id === id && !g.on).length;
      out.push({ text: `Sell ${ITEMS[id].name}${n > 1 ? " (" + n + ")" : ""}: ${sellPrice(V, id)} coin`, fx: [{ k: "sell", id }], next: "svc_sell" }); });
    if (from && SCENES[from]) out.push({ text: "Back", next: from }); }
  return out;
}
