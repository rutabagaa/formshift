// Discovery: a drunk sailor's rumour that unlocks St. Angus. Same pattern as p_rumour_tsuzumi.
FS.event("p_rumour_angus", { r: "local", w: 8, at: "perryn", area: "southern_docks", cond: { notFlag: "found_angus" }, blurb: "A drunk sailor grabs your sleeve.", title: "A Drunk Sailor's Rumour", h: 1,
    text: `[placeholder: a drunk sailor grabs your sleeve and tells you, at length, about green farmland to the south where the cattle barges go, {{St. Angus}}, and what the farmhands there are like. He draws the route on the table in spilled grog]`,
    fx: [{ k: "unlock", f: "found_angus", island: "stangus" }] });
