// Gear shops (Phase B). Prices are placeholders: gear is a sidegrade (a stat up, another down, or a card), so none of it is a must-buy.
FS.scene("svc_outfitter", { text: `[placeholder: a cramped outfitter's stall, racks of vests and gloves and one dress form with a corset laced on it. The outfitter eyes your frame before your coin. NPC name TBD]`,
    choices: [
      { text: "Pickpocket's Gloves (25 coin): Grace +1, Might -1", cond: { coinGte: 25, notItem: "pickpocket_gloves" }, why: "You need 25 coin (and only want one pair).", fx: [{ k: "coin", n: -25 }, { k: "item", id: "pickpocket_gloves" }] },
      { text: "Brigandine Vest (40 coin): Might +1, Grace -1, a little block", cond: { coinGte: 40, notItem: "brigandine" }, why: "You need 40 coin.", fx: [{ k: "coin", n: -40 }, { k: "item", id: "brigandine" }] },
      { text: "Gambler's Coin (35 coin): Luck +2, Will -1", cond: { coinGte: 35, notItem: "gamblers_coin" }, why: "You need 35 coin.", fx: [{ k: "coin", n: -35 }, { k: "item", id: "gamblers_coin" }] },
      { text: "Scholar's Spectacles (30 coin): Wit +2, Charm -1", cond: { coinGte: 30, notItem: "scholars_spectacles" }, why: "You need 30 coin.", fx: [{ k: "coin", n: -30 }, { k: "item", id: "scholars_spectacles" }] },
      { text: "Parrying Dagger (25 coin): a Parry card, Grace +1, Might -1", cond: { coinGte: 25, notItem: "parrying_dagger" }, why: "You need 25 coin.", fx: [{ k: "coin", n: -25 }, { k: "item", id: "parrying_dagger" }] },
      { text: "Lace Corset (30 coin): Charm +2, Might -1, a slim fit only", cond: { coinGte: 30, notItem: "lace_corset" }, why: "You need 30 coin.", fx: [{ k: "coin", n: -30 }, { k: "item", id: "lace_corset" }] },
      { text: "Leave" }
    ] });
FS.scene("svc_curios", { text: `[placeholder: a curio stall wedged in beside the springs. Everything here is "a novelty", and the tanuki behind the counter smiles a little too long when you pick something up. NPC name TBD]`,
    choices: [
      { text: "A chastity belt, \"a novelty\" (30 coin)", cond: { coinGte: 30, notItem: "chastity_belt" }, why: "You need 30 coin.", fx: [{ k: "coin", n: -30 }, { k: "item", id: "chastity_belt" }] },
      { text: "The key to it (120 coin)", cond: { coinGte: 120, tag: "chaste", notItem: "chastity_key" }, ifUnmet: "hide", why: "You need 120 coin.", fx: [{ k: "coin", n: -120 }, { k: "item", id: "chastity_key" }] },
      { text: "A handler's collar (15 coin)", cond: { coinGte: 15, notItem: "handlers_collar" }, why: "You need 15 coin.", fx: [{ k: "coin", n: -15 }, { k: "item", id: "handlers_collar" }] },
      { text: "Leave" }
    ] });
