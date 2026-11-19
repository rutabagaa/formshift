// Discovery (one of two ways): at sea, you glimpse a huge green island. Unlocks (Jungle Isle). The other way is f_jungle_view on Scalefall.
FS.event("sea_jungle_smoke", { r: "local", w: 3, at: "sea", cond: { notFlag: "found_jungle" }, blurb: "A green smudge on the horizon.", title: "A Green Smudge on the Horizon", h: 1,
    text: `[placeholder: a bank of green rises out of the haze far off your course, too big to be one of the islands you know. Birds you do not recognise cross the water]`,
    fx: [{ k: "unlock", f: "found_jungle", island: "jungle" }] });
