// The player's ship (a hub stub for now), the open sea (its boarding ambush list), and sailing hours between islands.
FS.ship({
  board: `[placeholder: you go aboard your ship]`, leave: `[placeholder: you go back down to the dock]`,
  cast: `[placeholder: you cast off from [from] and set a course for [to]]`, sleepHours: 8,
  desc: `[placeholder: describe your ship, a small boat with a bunk, a lamp and a locker]`,
  slots: [{ name: "Cargo hold", text: "[placeholder] Later: stored goods." }, { name: "Crew quarters", text: "[placeholder] Later: crew." }, { name: "Captain's cabin", text: "[placeholder] Later: your cabin, and whoever you bring to it." }]
});

FS.sea({ name: "At sea", desc: `[placeholder: open water]`,
  ambush: { chance: 0.3, list: [
    { enemy: "goblin_m", w: 2, escape: { text: "Outrun them (Grace 6+)", cond: { anyOf: [{ statGte: { grace: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 1 }] } },
    { enemy: "goblin_f", w: 1, escape: { text: "Outrun them (Grace 6+)", cond: { anyOf: [{ statGte: { grace: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 1 }] } },
    { enemy: "otter", w: 2, escape: { text: "Bluff them off (Charm 6+)", cond: { anyOf: [{ statGte: { charm: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "charm", n: 1 }] } },
    { enemy: "fennec", w: 1, escape: { text: "Out-sail her (Wit 6+)", cond: { anyOf: [{ statGte: { wit: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "wit", n: 1 }] } }
  ] } });

FS.seaHours({ "perryn-stangus": 6, "perryn-tsuzumi": 8, "perryn-scalefall": 12, "stangus-tsuzumi": 7, "stangus-scalefall": 10, "tsuzumi-scalefall": 9, "perryn-jungle": 14, "stangus-jungle": 12, "tsuzumi-jungle": 12, "scalefall-jungle": 10 });

FS.relieveWhere("sea", "You find a corner of the boat and get your hand on yourself.");
