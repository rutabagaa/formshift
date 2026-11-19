// Discovery: sailor gossip that unlocks Tsuzumi Isle. Repeatable until you know (it drops out once found_tsuzumi is set). w: draw weight (default for a local event is 3), so it comes up early.
FS.event("p_rumour_tsuzumi", { r: "local", w: 8, at: "perryn", area: "southern_docks", cond: { notFlag: "found_tsuzumi" }, blurb: "Two sailors argue about an island.", title: "Sailors' Gossip", h: 1,
    text: `[placeholder: two sailors on the docks argue about a resort island to the east, run by a spirit with a casino, where the lanterns never go out. One of them tells you which way to sail]`,
    fx: [{ k: "unlock", f: "found_tsuzumi", island: "tsuzumi" }] });
