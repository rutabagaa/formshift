// Already-named path for t_ledger (you heard the name from Krayne or t_greet first). Same gift and flag; no self-introduction.
FS.event("t_ledger_known", { r: "unique", at: "tsuzumi", area: "veranda", npc: "nuki", blurb: "The host has a guest book.", title: "The Guest Book", h: 1,
    cond: { named: "nuki", notFlag: "nuki_guest" },
    text: `[Npcname] looks up from the guest book, and his grin widens.
"Well, well! A pleasure, my friend. Let's have you in the book." He writes your name in a careful, looping hand, then leans back in his seat, almost to the degree that you think he'd tip over, and slides a little purse across the table. "Oho! There. You're on the list, kehehe~"`, fx: [{ k: "flag", f: "nuki_guest" }, { k: "coin", n: 20 }] });
