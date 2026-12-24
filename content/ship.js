// The player's ship (a hub stub for now), the open sea (its boarding ambush list), and sailing hours between islands.
FS.ship({
  board: `You climb aboard your boat[if large], and it sits noticeably lower in the water[/if].`, leave: `You [pick]climb[|]hop[|]step[/pick] back down onto the dock.`,
  cast: `You cast off from [from], [pick]give the mana-engine a thump until it catches[|]coax the mana-engine into a steady hum[|]wake the mana-engine with a cough and a rattle[/pick], and point the bow toward [to].`, sleepHours: 8,
  desc: `Your skiff is small, weathered, and stubborn: a narrow wooden hull, a bunk under a striped canvas awning, and a locker that sticks in the damp. At the stern, the old mana-engine sits in its dented brass housing, humming to itself[if night] and glowing a soft blue through the vents[/if]; it rattles like it's about to fall apart any day now, but it hasn't yet. The tiller is worn smooth by hands from Pencreak.`,
  slots: [{ name: "Cargo hold", text: "[placeholder] Later: stored goods." }, { name: "Crew quarters", text: "[placeholder] Later: crew." }, { name: "Captain's cabin", text: "[placeholder] Later: your cabin, and whoever you bring to it." }]
});

FS.sea({ name: "At sea", desc: `Open water; [if night]the stars are out in their strange new places, and the wake glows faintly green behind you[else]the boat rises and falls on a long, lazy swell, and the sea is so clear you can see [pick]fish[|]a turtle[|]the shadow of something very big[/pick] far below[/if]. There is nothing else on the horizon in any direction.`,
  ambush: { chance: 0.3, list: [
    { enemy: "goblin_m", w: 2, escape: { text: "Outrun them", cond: { anyOf: [{ statGte: { grace: 36 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 5 }] } },
    { enemy: "goblin_f", w: 1, escape: { text: "Outrun them", cond: { anyOf: [{ statGte: { grace: 36 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 5 }] } },
    { enemy: "otter", w: 2, escape: { text: "Bluff them off", cond: { anyOf: [{ statGte: { charm: 36 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "charm", n: 5 }] } },
    { enemy: "fennec", w: 1, escape: { text: "Out-sail her", cond: { anyOf: [{ statGte: { wit: 36 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "wit", n: 5 }] } },
    { enemy: "seal_matron", w: 1, escape: { text: "Steer wide of the rock", cond: { anyOf: [{ statGte: { wit: 30 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "wit", n: 5 }] } },
    { enemy: "moray", w: 1, escape: { text: "Keep clear of the wreck-water", cond: { anyOf: [{ statGte: { grace: 36 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 5 }] } },
    { enemy: "walrus_bull", w: 1, escape: { text: "Row past his spit", cond: { anyOf: [{ statGte: { might: 36 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "might", n: 5 }] } },
    { enemy: "stormcaller_skua", w: 2, escape: { text: "Duck under the squall-line", cond: { anyOf: [{ statGte: { grace: 40 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 5 }] } },
    { enemy: "siren", w: 2, escape: { text: "Plug your ears and hold course", cond: { anyOf: [{ statGte: { will: 36 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "will", n: 5 }] } }
  ] } });

FS.seaHours({ "perryn-stangus": 6, "perryn-tsuzumi": 8, "perryn-scalefall": 12, "stangus-tsuzumi": 7, "stangus-scalefall": 10, "tsuzumi-scalefall": 9, "perryn-jungle": 14, "stangus-jungle": 12, "tsuzumi-jungle": 12, "scalefall-jungle": 10,
    // Zone skeleton islands (placeholder hours; any pair not listed sails in the default 8):
    "scalefall-cavalier_wreck": 3, "perryn-cavalier_wreck": 14, "perryn-desert": 16, "stangus-desert": 14, "tsuzumi-desert": 13, "scalefall-desert": 11, "jungle-desert": 8, "perryn-glacea": 18, "perryn-erdwyl": 16, "perryn-kirr_vashah": 20, "perryn-pencreak": 24 });

FS.relieveWhere("sea", "You find a corner of the boat and get your [hand] on yourself.");
