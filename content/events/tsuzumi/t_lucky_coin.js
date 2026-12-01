// Loot source for the Gambler's Coin (no longer sold). Placeholder text.
FS.event("t_lucky_coin", { r: "local", at: "tsuzumi", area: "veranda", once: true, blurb: "A worn coin on a cord, left on a table.", title: "A Lucky Coin", h: 1,
    text: `[placeholder: a worn coin on a cord sits on an empty parlour table, as if someone had taken it off to play and then forgotten it. The dealer does not look at it.]`,
    choices: [
      { text: "Take it", cond: { notItem: "gamblers_coin" }, fx: [{ k: "item", id: "gamblers_coin" }] },
      { text: "Leave it" }
    ] });
