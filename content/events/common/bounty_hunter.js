// A bounty hunter finds you: only while the Crown wants you (and you still look like your poster), only ashore in a remote (non-urban) zone.
// The hunter is rolled when the scene opens (fx hunter meet); enemy content/enemies/bounty_hunter.js. Bigger bounties make them likelier (boost). Placeholder prose.
FS.event("bounty_hunter", { r: "common", h: 1, cooldown: 36, cond: { wanted: "crown", remote: true },
    boost: [{ cond: { bountyGte: 300 }, mult: 2 }, { cond: { bountyGte: 800 }, mult: 2 }],
    blurb: "Someone has been following your tracks.", title: "A Hunter on Your Trail",
    text: `[placeholder: someone steps out ahead of you, poster in hand, and compares it to your face]`, fx: [{ k: "hunter", act: "meet" }],
    choices: [
      { text: "Fight", fx: [{ k: "hunter", act: "fight" }] },
      { text: "[placeholder] Pay them to look the other way (part of your bounty)", cond: { hunterPay: true }, why: "You can't cover their price.",
        fx: [{ k: "hunter", act: "pay" }], next: "bounty_hunter_paid" },
      { text: "[placeholder] Insist you're someone else", check: { stat: "charm", dc: 60 },
        pass: { text: `[placeholder: they squint, look at the poster again, and let you go]`, fx: [{ k: "hunter", act: "gone" }], xp: 4 },
        fail: { text: `[placeholder: they don't buy it]`, fx: [{ k: "hunter", act: "fight" }] } }
    ] });
FS.scene("bounty_hunter_paid", { text: `[placeholder: they pocket the coin and walk off, whistling; the poster stays up]` });
