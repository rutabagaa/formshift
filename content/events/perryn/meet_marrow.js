// Meeting Marrow (fishery forewoman). No way to lose her here (she holds the fishery work).
FS.event("meet_marrow", { r: "local", at: "perryn", area: "fishery", meets: "marrow", npc: "marrow", h: 2,
    blurb: "Someone is shouting for an extra pair of hands.", title: "All Hands on the Nets",
    text: `A big seal-woman is standing at the end of the Fishery boardwalk with her feet planted and both arms hauling on a net line, bellowing at her crew. The net has come up far too heavy, it's dragging the boat over on its side, and two of the crew have already gone in the water. "Don't just stand there gawping," she roars, without looking round. "Grab a rope!"`,
    choices: [
      { text: "Grab a rope and haul.", fx: [{ k: "unlockNpc", id: "marrow" }], next: "meet_marrow_ok" },
      { text: "Not today." } ] });
FS.scene("meet_marrow_ok", { text: `You get your [hands] on the line and lean back with everything you've got, and between you and the seal-woman and a great deal of swearing, the net comes up over the side and spills its catch across the boards in a slithering silver heap. The crew whoop. She claps you on the back hard enough to bruise. "Marrow. I run the tables here." She looks you over, pleased[if slow], and her eyes linger on your heavy, rolling gait with something like approval[/if]. "You've a decent pull on you. There's work here any day you want it, and the pay's honest, and you won't find that everywhere in this town."`, fx: [{ k: "learnName", npc: "marrow" }, { k: "xp", n: 5, key: "meet_marrow_haul", why: "hauled in Marrow's net" }] });
