// Meeting Tam (otter_deckhand): unlocks him on the sidebar. No way to lose him here (he holds Tam's fund).
FS.event("meet_tam", { r: "local", at: "perryn", area: "southern_docks", time: ["morning", "afternoon"], meets: "otter_deckhand", npc: "otter_deckhand", h: 1,
    blurb: "An otter sailor is struggling with a crate.", title: "A Crate Too Many",
    text: `An otter-person in a sleeveless vest is wrestling a crate up a gangplank, tail braced against the rail, swearing at it like it owes him money. The crate is winning. It tips, he staggers, and for a moment it looks as if the pair of them are going into the harbour together.`,
    choices: [
      { text: "Lend a hand.", fx: [{ k: "unlockNpc", id: "otter_deckhand" }], next: "meet_tam_ok" },
      { text: "Walk on." } ] });
FS.scene("meet_tam_ok", { fx: [{ k: "learnName", npc: "otter_deckhand" }], text: `You grab the other end, and between you, the crate goes up the plank and onto the deck with a thump. He wipes his paws on his trousers and grins at you, a bit out of breath. "Cheers, mate. Thought I'd lost that one." He holds out a paw. "Tam. Deckhand, whenever anybody's paying." [if wants]He doesn't let go straight away, and gives you a good long look up and down while he's at it. [/if]"I owe you a drink. Find me on Market Street of an evening, and I'll stand you one."` });
