// Meeting Tam (otter_deckhand): unlocks him on the sidebar. No way to lose him here (he holds Tam's fund).
FS.event("meet_tam", { r: "local", at: "perryn", area: "southern_docks", time: ["morning", "afternoon"], meets: "otter_deckhand", npc: "otter_deckhand", h: 1,
    blurb: "An otter sailor is struggling with a crate.", title: "A Crate Too Many",
    text: `(placeholder) An otterfolk sailor is wrestling a crate up a gangplank, swearing at it like it owes him money.`,
    choices: [
      { text: "Lend a hand.", fx: [{ k: "unlockNpc", id: "otter_deckhand" }], next: "meet_tam_ok" },
      { text: "Walk on." } ] });
FS.scene("meet_tam_ok", { text: `(placeholder) Between you, the crate goes up. He grins, wipes his paws on his trousers and says he owes you a drink.` });
