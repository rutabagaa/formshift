// Meeting Marrow (fishery forewoman). No way to lose her here (she holds the fishery work).
FS.event("meet_marrow", { r: "local", at: "perryn", area: "fishery", meets: "marrow", npc: "marrow", h: 2,
    blurb: "Someone is shouting for an extra pair of hands.", title: "All Hands on the Nets",
    text: `(placeholder) A big seal woman is bellowing for help: a net has come in too heavy for her crew.`,
    choices: [
      { text: "Grab a rope and haul.", fx: [{ k: "unlockNpc", id: "marrow" }], next: "meet_marrow_ok" },
      { text: "Not today." } ] });
FS.scene("meet_marrow_ok", { text: `(placeholder) The net comes in. She slaps your back hard enough to bruise and says there's work here if you want it.` });
