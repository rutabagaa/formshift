// The Herd Bull before you have beaten a cowgirl: he watches, nothing more. After (flag beat_cowgirl) s_bull_guard and the ambush lists bring him in hostile.
FS.event("s_bull_watch", { r: "local", at: "stangus", area: "farmlands", cond: { notFlag: "beat_cowgirl" }, blurb: "A big bull watches over the paddock.", title: "The Herd Bull", h: 1,
    text: `[placeholder: a huge black bull leans on the paddock gate, chewing, watching his cows. He looks at you once, decides you're nothing to worry about, and goes back to watching them.]`,
    choices: [{ text: "Keep your distance" }] });
