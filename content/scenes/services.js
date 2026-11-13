FS.scene("svc_healer", { text: `[placeholder: the healer looks you over. NPC name TBD]`,
    choices: [
      { text: "Pay 20 coin for a purging draught", cond: { coinGte: 20 }, why: "You need 20 coin.", fx: [{ k: "coin", n: -20 }, { k: "cleanse", n: 12 }, { k: "mental", n: 10 }], next: "svc_purge" },
      { text: "Ask the healer to lift a curse or a kink", cond: { anyOf: [{ hasCurse: true }, { hasKink: true }] }, why: "You carry no curses or kinks.", next: "svc_uncurse" },
      { text: "Leave" }
    ] });

FS.scene("svc_purge", { text: `[placeholder: you drink the draught. It is bitter and it works]` });

FS.scene("svc_uncurse", { text: `[placeholder: the healer names a price for each curse. A Demon's Brand costs extra]`, gen: "curseRemoval",
    choices: [{ text: "Purge them all (40 coin)", cond: { anyOf: [{ hasCurse: true }, { hasKink: true }], coinGte: 40 }, why: "You need 40 coin and at least one curse or kink.", fx: [{ k: "coin", n: -40 }, { k: "uncurseAll" }] }, { text: "Never mind" }] });

FS.scene("svc_tonics", { text: `[placeholder: the tonic stall sells bottles that make parts grow or shrink. 10 coin each. NPC name TBD]`,
    choices: [
      { text: "Swell your cock (+1.5 in, 10 coin)", cond: { tag: "cock", coinGte: 10 }, why: "Needs a cock and 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "cock", n: 1.5 }] },
      { text: "Shrink your cock (-1.5 in, 10 coin)", cond: { tag: "cock", coinGte: 10 }, why: "Needs a cock and 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "cock", n: -1.5 }] },
      { text: "Bust-up (+1 cup, 10 coin)", cond: { coinGte: 10 }, why: "You need 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "bust", n: 1 }] },
      { text: "Bust-down (-1 cup, 10 coin)", cond: { coinGte: 10, tag: "breasts" }, why: "Needs a chest to shrink and 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "bust", n: -1 }] },
      { text: "Deepening drops (+2 in, 10 coin)", cond: { coinGte: 10, tag: "pussy" }, why: "Needs a pussy and 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "pussy", n: 2 }] },
      { text: "Tightening drops (-2 in, 10 coin)", cond: { coinGte: 10, tag: "pussy" }, why: "Needs a pussy and 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "pussy", n: -2 }] },
      { text: "Ass-up (+1, 10 coin)", cond: { coinGte: 10 }, why: "You need 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "ass", n: 1 }] },
      { text: "Libido tonic (+10 Libido, 10 coin)", cond: { coinGte: 10 }, why: "You need 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "libido", n: 10 }] },
      { text: "Cooling tonic (-10 Libido, 10 coin)", cond: { coinGte: 10 }, why: "You need 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "libido", n: -10 }] },
      { text: "Ass-down (-1, 10 coin)", cond: { coinGte: 10 }, why: "You need 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "ass", n: -1 }] },
      { text: "Leave" }
    ] });

FS.scene("svc_bunk", { text: `[placeholder: you rent a bunk and sleep]`, fx: [{ k: "coin", n: -5 }, { k: "healFull" }, { k: "lust", n: -30 }, { k: "mental", n: 10 }] });

FS.scene("svc_ship", { text: `[placeholder: you sleep in your bunk aboard your ship]`, fx: [{ k: "healFull" }, { k: "lust", n: -30 }, { k: "mental", n: 10 }] });

FS.scene("svc_loft", { text: `[placeholder: you sleep in a hay loft]`, fx: [{ k: "coin", n: -3 }, { k: "healFull" }, { k: "lust", n: -30 }, { k: "mental", n: 10 }] });

FS.scene("svc_room", { text: `[placeholder: you sleep in a room at the resort]`, fx: [{ k: "coin", n: -10 }, { k: "healFull" }, { k: "lust", n: -30 }, { k: "mental", n: 10 }] });

FS.scene("svc_warm", { text: `[placeholder: you sleep against the warm stone]`, fx: [{ k: "healFull" }, { k: "lust", n: -20 }, { k: "mental", n: 8 }] });
