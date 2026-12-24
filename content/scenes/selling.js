// Selling (src/trade.js). Any scene with a sell field gets a "Sell something" choice that opens this list (one line per item the vendor buys, with its price).
// sell: { mult?, kinds?: ["gear", "use", "loot", <item kind>], ids?: [item ids], cond? }. Placeholder text.
FS.scene("svc_sell", { gen: "sell", text: `The trader turns your things over one at a time and names a price for each.`, choices: [{ text: "Leave" }] });
FS.scene("svc_pawn", { sell: { mult: 1 }, text: `Behind the racks, a plank door opens on a narrow counter with a brass grille across it and a scale on the ledge. The pawnbroker sits behind it and doesn't ask where any of it came from. "Put it on the scale," the pawnbroker says.`, choices: [{ text: "Leave" }] });
FS.sceneChoice("svc_outfitter", { text: "\"Is there somewhere I can sell things?\"", next: "svc_pawn" });
