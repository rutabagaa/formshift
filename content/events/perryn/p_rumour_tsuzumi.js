// Discovery: sailor gossip that unlocks Tsuzumi Isle. Repeatable until you know (it drops out once found_tsuzumi is set). w: draw weight (default for a local event is 3), so it comes up early.
FS.event("p_rumour_tsuzumi", { r: "local", w: 8, at: "perryn", area: "southern_docks", cond: { notFlag: "found_tsuzumi" }, blurb: "Two sailors argue about an island.", title: "Sailors' Gossip", h: 1,
    text: `[placeholder: two sailors on the crates are arguing about an island a few miles east. One of them looks like he would tell it properly for the price of a drink.]`,
    choices: [   // the gossip costs coin (UNLOCK_COST in src/constants.js, shown on the button)
      { text: "[placeholder: buy them a round and hear it out]", fx: [{ k: "unlock", f: "found_tsuzumi", island: "tsuzumi" }], next: "p_rumour_tsuzumi_paid" },
      { text: "Leave them to it", decline: true }
    ] });
FS.scene("p_rumour_tsuzumi_paid", { text: `A pair of sailors are lounging on the crates by the water, comparing notes on the best places to drink, and it isn't long before one of them brings up an island a few miles out east. "Casino, proper beds, food brought right to you - best hospitality you'll find out here," he says, then pulls a face. "Bit weird, mind. The folk there." His friend nods along like that settles it; when you ask, they point you the right way easily enough.` });
