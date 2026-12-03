// The outfitter is a plain clothes shop (Phase B correction): no sidegrade or cursed gear is sold here. Those come from events and loot.
// The curio stall sells only the Small Iron Key, and only while a chastity belt is worn. Both buy (sell field, src/trade.js): the outfitter only gear.
FS.scene("svc_outfitter", { sell: { kinds: ["gear"], mult: 0.8 }, text: `[placeholder: a cramped outfitter's stall. Racks of ordinary shirts, skirts and coats, and one dress form with a corset laced on it. The outfitter eyes your frame before your coin. NPC name TBD]`,
    choices: [
      { text: "A sailor's jersey (12 coin)", cond: { coinGte: 12, notItem: "sailor_jersey" }, why: "You need 12 coin.", fx: [{ k: "coin", n: -12 }, { k: "item", id: "sailor_jersey" }] },
      { text: "A linen skirt (10 coin)", cond: { coinGte: 10, notItem: "linen_skirt" }, why: "You need 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "item", id: "linen_skirt" }] },
      { text: "Lace Corset (30 coin): Charm +10, Might -5, a slim fit only", cond: { coinGte: 30, notItem: "lace_corset" }, why: "You need 30 coin.", fx: [{ k: "coin", n: -30 }, { k: "item", id: "lace_corset" }] },
      { text: "Leave" }
    ] });
FS.scene("svc_curios", { sell: { mult: 0.9 }, text: `[placeholder: a curio stall wedged in beside the springs. Most of the stock is junk. The tanuki behind the counter will sell you a key, if you look like you need one.]`,
    choices: [
      { text: "The key to it (120 coin)", cond: { coinGte: 120, tag: "chaste", notItem: "chastity_key" }, ifUnmet: "hide", why: "You need 120 coin.", fx: [{ k: "coin", n: -120 }, { k: "item", id: "chastity_key" }] },
      { text: "Leave" }
    ] });
