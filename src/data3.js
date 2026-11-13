
// ======================================================================
// WORLD DATA (v0.5): islands, event deck, scenes. ALL PROSE HERE IS PLACEHOLDER: short and plain on purpose.
// The owner is writing the real tone with us, line by line. Do not add NPC dialogue (only Nuki's three canon lines, in docs/LORE.md).
// ======================================================================

// ---------------------------------------------------------------- ISLANDS
// areas: each has its own draw from the event deck. ambush: {chance, list:[{enemy, w, cond, escape:{text, cond, h, fx}}]}
//   -> when you draw a hand there and the roll hits, the whole hand is replaced by ONE red Fight card (+ the escape card if you qualify).
// services: fixed actions (curse removal, tonic stall, bunk), each costs hours. lock: {cond, why} (a locked island cannot be sailed to).
const ISLANDS = {
  perryn: { name: "Port Perryn", short: "Perryn", dock: "docks",
    desc: `[placeholder: describe Port Perryn, a ramshackle sailors' port on bridges and floating houses]`,
    arrive: `[placeholder: you arrive at Port Perryn]`,
    areas: {
      docks: { name: "Docks", desc: `[placeholder: describe the docks]` },
      underbridge: { name: "Underbridge", desc: `[placeholder: describe the underbridge]`,
        ambush: { chance: 0.4, list: [
          { enemy: "goblin_m", w: 2, cond: { notTod: ["night"] }, escape: { text: "Slip away into the crowd (Grace 6+)", cond: { anyOf: [{ statGte: { grace: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 1 }] } },
          { enemy: "goblin_f", w: 2, escape: { text: "Shove past her (Might 6+)", cond: { anyOf: [{ statGte: { might: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "might", n: 1 }] } },
          { enemy: "otter", w: 2, escape: { text: "Talk him down (Charm 6+)", cond: { anyOf: [{ statGte: { charm: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "charm", n: 1 }] } },
          { enemy: "fennec", w: 2, escape: { text: "Out-think her (Wit 6+)", cond: { anyOf: [{ statGte: { wit: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "wit", n: 1 }] } },
          { enemy: "imp", w: 2, cond: { tod: ["evening", "night"] }, escape: { text: "Refuse the offer (Will 7+)", cond: { anyOf: [{ statGte: { will: 7 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "will", n: 1 }] } }
        ] } }
    },
    services: [
      { text: "Visit the healer [placeholder NPC]", scene: "svc_healer", h: 1 },
      { text: "Browse the tonic stall [placeholder NPC]", scene: "svc_tonics", h: 1 },
      { text: "Rent a bunk (5 coin, sleep 8 hours)", scene: "svc_bunk", h: 8, reqs: [{ cond: { coinGte: 5 }, why: "You need 5 coin." }] }
    ] },
  stangus: { name: "St. Angus", short: "St. Angus", dock: "landing",
    desc: `[placeholder: describe St. Angus, fertile idyllic farmland. The Treatment and the herd culture are not written yet]`,
    arrive: `[placeholder: you arrive at St. Angus]`,
    areas: {
      landing: { name: "Landing", desc: `[placeholder: describe the landing stage where the ferries and cattle barges come in]` },
      farmlands: { name: "Farmlands", desc: `[placeholder: describe the farmlands]`,
        ambush: { chance: 0.25, list: [
          { enemy: "minotaur", w: 1, escape: { text: "Stay downwind and slip past (Grace 7+)", cond: { anyOf: [{ statGte: { grace: 7 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 1 }] } }
        ] } },
      backfields: { name: "Back Fields", desc: `[placeholder: describe the back fields]`,
        ambush: { chance: 0.45, list: [
          { enemy: "minotaur", w: 3, escape: { text: "Stay downwind and slip past (Grace 7+)", cond: { anyOf: [{ statGte: { grace: 7 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 1 }] } },
          { enemy: "thief", w: 1, theft: true, escape: { text: "Spot it first (Wit 7+)", cond: { statGte: { wit: 7 } }, h: 1, fx: [{ k: "stat", s: "wit", n: 1 }] } }
        ] } }
    },
    services: [
      { text: "Rent a hay-loft bed (3 coin, sleep 8 hours)", scene: "svc_loft", h: 8, reqs: [{ cond: { coinGte: 3 }, why: "You need 3 coin." }] }
    ] },
  tsuzumi: { name: "Tsuzumi Isle", short: "Tsuzumi", dock: "pier",
    desc: `[placeholder: describe Tsuzumi Isle, Nuki's resort-casino. Yokai and spirit content lives here]`,
    arrive: `[placeholder: you arrive at Tsuzumi Isle]`,
    areas: {
      pier: { name: "Pier", desc: `[placeholder: describe the resort pier and its lanterns]` },
      veranda: { name: "Veranda", desc: `[placeholder: describe the veranda and the casino floor]` },
      springs: { name: "Hot Springs", desc: `[placeholder: describe the hot springs]` },
      path: { name: "Lantern Path", desc: `[placeholder: describe the lantern path]`,
        ambush: { chance: 0.4, list: [
          { enemy: "orc", w: 3, escape: { text: "Show you are a guest (Charm 6+)", cond: { anyOf: [{ statGte: { charm: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "charm", n: 1 }] } },
          { enemy: "fennec", w: 1, escape: { text: "Out-think her (Wit 6+)", cond: { statGte: { wit: 6 } }, h: 1, fx: [{ k: "stat", s: "wit", n: 1 }] } }
        ] } }
    },
    services: [
      { text: "Book a room (10 coin, sleep 8 hours)", scene: "svc_room", h: 8, reqs: [{ cond: { coinGte: 10 }, why: "You need 10 coin." }] }
    ] },
  scalefall: { name: "Scalefall", short: "Scalefall", dock: "beach",
    desc: `[placeholder: describe Scalefall, a scorched dragon homeland]`,
    arrive: `[placeholder: you arrive at Scalefall]`,
    lock: { cond: { anyOf: [{ flag: "scalefall_open" }, { dayGte: 10 }] }, why: "[placeholder: you do not know the way yet. A dragon guest at Tsuzumi Isle might, or wait until day 10.]" },
    areas: {
      beach: { name: "Black Beach", desc: `[placeholder: describe the black beach where your ship is pulled up]` },
      flats: { name: "Ash Flats", desc: `[placeholder: describe the ash flats]`,
        ambush: { chance: 0.45, list: [
          { enemy: "imp", w: 3, escape: { text: "Refuse the offer (Will 7+)", cond: { anyOf: [{ statGte: { will: 7 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "will", n: 1 }] } },
          { enemy: "orc", w: 1, escape: { text: "Face him down (Will 7+)", cond: { statGte: { will: 7 } }, h: 1, fx: [{ k: "stat", s: "will", n: 1 }] } }
        ] } },
      roost: { name: "Roost", desc: `[placeholder: describe the dragon roost]` }
    },
    services: [
      { text: "Sleep in the warm stone (sleep 8 hours)", scene: "svc_warm", h: 8 }
    ] }
};
// ---------------------------------------------------------------- THE SHIP and THE SEA (v0.7)
// Your ship is a location: you board it at an island's dock area and sail from it. It is a hub stub for now (sleep, look at yourself, sail,
// placeholder slots for later content, like a camp or a ship's deck). Sailing is a voyage in two legs with a sea event hand between them.
const TRAVEL = { eventChance: 0.85 };   // most voyages deal a sea hand (tests set it to 0 or 1)
const SHIP = {
  board: `[placeholder: you go aboard your ship]`, leave: `[placeholder: you go back down to the dock]`,
  cast: `[placeholder: you cast off from [from] and set a course for [to]]`, sleepHours: 8,
  desc: `[placeholder: describe your ship, a small boat with a bunk, a lamp and a locker]`,
  slots: [{ name: "Cargo hold", text: "[placeholder] Later: stored goods." }, { name: "Crew quarters", text: "[placeholder] Later: crew." }, { name: "Captain's cabin", text: "[placeholder] Later: your cabin, and whoever you bring to it." }]
};
// the open sea: the same ambush mechanic as an island area (a pirate boarding party replaces the hand with one Fight card)
const SEA = { name: "At sea", desc: `[placeholder: open water]`,
  ambush: { chance: 0.3, list: [
    { enemy: "goblin_m", w: 2, escape: { text: "Outrun them (Grace 6+)", cond: { anyOf: [{ statGte: { grace: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 1 }] } },
    { enemy: "goblin_f", w: 1, escape: { text: "Outrun them (Grace 6+)", cond: { anyOf: [{ statGte: { grace: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 1 }] } },
    { enemy: "otter", w: 2, escape: { text: "Bluff them off (Charm 6+)", cond: { anyOf: [{ statGte: { charm: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "charm", n: 1 }] } },
    { enemy: "fennec", w: 1, escape: { text: "Out-sail her (Wit 6+)", cond: { anyOf: [{ statGte: { wit: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "wit", n: 1 }] } }
  ] } };
const START_ISLAND = "perryn";
// sailing hours between islands (symmetric)
const SEA_HOURS = { "perryn-stangus": 6, "perryn-tsuzumi": 8, "perryn-scalefall": 12, "stangus-tsuzumi": 7, "stangus-scalefall": 10, "tsuzumi-scalefall": 9 };
const seaHours = (a, b) => SEA_HOURS[a + "-" + b] || SEA_HOURS[b + "-" + a] || 8;
// Unique events leave a persistent mark: shown under "Where" once the flag is set.
const NOTES = {
  perryn_wall_read: { at: "perryn", text: "[placeholder] Your name is scratched into the wall of tributes." },
  bridge_fixed: { at: "perryn", text: "[placeholder] The broken bridge is mended." },
  well_cleared: { at: "stangus", text: "[placeholder] The old well runs clean." },
  scarecrow_gone: { at: "stangus", text: "[placeholder] The scarecrow is gone from the back fields." },
  nuki_guest: { at: "tsuzumi", text: "[placeholder] Nuki has written your name in his guest book." },
  scalefall_open: { at: "tsuzumi", text: "[placeholder] You know the way to Scalefall." },
  hoard_open: { at: "scalefall", text: "[placeholder] The sealed door in the roost stands open." },
  egg_found: { at: "scalefall", text: "[placeholder] You found the cracked egg on the ash flats." }
};

// ---------------------------------------------------------------- EVENT DECK
// r: common (anywhere, repeatable) | local (this island, repeatable) | timed (this place and these hours only, repeatable) | unique (once only; leaves forever).
// at: island id. area: optional area id. time: list of times of day (timed). cond: body / stat / flag filter. h: hours to play it.
// Everything else is an ordinary scene: text, fx, choices[{text, cond, why, fx, next, h, check:{stat,dc}, pass:{text,fx,next}, fail:{...}}].
const EVENTS = {
  // ---------------------------------------------------------------- common
  c_quiet: { r: "common", title: "A Quiet Spot", h: 2, text: `[placeholder: you find a quiet spot and rest]`, fx: [{ k: "hp", n: 6 }, { k: "mental", n: 2 }, { k: "lust", n: -4 }] },
  c_odd_job: { r: "common", title: "Odd Job", h: 3, text: `[placeholder: someone needs a hand with a job]`,
    choices: [
      { text: "Haul and lift", check: { stat: "might", dc: 8 }, pass: { text: `[placeholder: you do the work well]`, fx: [{ k: "coin", n: 10 }, { k: "stat", s: "might", n: 1 }] }, fail: { text: `[placeholder: you do the work badly]`, fx: [{ k: "coin", n: 3 }, { k: "hp", n: -3 }] } },
      { text: "Run errands", fx: [{ k: "coin", n: 5 }] },
      { text: "Walk away" }
    ] },
  c_flirt: { r: "common", title: "Someone Catches Your Eye", h: 1, cond: { notOrient: ["neither"] }, text: `[placeholder: someone you find attractive is looking at you]`,
    choices: [
      { text: "Flirt", check: { stat: "charm", dc: 9 }, pass: { text: `[placeholder: it works]`, fx: [{ k: "lust", n: 6 }, { k: "stat", s: "charm", n: 1 }] }, fail: { text: `[placeholder: it does not work]`, fx: [{ k: "mental", n: -1 }] } },
      { text: "Walk on" }
    ] },
  c_drink: { r: "common", title: "A Stranger's Drink", h: 1, text: `[placeholder: a stranger offers you an odd-looking drink]`,
    choices: [{ text: "Drink it (corvid transformation +2)", fx: [{ k: "pressure", form: "corvid", n: 2 }, { k: "lust", n: 4 }] }, { text: "Decline" }] },
  c_driftwood: { r: "common", title: "Something Washed Up", h: 2, text: `[placeholder: something has washed up on the shore]`,
    choices: [{ text: "Search the tideline", check: { stat: "luck", dc: 9 }, pass: { text: `[placeholder: you find something worth selling]`, fx: [{ k: "coin", n: 12 }, { k: "stat", s: "luck", n: 1 }] }, fail: { text: `[placeholder: you find nothing]` } }, { text: "Leave it" }] },
  c_taur_squeeze: { r: "common", title: "Tight Quarters", h: 1, cond: { tag: "taur" }, text: `[placeholder: the way ahead is narrow, and you are a taur]`,
    choices: [{ text: "Squeeze through", check: { stat: "grace", dc: 8 }, pass: { text: `[placeholder: you make it]`, fx: [{ k: "stat", s: "grace", n: 1 }] }, fail: { text: `[placeholder: you scrape yourself]`, fx: [{ k: "hp", n: -4 }] } }, { text: "Go around" }] },
  c_wing_loop: { r: "common", title: "A Short Flight", h: 1, cond: { tag: "winged" }, text: `[placeholder: you stretch your wings and take a short flight]`, fx: [{ k: "hp", n: 3 }, { k: "lust", n: -4 }] },

  // ---------------------------------------------------------------- Port Perryn
  p_gossip: { r: "local", at: "perryn", area: "docks", title: "Sailors' Gossip", h: 2, text: `[placeholder: sailors trade rumours on the docks]`,
    choices: [{ text: "Listen for something useful", check: { stat: "wit", dc: 8 }, pass: { text: `[placeholder: you pick out a useful rumour about dragons at Tsuzumi Isle]`, fx: [{ k: "stat", s: "wit", n: 1 }, { k: "flag", f: "heard_dragons" }] }, fail: { text: `[placeholder: it is all noise]` } }, { text: "Move on" }] },
  p_dice: { r: "local", at: "perryn", area: "docks", title: "Otter Dice Game", h: 1, cond: { coinGte: 5 }, text: `[placeholder: scruffy otter pirates run a dice game on an upturned barrel]`,
    choices: [{ text: "Bet 5 coin", check: { stat: "luck", dc: 9 }, pass: { text: `[placeholder: you win]`, fx: [{ k: "coin", n: 12 }] }, fail: { text: `[placeholder: you lose]`, fx: [{ k: "coin", n: -5 }] } }, { text: "Watch" }] },
  p_goblins: { r: "local", at: "perryn", area: "underbridge", title: "Goblins on the Bridge", h: 1, text: `[placeholder: a goblin pirate blocks the bridge with a rusty cutlass]`,
    choices: [{ text: "Fight him", fx: [{ k: "combat", enemy: "goblin_m" }] }, { text: "Back off" }] },
  p_potion: { r: "local", at: "perryn", area: "docks", title: "A Dubious Bottle", h: 1, text: `[placeholder: a sailor sells a bottle with no label. [x]He says it will give you a taste for something[|]He says it will change your tastes[/x]]`,
    choices: [{ text: "Drink it (a random kink, 1 coin)", cond: { coinGte: 1 }, why: "You need 1 coin.", fx: [{ k: "coin", n: -1 }, { k: "kink", id: "random" }, { k: "lust", n: 4 }] }, { text: "Pass" }] },
  p_ropes: { r: "local", at: "perryn", area: "underbridge", title: "The Rope Bridges", h: 2, text: `[placeholder: rope bridges sway between the houses]`,
    choices: [{ text: "Climb the ropes", check: { stat: "grace", dc: 9 }, pass: { text: `[placeholder: you find a purse tied to a post]`, fx: [{ k: "coin", n: 8 }, { k: "stat", s: "grace", n: 1 }] }, fail: { text: `[placeholder: you fall]`, fx: [{ k: "hp", n: -5 }] } }, { text: "Stay on the planks" }] },
  p_agent: { r: "local", at: "perryn", area: "underbridge", title: "A Demon's Agent", h: 1, text: `[placeholder: a demon's agent offers you a bargain: coin and power in exchange for your signature]`,
    choices: [
      { text: "Sign", fx: [{ k: "corr", n: 8 }, { k: "coin", n: 30 }, { k: "tf", form: "demon", n: 1 }, { k: "curse", pool: ["Demon's Brand"] }, { k: "libido", n: 5 }] },
      { text: "Decline" }
    ] },
  p_market: { r: "timed", at: "perryn", area: "docks", time: ["evening", "night"], title: "Lantern Market", h: 2, text: `[placeholder: lantern stalls open along the docks after dark]`,
    choices: [
      { text: "Buy a sea-glass charm (12 coin)", cond: { coinGte: 12, notItem: "sea_charm" }, why: "You need 12 coin and no charm yet.", fx: [{ k: "coin", n: -12 }, { k: "item", id: "sea_charm" }] },
      { text: "Browse", fx: [{ k: "mental", n: 1 }] }
    ] },
  p_nets: { r: "timed", at: "perryn", area: "docks", time: ["morning"], title: "Nets at Dawn", h: 2, text: `[placeholder: crews haul in the nets]`,
    choices: [{ text: "Lend a hand", check: { stat: "might", dc: 8 }, pass: { text: `[placeholder: they pay you in coin]`, fx: [{ k: "coin", n: 8 }] }, fail: { text: `[placeholder: you only get in the way]` } }, { text: "Leave them to it" }] },
  p_wall: { r: "unique", at: "perryn", area: "docks", title: "The Wall of Tributes", h: 1, text: `[placeholder: names of earlier tributes are scratched into a wall. You scratch your own]`, fx: [{ k: "flag", f: "perryn_wall_read" }, { k: "stat", s: "will", n: 1 }, { k: "mental", n: -2 }] },
  p_bridge: { r: "unique", at: "perryn", area: "underbridge", title: "A Broken Bridge", h: 3, text: `[placeholder: a bridge has broken and nobody has mended it]`,
    choices: [{ text: "Mend it", check: { stat: "might", dc: 9 }, pass: { text: `[placeholder: it holds]`, fx: [{ k: "flag", f: "bridge_fixed" }, { k: "coin", n: 10 }, { k: "stat", s: "might", n: 1 }] }, fail: { text: `[placeholder: you do what you can]`, fx: [{ k: "flag", f: "bridge_fixed" }, { k: "hp", n: -4 }] } }, { text: "Leave it" }] },
  p_toll: { r: "local", at: "perryn", area: "underbridge", cond: { flag: "bridge_fixed" }, title: "Toll Box", h: 1, text: `[placeholder: the mended bridge has a toll box, and someone has left coin in it]`, fx: [{ k: "coin", n: 4 }] },

  // events that only appear while you carry a particular curse (curses are conditions: they change which cards you are dealt)
  p_brand: { r: "local", at: "perryn", area: "docks", cond: { curse: "Demon's Brand" }, title: "A Sailor Sees the Brand", h: 1, text: `[placeholder: a sailor stares at your Demon's Brand]`,
    choices: [{ text: "Show it off", check: { stat: "charm", dc: 8 }, pass: { text: `[placeholder: it earns you a drink and a coin]`, fx: [{ k: "coin", n: 10 }] }, fail: { text: `[placeholder: they back away]`, fx: [{ k: "mental", n: -3 }] } }, { text: "Cover it up" }] },
  c_curse_itch: { r: "common", title: "Your Curse Acts Up", h: 1, cond: { hasCurse: true }, text: `[placeholder: your curse acts up]`,
    choices: [{ text: "Ride it out", check: { stat: "will", dc: 8 }, pass: { text: `[placeholder: it passes]`, fx: [{ k: "mental", n: 2 }] }, fail: { text: `[placeholder: it does not pass]`, fx: [{ k: "lust", n: 12 }] } }, { text: "Ignore it" }] },

  // ---------------------------------------------------------------- St. Angus
  s_harvest: { r: "local", at: "stangus", area: "farmlands", title: "Harvest Help", h: 3, text: `[placeholder: the harvest needs hands]`,
    choices: [{ text: "Work the rows", check: { stat: "might", dc: 8 }, pass: { text: `[placeholder: a good day's work]`, fx: [{ k: "coin", n: 10 }, { k: "stat", s: "might", n: 1 }] }, fail: { text: `[placeholder: a poor day's work]`, fx: [{ k: "coin", n: 4 }] } }, { text: "Move on" }] },
  s_dairy: { r: "local", at: "stangus", area: "farmlands", title: "A Cup at the Dairy", h: 1, text: `[placeholder: the dairy offers you a cup. The Treatment is not written yet]`,
    choices: [{ text: "Drink (stag transformation +2)", fx: [{ k: "pressure", form: "stag", n: 2 }, { k: "lust", n: 5 }] }, { text: "Decline" }] },
  s_orchard: { r: "local", at: "stangus", area: "farmlands", title: "The Orchard", h: 2, text: `[placeholder: you rest in the orchard and eat fruit]`, fx: [{ k: "hp", n: 8 }, { k: "lust", n: 3 }] },
  s_farmhand: { r: "local", at: "stangus", area: "farmlands", title: "A Farmhand", h: 1, cond: { notOrient: ["neither"] }, text: `[placeholder: a farmhand you find attractive leans on a fence]`,
    choices: [{ text: "Chat", check: { stat: "charm", dc: 8 }, pass: { text: `[placeholder: a pleasant hour]`, fx: [{ k: "lust", n: 8 }, { k: "stat", s: "charm", n: 1 }] }, fail: { text: `[placeholder: they are busy]` } }, { text: "Move on" }] },
  s_bull: { r: "local", at: "stangus", area: "backfields", title: "A Bull in the Path", h: 1, text: `[placeholder: a minotaur stands in the path, huge and in rut, and the wind is carrying his scent straight to you]`,
    choices: [
      { text: "Fight him", fx: [{ k: "combat", enemy: "minotaur" }] },
      { text: "Slip past", check: { stat: "grace", dc: 10 }, pass: { text: `[placeholder: you get past him]`, fx: [{ k: "stat", s: "grace", n: 1 }] }, fail: { text: `[placeholder: he notices you]`, fx: [{ k: "combat", enemy: "minotaur" }] } },
      { text: "Turn back" }
    ] },
  s_cart: { r: "local", at: "stangus", area: "landing", title: "A Hay Cart", h: 1, text: `[placeholder: a farmer is loading a hay cart at the landing and needs a hand]`,
    choices: [{ text: "Help load", check: { stat: "might", dc: 8 }, pass: { text: `[placeholder: you earn a few coins]`, fx: [{ k: "coin", n: 6 }] }, fail: { text: `[placeholder: you strain yourself]`, fx: [{ k: "hp", n: -3 }] } }, { text: "Move on" }] },
  s_dance: { r: "timed", at: "stangus", area: "farmlands", time: ["evening"], title: "Barn Dance", h: 3, text: `[placeholder: the farms hold a dance in the big barn]`,
    choices: [{ text: "Dance", check: { stat: "grace", dc: 9 }, pass: { text: `[placeholder: you dance well]`, fx: [{ k: "lust", n: 8 }, { k: "coin", n: 4 }, { k: "stat", s: "grace", n: 1 }] }, fail: { text: `[placeholder: you dance badly]`, fx: [{ k: "mental", n: -2 }] } }, { text: "Sit it out" }] },
  s_milking: { r: "timed", at: "stangus", area: "farmlands", time: ["morning"], title: "Dawn Milking", h: 2, text: `[placeholder: the dairy hands are milking at dawn]`,
    choices: [{ text: "Help", fx: [{ k: "coin", n: 6 }, { k: "mental", n: 1 }] }, { text: "Leave them to it" }] },
  s_night_lights: { r: "timed", at: "stangus", area: "backfields", time: ["night"], title: "Lights in the Field", h: 2, text: `[placeholder: strange lights move in the field at night]`,
    choices: [{ text: "Follow them", fx: [{ k: "combat", enemy: "thief" }] }, { text: "Stay away" }] },
  s_well: { r: "unique", at: "stangus", area: "farmlands", title: "The Old Well", h: 2, text: `[placeholder: the old well is choked with weeds]`,
    choices: [{ text: "Clear it", check: { stat: "wit", dc: 9 }, pass: { text: `[placeholder: you clear it and find coin at the bottom]`, fx: [{ k: "flag", f: "well_cleared" }, { k: "coin", n: 15 }, { k: "stat", s: "wit", n: 1 }] }, fail: { text: `[placeholder: you clear it badly]`, fx: [{ k: "flag", f: "well_cleared" }] } }, { text: "Leave it" }] },
  s_scarecrow: { r: "unique", at: "stangus", area: "backfields", title: "The Scarecrow", h: 2, text: `[placeholder: a scarecrow stands in the back fields wearing feathers]`,
    choices: [{ text: "Touch it (corvid transformation +3)", fx: [{ k: "pressure", form: "corvid", n: 3 }, { k: "flag", f: "scarecrow_gone" }] }, { text: "Take its coat", fx: [{ k: "coin", n: 8 }, { k: "flag", f: "scarecrow_gone" }] }, { text: "Leave it" }] },

  // ---------------------------------------------------------------- Tsuzumi Isle
  t_porters: { r: "local", at: "tsuzumi", area: "pier", title: "Tanuki Porters", h: 1, text: `[placeholder: tanuki porters carry guests' bags up from the pier]`,
    choices: [{ text: "Carry a bag", fx: [{ k: "coin", n: 4 }] }, { text: "Move on" }] },
  t_greet: { r: "local", at: "tsuzumi", area: "veranda", title: "Nuki Greets You", h: 1,
    text: `[placeholder: describe Nuki, a short portly tanuki in good clothes]\n"Well, well! Always a pleasure to see a new guest... tell me, how have you found the facilities? I presume the staff have made you feel right at home, kehehe~"`,
    choices: [{ text: "Accept a pear cider", fx: [{ k: "mental", n: 2 }, { k: "lust", n: -3 }] }, { text: "Just nod" }] },
  t_ledger: { r: "unique", at: "tsuzumi", area: "veranda", title: "The Guest Book", h: 1,
    text: `[placeholder: Nuki writes your name in the guest book]\nNuki leans back in his seat, almost to the degree that you think he'd tip over.`, fx: [{ k: "flag", f: "nuki_guest" }, { k: "coin", n: 20 }] },
  t_floor: { r: "local", at: "tsuzumi", area: "veranda", title: "The Gaming Floor", h: 1, cond: { coinGte: 5 },
    text: `[placeholder: describe the gaming floor. Gambling as a transformation mechanic is not designed yet; this is a plain coin bet]`,
    choices: [{ text: "Bet 5 coin", check: { stat: "luck", dc: 9 }, pass: { text: `"Oho, a lucky streak! There are good things in store for you tonight, my friend, I can certainly tell."`, fx: [{ k: "coin", n: 15 }, { k: "stat", s: "luck", n: 1 }] }, fail: { text: `[placeholder: you lose]`, fx: [{ k: "coin", n: -5 }] } }, { text: "Watch" }] },
  t_kitsune: { r: "local", at: "tsuzumi", area: "veranda", title: "A Snooty Kitsune", h: 1, text: `[placeholder: describe the snooty kitsune guest. Romanceable]`,
    choices: [{ text: "Try your luck with her", check: { stat: "charm", dc: 11 }, pass: { text: `[placeholder: she is amused]`, fx: [{ k: "flag", f: "kitsune_amused" }, { k: "lust", n: 8 }, { k: "stat", s: "charm", n: 1 }] }, fail: { text: `[placeholder: she is not amused]`, fx: [{ k: "mental", n: -2 }] } }, { text: "Leave her be" }] },
  t_dragon: { r: "local", at: "tsuzumi", area: "veranda", title: "A Dragon and His Kobolds", h: 1, text: `[placeholder: describe the huge dragon guest and his kobold caravan. Ormund. Romanceable]`,
    choices: [{ text: "Introduce yourself", check: { stat: "charm", dc: 10 }, pass: { text: `[placeholder: the dragon notices you]`, fx: [{ k: "flag", f: "dragon_noticed" }, { k: "lust", n: 6 }, { k: "stat", s: "charm", n: 1 }] }, fail: { text: `[placeholder: the kobolds shoo you off]` } }, { text: "Admire from a distance" }] },
  t_passage: { r: "unique", at: "tsuzumi", area: "veranda", cond: { flag: "dragon_noticed" }, title: "Passage to Scalefall", h: 1, text: `[placeholder: the dragon offers you passage to Scalefall]`, fx: [{ k: "flag", f: "scalefall_open" }, { k: "item", id: "dragon_token" }] },
  t_springs: { r: "local", at: "tsuzumi", area: "springs", title: "Soak in the Springs", h: 2, text: `[placeholder: you soak in the hot springs]`, fx: [{ k: "hp", n: 10 }, { k: "mental", n: 3 }, { k: "lust", n: -8 }] },
  t_midnight: { r: "timed", at: "tsuzumi", area: "springs", time: ["night"], title: "Midnight Bath", h: 2, text: `[placeholder: a spirit shares the springs with you at midnight]`,
    choices: [{ text: "Let it touch you (corvid transformation +3)", fx: [{ k: "pressure", form: "corvid", n: 3 }, { k: "lust", n: 6 }] }, { text: "Get out" }] },
  t_lanterns: { r: "local", at: "tsuzumi", area: "path", title: "Drifting Lanterns", h: 2, text: `[placeholder: paper lanterns drift along the path with nobody holding them]`,
    choices: [{ text: "Follow them", check: { stat: "wit", dc: 9 }, pass: { text: `[placeholder: you learn something]`, fx: [{ k: "mental", n: 3 }, { k: "stat", s: "wit", n: 1 }] }, fail: { text: `[placeholder: you lose the path]`, fx: [{ k: "mental", n: -2 }] } }, { text: "Ignore them" }] },
  t_shrine: { r: "local", at: "tsuzumi", area: "path", title: "A Small Shrine", h: 1, text: `[placeholder: a small shrine stands beside the path]`,
    choices: [{ text: "Ask it to lift a curse", cond: { hasCurse: true }, why: "You carry no curses.", fx: [{ k: "uncurse", id: "any" }, { k: "mental", n: -2 }] }, { text: "Leave an offering and rest", fx: [{ k: "mental", n: 3 }] }, { text: "Walk on" }] },
  t_show: { r: "timed", at: "tsuzumi", area: "veranda", time: ["evening", "night"], title: "Evening Show", h: 2, text: `[placeholder: the tanuki staff put on a show on the veranda]`, fx: [{ k: "lust", n: 6 }, { k: "mental", n: 2 }] },

  // ---------------------------------------------------------------- Scalefall
  f_wreck: { r: "local", at: "scalefall", area: "beach", title: "A Wreck on the Beach", h: 2, text: `[placeholder: a burnt wreck is half buried in the black sand]`,
    choices: [{ text: "Search it", check: { stat: "luck", dc: 9 }, pass: { text: `[placeholder: you find coin in the hull]`, fx: [{ k: "coin", n: 12 }] }, fail: { text: `[placeholder: nothing left but ash]` } }, { text: "Leave it" }] },
  f_ash: { r: "local", at: "scalefall", area: "flats", title: "Walk the Ash", h: 3, text: `[placeholder: you walk the ash flats under a red sky]`,
    choices: [{ text: "Push on", check: { stat: "will", dc: 9 }, pass: { text: `[placeholder: you find coin in the ash]`, fx: [{ k: "coin", n: 8 }, { k: "stat", s: "will", n: 1 }] }, fail: { text: `[placeholder: the heat wears you down]`, fx: [{ k: "hp", n: -6 }] } }, { text: "Turn back" }] },
  f_ledge: { r: "local", at: "scalefall", area: "flats", title: "A Ledge Over Lava", h: 2, text: `[placeholder: a cracked ledge crosses a lava flow]`,
    choices: [{ text: "Cross it", check: { stat: "grace", dc: 10 }, pass: { text: `[placeholder: you cross and find a cache]`, fx: [{ k: "coin", n: 15 }, { k: "stat", s: "grace", n: 1 }] }, fail: { text: `[placeholder: you slip and burn]`, fx: [{ k: "hp", n: -8 }] } }, { text: "Go around" }] },
  f_ember: { r: "timed", at: "scalefall", area: "flats", time: ["evening"], title: "Ember Dusk", h: 2, text: `[placeholder: the sky goes orange and embers fall]`,
    choices: [{ text: "Watch and think", check: { stat: "wit", dc: 9 }, pass: { text: `[placeholder: you notice a pattern in the embers]`, fx: [{ k: "stat", s: "wit", n: 1 }, { k: "coin", n: 6 }] }, fail: { text: `[placeholder: embers burn your sleeve]`, fx: [{ k: "hp", n: -3 }] } }, { text: "Take cover" }] },
  f_traders: { r: "local", at: "scalefall", area: "roost", title: "Kobold Traders", h: 1, text: `[placeholder: kobold traders set out their wares]`,
    choices: [{ text: "Haggle", check: { stat: "charm", dc: 9 }, pass: { text: `[placeholder: you get a fair price for something]`, fx: [{ k: "coin", n: 10 }] }, fail: { text: `[placeholder: they get the better of you]`, fx: [{ k: "coin", n: -4 }] } }, { text: "Browse" }] },
  f_hall: { r: "local", at: "scalefall", area: "roost", title: "The Dragon Hall", h: 2, text: `[placeholder: describe a hall of dragons. They watch you]`,
    choices: [{ text: "Stand your ground", check: { stat: "will", dc: 10 }, pass: { text: `[placeholder: they nod]`, fx: [{ k: "stat", s: "will", n: 1 }, { k: "flag", f: "dragon_respect" }] }, fail: { text: `[placeholder: they stare you down]`, fx: [{ k: "mental", n: -4 }] } }, { text: "Look at the floor" }] },
  f_ormund: { r: "local", at: "scalefall", area: "roost", title: "Ormund at Home", h: 1, text: `[placeholder: describe Ormund, a huge dragon, at home on Scalefall. Romanceable]`,
    choices: [{ text: "Approach him", check: { stat: "charm", dc: 11 }, pass: { text: `[placeholder: he is interested]`, fx: [{ k: "flag", f: "ormund_noticed" }, { k: "lust", n: 10 }, { k: "stat", s: "charm", n: 1 }] }, fail: { text: `[placeholder: he is distracted]` } }, { text: "Keep your distance" }] },
  f_warm: { r: "local", at: "scalefall", area: "roost", title: "Warm Stone", h: 4, text: `[placeholder: you sleep against the warm stone of the roost]`, fx: [{ k: "healFull" }, { k: "lust", n: -10 }, { k: "pressure", form: "demon", n: 1 }] },
  f_roost_night: { r: "timed", at: "scalefall", area: "roost", time: ["night"], title: "Sleeping Dragons", h: 2, text: `[placeholder: the dragons sleep on the ridge. Their hoard is right there]`,
    choices: [{ text: "Sneak in", check: { stat: "grace", dc: 11 }, pass: { text: `[placeholder: you take a handful of coin]`, fx: [{ k: "coin", n: 25 }, { k: "stat", s: "grace", n: 1 }] }, fail: { text: `[placeholder: something wakes]`, fx: [{ k: "combat", enemy: "imp" }] } }, { text: "Leave them to sleep" }] },
  f_egg: { r: "unique", at: "scalefall", area: "flats", title: "A Cracked Egg", h: 2, text: `[placeholder: a cracked eggshell lies in the ash]`, fx: [{ k: "flag", f: "egg_found" }, { k: "coin", n: 20 }, { k: "stat", s: "luck", n: 1 }] },
  // ---------------------------------------------------------------- at sea (dealt only while sailing; "route" limits an event to voyages with those islands as ends)
  sea_flotsam: { r: "common", at: "sea", title: "Flotsam", h: 1, text: `[placeholder: crates and rope float past the ship]`,
    choices: [{ text: "Haul it in", check: { stat: "luck", dc: 8 }, pass: { text: `[placeholder: one crate is sealed and dry]`, fx: [{ k: "coin", n: 10 }] }, fail: { text: `[placeholder: it is all rotten]` } }, { text: "Sail on" }] },
  sea_squall: { r: "common", at: "sea", title: "A Squall", h: 1, text: `[placeholder: a squall comes down on the ship]`,
    choices: [{ text: "Ride it out", check: { stat: "grace", dc: 8 }, pass: { text: `[placeholder: you keep the ship steady]`, fx: [{ k: "stat", s: "grace", n: 1 }] }, fail: { text: `[placeholder: the sea throws you across the deck]`, fx: [{ k: "hp", n: -6 }] } }] },
  sea_dolphins: { r: "common", at: "sea", title: "Dolphins", h: 1, text: `[placeholder: dolphins race the bow for an hour]`, fx: [{ k: "mental", n: 3 }, { k: "lust", n: -3 }] },
  sea_boat: { r: "common", at: "sea", title: "A Trader's Boat", h: 1, text: `[placeholder: a small trading boat hails you]`,
    choices: [{ text: "Haggle", check: { stat: "charm", dc: 9 }, pass: { text: `[placeholder: you sell something for a fair price]`, fx: [{ k: "coin", n: 10 }] }, fail: { text: `[placeholder: they get the better of you]`, fx: [{ k: "coin", n: -4 }] } }, { text: "Sail past" }] },
  sea_lights: { r: "timed", at: "sea", time: ["night"], title: "Lights Under the Water", h: 1, text: `[placeholder: pale lights drift under the keel]`,
    choices: [{ text: "Lean over and look", fx: [{ k: "mental", n: 3 }, { k: "lust", n: 5 }] }, { text: "Keep away from the side" }] },
  sea_fog: { r: "timed", at: "sea", time: ["morning"], title: "A Bank of Fog", h: 1, text: `[placeholder: fog closes in around the ship]`,
    choices: [{ text: "Steer by the sound of the water", check: { stat: "wit", dc: 9 }, pass: { text: `[placeholder: you find a drifting purse]`, fx: [{ k: "coin", n: 8 }, { k: "stat", s: "wit", n: 1 }] }, fail: { text: `[placeholder: you scrape a reef]`, fx: [{ k: "hp", n: -4 }] } }] },
  sea_bottle: { r: "unique", at: "sea", title: "A Message in a Bottle", h: 1, text: `[placeholder: a bottle bobs beside the hull with a note inside. The note is a map that does not match any chart you have seen]`, fx: [{ k: "coin", n: 10 }, { k: "stat", s: "luck", n: 1 }] },
  sea_wreck: { r: "local", at: "sea", route: ["perryn", "scalefall"], title: "A Burnt Wreck", h: 2, text: `[placeholder: a burnt wreck drifts on the way to Scalefall]`,
    choices: [{ text: "Board it", check: { stat: "luck", dc: 10 }, pass: { text: `[placeholder: you find a cache]`, fx: [{ k: "coin", n: 20 }] }, fail: { text: `[placeholder: you are not alone aboard it]`, fx: [{ k: "combat", enemy: "fennec" }] } }, { text: "Sail past" }] },
  sea_barge: { r: "local", at: "sea", route: ["stangus"], title: "A Cattle Barge", h: 1, text: `[placeholder: a cattle barge passes on its way to St. Angus. A minotaur deckhand watches you across the water]`,
    choices: [{ text: "Wave", check: { stat: "charm", dc: 9 }, pass: { text: `[placeholder: he grins and waves back]`, fx: [{ k: "lust", n: 8 }] }, fail: { text: `[placeholder: he looks away]` } }, { text: "Look away" }] },
  f_door: { r: "unique", at: "scalefall", area: "roost", title: "The Sealed Door", h: 3, text: `[placeholder: a sealed door in the rock]`,
    choices: [{ text: "Force it", check: { stat: "might", dc: 11 }, pass: { text: `[placeholder: it opens on a store room]`, fx: [{ k: "flag", f: "hoard_open" }, { k: "coin", n: 40 }, { k: "stat", s: "might", n: 1 }] }, fail: { text: `[placeholder: it does not open, and you hurt your shoulder]`, fx: [{ k: "hp", n: -8 }] } }, { text: "Leave it" }] }
};

// ---------------------------------------------------------------- SCENES
// Scene: {text, fx, choices:[{text, cond, why, fx, next, h, check, pass, fail}], variants:[{cond, ...override}], gen}
// Corruption fx are allowed ONLY inside a player choice (a choice's fx, or the pass/fail branch of a choice). Enemy loss scenes get
// their corruption from ENEMIES[*].corruptionOnLoss. The test-suite enforces this. All text is placeholder.
const SCENES = {
  // ------------------------------------------------------------ opening
  intro_pencreak: { text: `[placeholder: Pencreak. Your people have sent you off as a tribute, to stop the corruption spreading across the land. They do not expect you to come back.]`,
    choices: [{ text: "Board the boat", next: "intro_currents" }] },
  intro_currents: { text: `[placeholder: the currents take the boat. Pencreak is gone behind you, and the chart has stopped matching the sea. You know others were sent before you.]`,
    choices: [{ text: "Sail on", fx: [{ k: "time", n: 30 }, { k: "moveTo", loc: "perryn" }] }] },

  // ------------------------------------------------------------ services (fixed actions; curse removal, purge, tonic stall, bunks)
  svc_healer: { text: `[placeholder: the healer looks you over. NPC name TBD]`,
    choices: [
      { text: "Pay 20 coin for a purging draught", cond: { coinGte: 20 }, why: "You need 20 coin.", fx: [{ k: "coin", n: -20 }, { k: "cleanse", n: 12 }, { k: "mental", n: 10 }], next: "svc_purge" },
      { text: "Ask the healer to lift a curse or a kink", cond: { anyOf: [{ hasCurse: true }, { hasKink: true }] }, why: "You carry no curses or kinks.", next: "svc_uncurse" },
      { text: "Leave" }
    ] },
  svc_purge: { text: `[placeholder: you drink the draught. It is bitter and it works]` },
  svc_uncurse: { text: `[placeholder: the healer names a price for each curse. A Demon's Brand costs extra]`, gen: "curseRemoval",
    choices: [{ text: "Purge them all (40 coin)", cond: { anyOf: [{ hasCurse: true }, { hasKink: true }], coinGte: 40 }, why: "You need 40 coin and at least one curse or kink.", fx: [{ k: "coin", n: -40 }, { k: "uncurseAll" }] }, { text: "Never mind" }] },
  svc_tonics: { text: `[placeholder: the tonic stall sells bottles that make parts grow or shrink. 10 coin each. NPC name TBD]`,
    choices: [
      { text: "Swell your cock (+1.5 in, 10 coin)", cond: { tag: "cock", coinGte: 10 }, why: "Needs a cock and 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "cock", n: 1.5 }] },
      { text: "Shrink your cock (-1.5 in, 10 coin)", cond: { tag: "cock", coinGte: 10 }, why: "Needs a cock and 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "cock", n: -1.5 }] },
      { text: "Bust-up (+1 cup, 10 coin)", cond: { coinGte: 10 }, why: "You need 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "bust", n: 1 }] },
      { text: "Bust-down (-1 cup, 10 coin)", cond: { coinGte: 10, tag: "breasts" }, why: "Needs a chest to shrink and 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "bust", n: -1 }] },
      { text: "Deepening drops (+2 in, 10 coin)", cond: { coinGte: 10, tag: "pussy" }, why: "Needs a pussy and 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "pussy", n: 2 }] },
      { text: "Tightening drops (-2 in, 10 coin)", cond: { coinGte: 10, tag: "pussy" }, why: "Needs a pussy and 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "pussy", n: -2 }] },
      { text: "Ass-up (+1, 10 coin)", cond: { coinGte: 10 }, why: "You need 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "ass", n: 1 }] },
      { text: "Libido tonic (+10 Libido, 10 coin)", cond: { coinGte: 10 }, why: "You need 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "libido", n: 10 }] },
      { text: "Cooling tonic (-10 Libido, 10 coin)", cond: { coinGte: 10 }, why: "You need 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "libido", n: -10 }] },
      { text: "Ass-down (-1, 10 coin)", cond: { coinGte: 10 }, why: "You need 10 coin.", fx: [{ k: "coin", n: -10 }, { k: "grow", what: "ass", n: -1 }] },
      { text: "Leave" }
    ] },
  svc_bunk: { text: `[placeholder: you rent a bunk and sleep]`, fx: [{ k: "coin", n: -5 }, { k: "healFull" }, { k: "lust", n: -30 }, { k: "mental", n: 10 }] },
  svc_ship: { text: `[placeholder: you sleep in your bunk aboard your ship]`, fx: [{ k: "healFull" }, { k: "lust", n: -30 }, { k: "mental", n: 10 }] },
  svc_loft: { text: `[placeholder: you sleep in a hay loft]`, fx: [{ k: "coin", n: -3 }, { k: "healFull" }, { k: "lust", n: -30 }, { k: "mental", n: 10 }] },
  svc_room: { text: `[placeholder: you sleep in a room at the resort]`, fx: [{ k: "coin", n: -10 }, { k: "healFull" }, { k: "lust", n: -30 }, { k: "mental", n: 10 }] },
  svc_warm: { text: `[placeholder: you sleep against the warm stone]`, fx: [{ k: "healFull" }, { k: "lust", n: -20 }, { k: "mental", n: 8 }] },
  escape: { text: `[placeholder: you slip away from the trouble]` },
  rest: { text: `[placeholder: you rest for a while]`, fx: [{ k: "hp", n: 4 }, { k: "mental", n: 1 }, { k: "lust", n: -4 }] },

  // ------------------------------------------------------------ fights: wins and losses (placeholder). Win scenes never grant corruption by themselves.
  // A loss may change you only if the foe has a reason (ENEMIES[*].reason: contagious or converter). See docs/COMBAT_AUDIT.md.
  win_goblin_m: { text: `[placeholder: win scene, Goblin Pirate (M)]`, choices: [{ text: "Take his purse (8 coin)", fx: [{ k: "coin", n: 8 }] }, { text: "Walk away" }] },
  lose_goblin_m: { text: `[placeholder: loss scene, Goblin Pirate (M). He takes coin]`, fx: [{ k: "coin", n: -8 }, { k: "mental", n: -3 }] },
  win_goblin_f: { text: `[placeholder: win scene, Goblin Pirate (F)]`, choices: [{ text: "Take her purse (8 coin)", fx: [{ k: "coin", n: 8 }] }, { text: "Take what she was offering", fx: [{ k: "lust", n: -20 }, { k: "mental", n: 2 }] }, { text: "Walk away" }] },
  lose_goblin_f: { text: `[placeholder: loss scene, Goblin Pirate (F). She pins you down and uses you to breed on, and takes coin]`, fx: [{ k: "coin", n: -6 }, { k: "mental", n: -4 }] },
  win_imp: { text: `[placeholder: win scene, Imp]`, choices: [{ text: "Take his purse (10 coin)", fx: [{ k: "coin", n: 10 }] }, { text: "Feed on him", fx: [{ k: "corr", n: 6 }, { k: "tf", form: "demon", n: 1 }, { k: "lust", n: -20 }] }, { text: "Walk away" }] },
  lose_imp: { text: `[placeholder: loss scene, Imp. He has you on your knees and offers two ways to go]`, fx: [{ k: "mental", n: -4 }],
    choices: [
      { text: "Suck him off", fx: [{ k: "tf", form: "demon", n: 2 }, { k: "curse", pool: ["Demon's Brand"] }, { k: "libido", n: 10 }, { k: "kink", id: "fixation" }, { k: "lust", n: -20 }], next: "imp_suck" },
      { text: "Sign the Deal (you feel like this might be a very bad idea...)", cond: { noThief: true }, why: "Something else is already wearing your old body.", fx: [{ k: "swap", by: "imp" }], next: "imp_deal" }
    ] },
  imp_suck: { text: `[placeholder: you do it, and it is thorough. He leaves a mark on you, and a taste you do not shake]` },
  imp_deal: { text: `[placeholder: you sign. The imp walks off wearing your old body, and you are left in his]` },
  win_minotaur: { text: `[placeholder: win scene, Minotaur]`, choices: [{ text: "Take his coin (8 coin)", fx: [{ k: "coin", n: 8 }] }, { text: "Spend time with him", fx: [{ k: "lust", n: -20 }, { k: "mental", n: 2 }] }, { text: "Walk away" }] },
  lose_minotaur: { text: `[placeholder: loss scene, Minotaur. He rolls you over and his musk soaks into you]`, fx: [{ k: "mental", n: -4 }] },
  win_otter: { text: `[placeholder: win scene, Otter Pirate]`, choices: [{ text: "Take his purse (8 coin)", fx: [{ k: "coin", n: 8 }] }, { text: "Take what he was offering", fx: [{ k: "lust", n: -20 }, { k: "mental", n: 2 }] }, { text: "Walk away" }] },
  lose_otter: { text: `[placeholder: loss scene, Otter Pirate. He takes coin and leaves you smelling of him]`, fx: [{ k: "coin", n: -8 }, { k: "mental", n: -3 }] },
  win_orc: { text: `[placeholder: win scene, Orc Brute]`, choices: [{ text: "Take his purse (8 coin)", fx: [{ k: "coin", n: 8 }] }, { text: "Walk away" }] },
  lose_orc: { text: `[placeholder: loss scene, Orc Brute. He takes coin and carries you off like luggage]`, fx: [{ k: "coin", n: -10 }, { k: "mental", n: -2 }] },
  win_fennec: { text: `[placeholder: win scene, Fennec Pirate]`, choices: [{ text: "Take her purse (8 coin)", fx: [{ k: "coin", n: 8 }] }, { text: "Take what she was offering", fx: [{ k: "lust", n: -20 }, { k: "mental", n: 2 }] }, { text: "Walk away" }] },
  lose_fennec: { text: `[placeholder: loss scene, Fennec Pirate. She takes coin and sits on you while she counts it]`, fx: [{ k: "coin", n: -8 }, { k: "mental", n: -3 }] },
  win_thief: { text: `[placeholder: win scene, Skin-thief]`, choices: [{ text: "Squeeze it for a rumour", fx: [{ k: "flag", f: "thief_hint" }] }, { text: "Take its coin (10 coin)", fx: [{ k: "coin", n: 10 }] }, { text: "Walk away" }] },
  lose_thief: { text: `[placeholder: loss scene, Skin-thief. It steals your body and leaves you in its old one]`, fx: [{ k: "swap", by: "thief" }] },
  // hunts: you fight whoever is wearing your old body (win_hunt / lose_hunt for every thief)
  win_hunt: { text: `[placeholder: win scene, the thief wearing your old body]`, choices: [{ text: "Take your body back", fx: [{ k: "swapBack" }], next: "thief_swapback" }, { text: "Let it keep running" }] },
  thief_swapback: { text: `[placeholder: you take your body back]` },
  lose_hunt: { text: `[placeholder: loss scene, the thief in your old body. It takes coin]`, fx: [{ k: "coin", n: -10 }, { k: "mental", n: -8 }] }
};
// events are scenes too (id "ev_<id>"), so they share the same machinery
Object.keys(EVENTS).forEach(k => { SCENES["ev_" + k] = EVENTS[k]; });
