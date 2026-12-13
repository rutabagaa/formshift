FS.event("c_odd_job", { r: "local", at: "perryn", area: "underdock", blurb: "Someone needs a hand with a job.", title: "Odd Job", h: 3, text: `[pick]A harried-looking trader[|]Somebody with a cart full of crates[|]A sweating porter[/pick] is short a pair of hands, and stops you to ask whether you want a few hours' work: a cart to unload, a stack of crates to shift, some running back and forth. The pay isn't bad.`,
    choices: [
      { text: "Haul and lift", check: { stat: "might", dc: 60 }, pass: { text: `You put your back into it, and by the end the cart is empty and the crates are stacked as neat as you like. Your employer for the afternoon counts out your pay with a nod of real respect, and a little extra on top.`, fx: [{ k: "coin", n: 10 }, { k: "stat", s: "might", n: 5 }] }, fail: { text: `Halfway through, a crate slips, and you catch it badly and bark your shin on the corner. You finish the job, more or less, and get paid for about what you managed.`, fx: [{ k: "coin", n: 3 }, { k: "hp", n: -3 }] } },
      { text: "Run errands", fx: [{ k: "coin", n: 5 }] },
      { text: "Walk away" }
    ] });
