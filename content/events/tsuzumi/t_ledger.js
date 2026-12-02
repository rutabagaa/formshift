FS.event("t_ledger", { r: "unique", at: "tsuzumi", area: "veranda", npc: "nuki", blurb: "The host has a guest book.", title: "The Guest Book", h: 1,
    cond: { notNamed: "nuki", notFlag: "nuki_guest" },
    text: `[Npcname] sits at a low table with a heavy guest book open in front of him, a brush already wet. He looks you over, slow, and his grin widens.
"Well, well! A new name for the book. Always a pleasure." He taps the page. "Nuki, my friend: host of this little island, and keeper of the book. If you'd be so kind?"
He writes your name in a careful, looping hand, blots it once, and then leans back in his seat, almost to the degree that you think he'd tip over. He slides a little purse across the table.
"Oho! There. You're on the list. A small welcome, for a new guest, kehehe~"`, fx: [{ k: "learnName", npc: "nuki" }, { k: "flag", f: "nuki_guest" }, { k: "coin", n: 20 }] });
