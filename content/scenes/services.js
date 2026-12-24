FS.scene("svc_healer", { text: `The healer keeps a canvas-roofed stall at the end of the raft, hung with bundles of drying herbs and smelling of vinegar and boiled roots. She looks up from her mortar when you duck in, and her eyes go over you from head to foot, quick and unsentimental. "Sit down," she says. "Tell me what hurts, or I'll find it myself."[if corrupt] Her gaze stops on you a moment longer than it needs to, and her face doesn't change.[/if]`,
    choices: [
      { text: "Buy a purging draught (20 coin)", cond: { coinGte: 20 }, why: "You need 20 coin.", fx: [{ k: "coin", n: -20 }, { k: "cleanse", n: 12 }, { k: "mental", n: 10 }, { k: "clearDrain" }], next: "svc_purge" },
      { text: "\"Can you take this curse off me?\"", cond: { anyOf: [{ hasCurse: true }, { hasKink: true }, { mutCard: true }, { extraChoices: "svc_uncurse" }] }, why: "The healer finds nothing on you to lift.", next: "svc_uncurse" },
      { text: "\"There's an itch I can't get rid of.\"", cond: { curse: "Hair Trigger" }, next: "svc_salt" },
      { text: "Leave" }
    ] });

FS.scene("svc_purge", { text: `The draught is brown and bitter, and it burns all the way down. A minute later you're sweating hard[if corrupt], and the sweat comes out faintly purple[/if]; when it finally stops, you feel cleaner than you have in days.` });

FS.scene("svc_uncurse", { text: `She goes over you without hurry: a hand on your wrist, a thumb under your jaw, a long look at something you can't see. Then she counts it off on her fingers. "I can take them one at a time, or all together."`, gen: "curseRemoval",
    choices: [{ text: "All of it (40 coin)", cond: { anyOf: [{ hasCurse: true }, { hasKink: true }], coinGte: 40 }, why: "You need 40 coin and at least one curse or kink.", fx: [{ k: "coin", n: -40 }, { k: "uncurseAll" }] }, { text: "Never mind" }] });

FS.scene("svc_tonics", { text: `The tonic stall is a counter of little bottles with hand-lettered labels, corked and sealed with coloured wax, lined up by colour. The tonic seller doesn't look up from topping off a funnel. Every bottle has its price scratched on a tag tied round its neck.`, gen: "dailyVial",
    choices: [
      { text: "Buy a grog bottle (4 coin)", cond: { coinGte: 4 }, why: "You need 4 coin.", fx: [{ k: "coin", n: -4 }, { k: "item", id: "grog_bottle" }], next: "svc_tonics" },
      { text: "Buy a cooling tonic to carry (8 coin)", cond: { coinGte: 8 }, why: "You need 8 coin.", fx: [{ k: "coin", n: -8 }, { k: "item", id: "cooling_tonic" }], next: "svc_tonics" },
      { text: "A clear-headed tonic (10 coin)", cond: { coinGte: 10 }, why: "You need 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "clearDrain" }], next: "svc_tonics" },
      { text: "Buy a healing ration (6 coin)", cond: { coinGte: 6 }, why: "You need 6 coin.", fx: [{ k: "coin", n: -6 }, { k: "item", id: "healing_ration" }], next: "svc_tonics" },
      { text: "A swelling salve (10 coin)", cond: { tag: "cock", coinGte: 10 }, why: "Needs a cock and 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "cock", n: 1.5 }], next: "svc_tonics" },
      { text: "A shrinking salve (10 coin)", cond: { tag: "cock", coinGte: 10 }, why: "Needs a cock and 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "cock", n: -1.5 }], next: "svc_tonics" },
      { text: "A rosy draught for the chest (10 coin)", cond: { coinGte: 10 }, why: "You need 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "bust", n: 1 }], next: "svc_tonics" },
      { text: "A pale draught for the chest (10 coin)", cond: { coinGte: 10, tag: "breasts" }, why: "Needs a chest to shrink and 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "bust", n: -1 }], next: "svc_tonics" },
      { text: "Deepening drops (10 coin)", cond: { coinGte: 10, tag: "pussy" }, why: "Needs a pussy and 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "pussy", n: 2 }], next: "svc_tonics" },
      { text: "Tightening drops (10 coin)", cond: { coinGte: 10, tag: "pussy" }, why: "Needs a pussy and 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "pussy", n: -2 }], next: "svc_tonics" },
      { text: "A plumping oil (10 coin)", cond: { coinGte: 10 }, why: "You need 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "ass", n: 1 }], next: "svc_tonics" },
      { text: "A warming tonic (10 coin)", cond: { coinGte: 10 }, why: "You need 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "libido", n: 10 }], next: "svc_tonics" },
      { text: "A cooling tonic (10 coin)", cond: { coinGte: 10 }, why: "You need 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "libido", n: -10 }], next: "svc_tonics" },
      { text: "A milky draught (20 coin)", cond: { coinGte: 20, tag: "breasts" }, why: "Needs a chest and 20 coin.", fx: [{ k: "coin", n: -20 }, { k: "curse", id: "lactation_placeholder" }], next: "svc_tonics" },
      { text: "A slimming oil (10 coin)", cond: { coinGte: 10 }, why: "You need 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "ass", n: -1 }], next: "svc_tonics" },
      { text: "Leave" }
    ] });

FS.scene("svc_bunk", { text: `You pay five coin for a bunk in a room with five other sailors. [if taur]The bunk is built for two legs, so you sleep curled on the floor beside it. [/if]Someone snores, and [pick]someone else is fucking quietly in the corner[|]someone else talks in their sleep about a girl in St. Angus[|]someone else keeps kicking the wall[/pick], but the room rocks gently on its stilts, and you sleep soundly anyway.`, fx: [{ k: "coin", n: -5 }, { k: "healFull" }, { k: "lust", n: -30 }, { k: "mental", n: 10 }] });

FS.scene("svc_ship", { text: `You crawl under the awning, pull the blanket up[if tailed], tuck your tail in[/if], and fall asleep to the sound of [pick]water against the hull[|]rigging creaking[|]birds arguing on the mast[/pick].`, fx: [{ k: "healFull" }, { k: "lust", n: -30 }, { k: "mental", n: 10 }] });

FS.scene("svc_loft", { text: `You pay three coin and climb up into the hay loft. It's warm, it smells of cattle and clover, and the hay gets absolutely everywhere, but you sleep well.`, fx: [{ k: "coin", n: -3 }, { k: "healFull" }, { k: "lust", n: -30 }, { k: "mental", n: 10 }] });

FS.scene("svc_room", { npc: "tanuki_porter", text: `[if likesmen]A chubby, cute tanuki porter in a green silk happi, his belly pushing the sash out in front of him,[else]A plump, pretty tanuki porter in a green silk happi tied tight across her chest,[/if] leads you down a corridor of glossy dark wood, past red and gold banners with Nuki's crest on them and painted scrolls of grinning tanuki with enormous balls. Your room has gold-leaf screens, a futon as thick as a mattress, and a bottle of [pick]sake[|]pear cider[/pick] on a lacquered tray that you didn't order. The porter takes a little longer than needed to turn down the bed, then bows on the way out. "Guests often find they want to stay longer. We have very good rates for that." The bed is so soft that you're asleep before you've decided whether to drink it.`, fx: [{ k: "coin", n: -10 }, { k: "healFull" }, { k: "lust", n: -30 }, { k: "mental", n: 10 }] });

FS.scene("svc_warm", { text: `You find a ledge where the rock is warm to the touch and [if scaled]stretch out flat on it, belly to the stone, the way your body has been asking you to all day. The heat soaks right through your scales, and you sleep like the dead, waking slow, heavy, and perfectly content[else]curl up against it. You sleep deeply, and you wake up sweaty and well rested[/if][if winged], with your wings spread out on the stone[/if].`, fx: [{ k: "healFull" }, { k: "lust", n: -20 }, { k: "mental", n: 8 }] });

// The seller line for the pig hex dispel: binding salt, bought here. The dispel itself is in the "lift a curse" list (healer, 120 coin plus one salt).
FS.scene("svc_salt", { text: `She doesn't need to look for long. She takes your chin in one hand, turns your head to the light, and lets go again. "That's a Grunt hex. They've been turning up all season." She reaches under the counter for a twist of grey paper. "Binding salt. You'll need a pinch to break it, and I sell it. The breaking costs extra."`,
    choices: [
      { text: "Buy a pinch of binding salt (60 coin)", cond: { coinGte: 60 }, why: "You need 60 coin.", fx: [{ k: "coin", n: -60 }, { k: "item", id: "binding_salt" }] },
      { text: "Leave" }
    ] });

// The Port Perryn gunsmith (placeholder NPC): sells gear and, for a fee, changes which card from its pool an item gives (gen "gearSkills").
FS.scene("svc_gunsmith", { text: `The gunsmith's shop is a lean-to wedged between two pilings, every hook and shelf hung with barrels, springs, brass fittings and oily rags. She looks over what you're carrying before she looks at you, and she takes her time about it. "Buying or tuning?"`, gen: "gearSkills",
    choices: [
      { text: "Buy a smith's hammer (25 coin)", cond: { coinGte: 25 }, why: "You need 25 coin.", fx: [{ k: "coin", n: -25 }, { k: "item", id: "hammer" }] },
      { text: "Buy a pistol (40 coin)", cond: { coinGte: 40 }, why: "You need 40 coin.", fx: [{ k: "coin", n: -40 }, { k: "item", id: "pistol" }] },
      { text: "Buy a warding charm (30 coin)", cond: { coinGte: 30 }, why: "You need 30 coin.", fx: [{ k: "coin", n: -30 }, { k: "item", id: "ward_charm" }] },
      { text: "Leave" }
    ] });
