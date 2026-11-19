// Discovery (one of two ways): from the roost you can see a huge jungle island on the horizon. Unlocks (Jungle Isle). The other way is the sea event sea_jungle_smoke.
FS.event("f_jungle_view", { r: "local", w: 4, at: "scalefall", area: "roost", cond: { notFlag: "found_jungle" }, blurb: "A high ledge with a long view.", title: "Green on the Horizon", h: 1,
    text: `[placeholder: from the highest ledge of the roost you can see a line of green to the far south, enormous, wrapped in cloud. The dragons call it by a name you cannot say yet]`,
    fx: [{ k: "unlock", f: "found_jungle", island: "jungle" }] });
