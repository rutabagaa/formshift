// Notice-board rumours (Phase D). FS.rumour(id, { title, text, at, cond, fx, lead, until }): `title` is the line on the board, `text` is shown when you read it, `at` an island id (omit for any),
// `cond` when it is posted, `fx` what reading does (discover a landmark, set a flag, ...), `lead` a line kept under Leads on the map until `until` (a cond) holds. Unread ones are posted a few at a time each day.
// Placeholder text: Writer fills it in.
FS.rumour("r_cistern", { at: "perryn", title: "Scrawl: \"WATER GOES DOWN\"", text: `[placeholder: a note scratched in the board: if you go down under the bridge and lift a loose plank, there is a stair to somewhere dry.]`,
  fx: [{ k: "discover", area: "old_cistern", island: "perryn" }], lead: `[placeholder] Someone says there is a stair down under the bridge.`, until: { found: "perryn:old_cistern" } });
FS.rumour("r_lamp", { at: "perryn", title: "Notice: lamp-keeper wanted", text: `[placeholder: the old harbour lamp needs a keeper. Ask at the Fishery. Pay in fish.]`,
  fx: [{ k: "discover", area: "lamp_stair", island: "perryn" }], lead: `[placeholder] The old lamp past the Fishery wants a keeper.`, until: { found: "perryn:lamp_stair" } });
FS.rumour("r_thief", { at: "perryn", cond: { flag: "met_size_orc" }, title: "Warning: a big orc under the bridge", text: `[placeholder: a hand-lettered warning: a big orc has been taking more than coin from folk under the bridge. Travel in company. [if cock]He seems to prefer a certain kind of customer.[/if]]`,
  lead: `[placeholder] The Size-Thief is said to roam the Underdock. Beat him and he gives some back.`, until: { notFlag: "met_size_orc" } });
FS.rumour("r_seals", { at: "perryn", title: "Fishwives' talk: seals", text: `[placeholder: the fishwives say a rock out at sea is crowded with seals so fat they can't be bothered to dive, and that some folk who go to lie among them come back changed.]`,
  lead: `[placeholder] A rock of fat seals at sea. Sailing has a chance to find it.` });
FS.rumour("r_bounty", { at: "perryn", cond: { bountyGte: 1 }, title: "Crown notice: reward offered", text: `[placeholder: the Crown has put up a reward for a person who matches a description. You read it twice. [if wanted]It is you.[else]It is almost certainly not you.[/if]]`,
  lead: `[placeholder] The Crown is looking for someone like you. Pay it off at the harbour office or lie low.` });
FS.rumour("r_nuki", { at: "tsuzumi", title: "Card on the pier: \"Stay, stay\"", text: `[placeholder: a card in lovely brush-work: Nuki's House keeps a high table, and the stakes are, it says, whatever you can bear to lose.]`,
  lead: `[placeholder] Nuki's high table takes more than coin. Mind your tab.`, until: { debtGte: 1 } });
FS.rumour("r_fox", { at: "tsuzumi", title: "Gossip: the fox steps", text: `[placeholder: the porters say there is a shrine up the Lantern Path that only shows at dusk.]`,
  fx: [{ k: "discover", area: "fox_steps", island: "tsuzumi" }], lead: `[placeholder] A shrine on the Lantern Path, at dusk.`, until: { found: "tsuzumi:fox_steps" } });
FS.rumour("r_stone", { at: "stangus", title: "Overheard: the old stone", text: `[placeholder: the herders say the big stone in the back fields is warm all year, and that the herd will not go near it after dark.]`,
  fx: [{ k: "discover", area: "standing_stone", island: "stangus" }], lead: `[placeholder] A warm stone in the back fields.`, until: { found: "stangus:standing_stone" } });
FS.rumour("r_cinder", { at: "scalefall", title: "Scratched in the ash: a cave", text: `[placeholder: someone has scratched a crude map in the ash by the beach: a cave, and a warning.]`,
  fx: [{ k: "discover", area: "cinder_cave", island: "scalefall" }], lead: `[placeholder] A cave on the Ash Flats.`, until: { found: "scalefall:cinder_cave" } });
