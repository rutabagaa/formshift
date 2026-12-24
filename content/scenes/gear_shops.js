// The outfitter is a plain clothes shop (Phase B correction): no sidegrade or cursed gear is sold here. Those come from events and loot.
// The curio stall sells only the Small Iron Key, and only while a chastity belt is worn. Both buy (sell field, src/trade.js): the outfitter only gear.
FS.scene("svc_outfitter", { sell: { kinds: ["gear"], mult: 0.8 }, text: `The outfitter's stall is a cramped nook of racks and hooks: shirts, skirts and coats in plain, hard-wearing cloth, and one dress form at the back with a corset laced on it. The outfitter looks over your frame before looking at your coin.[if large] A longer tape comes down off its hook.[/if][if tiny] A short stool comes out from under the counter.[/if][if taur] The outfitter's eyes go down the length of you, and a drawer of different patterns slides open.[/if] "Something plain," the outfitter says, "or something with a bit of lace?"`,
    choices: [
      { text: "A sailor's jersey (12 coin)", cond: { coinGte: 12, notItem: "sailor_jersey" }, why: "You need 12 coin.", fx: [{ k: "coin", n: -12 }, { k: "item", id: "sailor_jersey" }] },
      { text: "A linen skirt (10 coin)", cond: { coinGte: 10, notItem: "linen_skirt" }, why: "You need 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "item", id: "linen_skirt" }] },
      { text: "Lace Corset (30 coin): Charm +10, Might -5, a slim fit only", cond: { coinGte: 30, notItem: "lace_corset" }, why: "You need 30 coin.", fx: [{ k: "coin", n: -30 }, { k: "item", id: "lace_corset" }] },
      { text: "Leave" }
    ] });
FS.scene("svc_curios", { sell: { mult: 0.9 }, text: `A curio stall is wedged in beside the hot springs, its shelves crowded with chipped lacquerware, odd keys, and things in jars. Most of it's junk. The tanuki behind the counter watches you browse with half an eye.[if chaste] The tanuki's gaze drops to your hips, and when you look back, a small iron key is already sitting on the counter.[/if]`,
    choices: [
      { text: "The key to it (120 coin)", cond: { coinGte: 120, tag: "chaste", notItem: "chastity_key" }, ifUnmet: "hide", why: "You need 120 coin.", fx: [{ k: "coin", n: -120 }, { k: "item", id: "chastity_key" }] },
      { text: "Leave" }
    ] });
