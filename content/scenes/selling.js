// Selling (src/trade.js). Any scene with a sell field gets a "Sell something" choice that opens this list (one line per item the vendor buys, with its price).
// sell: { mult?, kinds?: ["gear", "use", "loot", <item kind>], ids?: [item ids], cond? }. Placeholder text.
FS.scene("svc_sell", { gen: "sell", text: `[placeholder: the trader turns your things over, one by one, and names a price for each]`, choices: [{ text: "Leave" }] });
FS.scene("svc_pawn", { sell: { mult: 1 }, text: `[placeholder: a pawn counter at the back of the outfitter's, behind a grille. The pawnbroker buys anything and asks nothing.]`, choices: [{ text: "Leave" }] });
FS.sceneChoice("svc_outfitter", { text: "[placeholder] Ask about the pawn counter", next: "svc_pawn" });
