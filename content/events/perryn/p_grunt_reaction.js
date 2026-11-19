// A local reacts to you wearing the pig pirate's parts: an otter deckhand hookup. Needs the hex flag AND the Hair Trigger curse, so it cannot fire after a dispel.
// Fires once. The name is the PIG_PIRATE_NAME constant (src/constants.js).
FS.event("p_grunt_reaction", { r: "unique", at: "perryn", area: "southern_docks", npc: "otter_deckhand", cond: { flag: "pig_hexed", curse: "Hair Trigger" }, blurb: "An otter deckhand buys you a drink.", title: "An Otter Deckhand", h: 2,
    text: `An otter deckhand buys you a grog at the dockside bar, then another, and his knee keeps finding yours under the table. When he nods at the door, you go. He pulls you up a ladder into a net loft over the water and kisses you hard against a pile of rope, all whiskers and damp fur.
[x]His hand slides down the front of your trousers and stops. He pulls back and sniffs. Then he tugs your waistband open and stares down at the stubby chode, the steel ring through the tip, the fat sweaty balls.
"That's Grunt's," he says. "That's ${PIG_PIRATE_NAME}'s cock. I'd know that ring anywhere."
He snorts, then laughs, then gets a hand around it anyway. "Gross. Smells like him too." He gives it one stroke. That's all it takes. You jerk and come all over his fingers before he's even got a proper grip.
He holds up his hand, dripping, and looks at you. "Yeah. That's his, all right."[|]He gets a hand down your trousers, stops, and sniffs. "That's ${PIG_PIRATE_NAME}'s," he says. "I'd know that smell anywhere." He laughs and keeps going anyway, and you're done before he's even got a proper grip. "Yeah. That's his, all right."[/x]
He wipes his hand on the ropes and climbs back down the ladder, still laughing.`,
    choices: [
      { text: "Continue", fx: [{ k: "lust", n: -100 }] }
    ] });
