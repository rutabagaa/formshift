// Discovery: a drunk sailor's rumour that unlocks St. Angus. Same pattern as p_rumour_tsuzumi.
FS.event("p_rumour_angus", { r: "local", w: 8, at: "perryn", area: "southern_docks", cond: { notFlag: "found_angus" }, blurb: "A drunk sailor grabs your sleeve.", title: "A Drunk Sailor's Rumour", h: 1,
    text: `[placeholder: a sailor who has plainly been drinking since morning grabs your sleeve. He knows a place to the south, and he would tell it properly for the price of another.]`,
    choices: [   // the gossip costs coin (UNLOCK_COST in src/constants.js, shown on the button)
      { text: "[placeholder: buy them a round and hear it out]", fx: [{ k: "unlock", f: "found_angus", island: "stangus" }], next: "p_rumour_angus_paid" },
      { text: "Leave them to it", decline: true }
    ] });
FS.scene("p_rumour_angus_paid", { text: `A sailor who has plainly been drinking since morning grabs you by the sleeve as you pass and won't let go. "You," he says, swaying. "You want to go to {{St. Angus}}. South of here, where the cattle barges go. Green," he says again, and shakes his head. "All green, and fields, and cream so thick you could stand a spoon in it. And the farmhands." He leans in, breathing grog. "Big. Every last one of them. Bigger every time I go." He dips a finger in his spilt grog and draws you the route across the tabletop, south and a little west, before he slides off his stool and goes to sleep where he lands.` });
