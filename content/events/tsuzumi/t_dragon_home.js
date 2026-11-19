// WIP: the dragon Ormund, a guest at Tsuzumi Isle, tells you the way to Scalefall (his homeland). Unlocks Scalefall (flag scalefall_open). Needs you to have caught his notice (flag dragon_noticed, from t_dragon). To be written properly.
FS.event("t_dragon_home", { r: "local", w: 5, at: "tsuzumi", area: "veranda", cond: { flag: "dragon_noticed", notFlag: "scalefall_open" }, blurb: "Ormund is out on the veranda.", title: "[WIP] Ormund Talks of Home", h: 1,
    text: `[WIP placeholder: the dragon Ormund, on the veranda, talks about the black beaches and warm stone of Scalefall, and tells you how to find it. This event is a stub and will be rewritten]`,
    fx: [{ k: "unlock", f: "scalefall_open", island: "scalefall" }] });
