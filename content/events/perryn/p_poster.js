// The Crown's wanted poster: a fixed card in Crown ports (CROWN_PORTS) while you're wanted, i.e. your body has a Crown bounty AND still looks like the form on the poster
// (c.wantedAs.crown). Change enough (a TF, a swap) and the poster stops being you. Placeholder: Writer fills it in.
FS.event("p_poster", { r: "fixed", at: "perryn", area: "southern_docks", hours: { from: 0, to: 24 }, cond: { wanted: "crown" },
    blurb: "[placeholder: a fresh Crown poster on the noticeboard.]", title: "Wanted", h: 0,
    text: `[placeholder: a wanted poster for [wantedname]: a [race] much like you, [bounty] coin, by order of the Crown Maritime Company]`,
    choices: [{ text: "[placeholder: tear it down]", fx: [{ k: "bounty", f: "crown", n: 50 }], next: "poster_torn" }, { text: "Leave" }] });
FS.scene("poster_torn", { text: `[placeholder: you tear it down; someone saw]` });
