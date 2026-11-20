FS.event("p_market", { r: "fixed", at: "perryn", area: "southern_docks", hours: { from: 18, to: 24 }, blurb: "Lantern stalls open along the docks.", title: "Lantern Market", h: 2, text: `After dark, the stallholders come out along the docks and hang their lanterns from poles and railings, until the whole waterfront is strung with little lights, every one of them doubled in the water. There are trays of polished sea-glass charms, bottles of grog stacked in crates, and parcels of rations wrapped in oilcloth, and [pick]an old otter frying fish in a pan the size of a cartwheel[|]a seal-woman haggling over a single charm as if her life hangs on it[|]somebody playing a fiddle, badly, at the far end[/pick]. It smells of fried fish and lamp oil, and it's loud, and warm, and busy.`,
    choices: [
      { text: "Buy a sea-glass charm (12 coin)", cond: { coinGte: 12, notItem: "sea_charm" }, why: "You need 12 coin and no charm yet.", fx: [{ k: "coin", n: -12 }, { k: "item", id: "sea_charm" }] },
      { text: "Buy a grog bottle (4 coin)", cond: { coinGte: 4 }, why: "You need 4 coin.", fx: [{ k: "coin", n: -4 }, { k: "item", id: "grog_bottle" }] },
      { text: "Buy a healing ration (6 coin)", cond: { coinGte: 6 }, why: "You need 6 coin.", fx: [{ k: "coin", n: -6 }, { k: "item", id: "healing_ration" }] },
      { text: "Browse", fx: [{ k: "mental", n: 1 }] }
    ] });
