// ======================================================================
// UI STRINGS: every fixed label, heading and button of the interface (not prose: prose lives in content/). Functions take the numbers they show.
// A reskin or a rewording edits this table only. US is the short name used in src/ui.js, src/boot.js.
// ======================================================================
const UI_STRINGS = {
  // top bar (src/head.html ids; set at boot)
  btnLook: "Look at yourself", btnSave: "Save", btnLoad: "Load", btnNew: "Menu", btnSettings: "Settings", btnDebug: "Debug", endTurn: "Pass",
  version: v => `v${v} prototype`,
  // PC-98 skin (src/ui_pc98.js): panel titles, the COMMAND strip, the scene window, narrow-screen tabs, Settings
  statusH: "Status", formH: "Form", effectsH: "Afflictions", placesH: "Places", peopleH: "People", hereH: "Here", commandH: "Command",
  vLook: "LOOK", vMove: "MOVE", vRest: "REST", vSleep: "SLEEP", vItems: "ITEMS", vSelf: "SELF", vRelieve: "RELIEVE", vShip: "SHIP", vAshore: "ASHORE",
  openHours: (a, b) => `${String(a).padStart(2, "0")}:00-${String(b % 24).padStart(2, "0")}:00`, leavesIn: n => `${n}h left`,
  continueTip: "Continue (Space, Enter or 1)", waitTip: "Wait an hour", waitIcon: "zzz",
  pcNotNow: "Not now.", chooseHintPc: "Pick a numbered line, or press 1 to 9.", nobody: "Nobody you know is here.", noPlaces: "Nowhere to walk from here.", goAshore: a => `Go ashore (${a})`,
  tabStory: "Story", tabStatus: "Status", tabPlaces: "Places",
  setTheme: "Look:", themePc98: "PC-98", themeClassic: "Classic", setProse: "Reading font:", prosePixel: "Pixel (VT323)", prosePlain: "Plain (serif)", proseNote: "PC-98 look only.", confirmNew: "Start a new run? Unsaved progress is lost.",
  // character sheet
  you: "You", coin: "Coin", libido: "Libido", libidoTip: n => `Libido makes Lust build faster as the hours pass (${n} an hour out of combat).`, body: "Body", pronouns: "Pronouns",
  hp: "HP", lust: "Lust", corruption: "Corruption", mental: "Mental",
  status: "Status", curses: "Curses", kinks: "Kinks", noItems: "No items.", passives: "Passives", none: "None.", where: "Where", lookSelf: "Look at yourself",
  hoursLeft: n => `${n}h left`, tfProgress: "Transformation progress", dev: "(dev)",
  atSea: "At sea", yourShip: "Your ship", dockedAt: "docked at",
  // combat
  foeLustImmune: "Lust: immune.", foeLustBar: "Lust", resistsLust: "Resists lust", weakToLust: "Weak to lust", normalLust: "Normal lust", likes: "likes", dislikes: "dislikes",
  attracted: x => `You are attracted to this enemy: lust dealt and taken x${x}.`, notAttracted: x => `You are not attracted to this enemy: lust dealt and taken x${x}.`,
  guard: n => `(guard ${n})`, next: "Next", lookAt: name => `Look at ${name}`, combatLog: "Combat log", block: "block", takeover: "Lust takeover", takeoverSwapped: (a, b) => `${a}/${b} cards in hand + draw swapped`,
  draw: "draw", discard: "discard", exhaust: "exhaust", turn: "turn",
  combat: "Combat", combatHelp: "Play ONE card a turn (click it or press 1-9), or Pass. Win by HP to 0, or their lust bar full; Mental cards (hypnosis, the herd, some demons) can also break a mind at 0. The same can beat you. None of them changes Corruption.", combatHelp2: "As your Lust climbs, ordinary cards turn into lust cards. Big foe moves are wound up a turn ahead. Hold a card to see its tags and rules.",
  mentalBar: "Mental", foeMentalBar: "Mental (0 = they break)", mentalLbl: "mental", mentalTip: "Your Mental in this fight. Only Mental cards erode it, and the loss comes back when the fight ends, unless it hits 0.", pass: "Pass", passTip: "Play no card and brace for a little block", ready: n => `ready in ${n}`, cdTag: n => `cooldown ${n}`,
  foePass: "nothing (no card it can play)", foeWindup: (id, tx) => `winding up ${id}, lands NEXT turn (${tx})`, foeFire: id => `${id}!`,
  trackName: { hp: "HP", lust: "Lust", mental: "Mental" }, stEroded: n => `Mental -${n}`, stErodedTip: "Eroded this fight. It comes back when the fight ends, unless it hits 0.", stErodedFoeTip: "Eroded this fight. At 0 their mind gives out.", stCharge: id => `Winding up ${id}`, stDazed: "Dazed", stDazedTip: "Loses the next move.", stWeak: "Blinded", stWeakTip: "The next attack deals half.",
  stExposed: t => `Exposed: ${t}`, stExposedTip: "The next hit on this lands x1.5.", stWeakSpot: t => `Weak spot: ${t}`, stWeakSpotTip: "Found with Analyze.", stOdds: n => `${n}% a lust gain makes you climax`, stOn: "on",
  victory: "Victory", defeat: "Defeat", byCause: { hp: "by force", lust: "by lust", mental: "by breaking their mind" }, lostCause: { hp: "beaten down", lust: "overwhelmed by lust", mental: "your mind gave out", submit: "you submitted" },
  tipTags: "Tags", tipStats: "Your stats", tipFrom: "From",
  deckH: "Your deck", deckNote: "One card a turn. Your deck is built from your body: parts, species sets, curses, items and Corruption each swap a baseline card for their own.", deckWas: w => `replaces ${w}`, deckDropped: "No slot left (not in your deck)",
  revealH: "Your moveset changes", packSrc: "Pack", noFreeSlot: "No Strike or Guard left for it.", equip: "Equip", unequip: "Put away", wear: "Wear", unwear: "Take off",
  warnTip: { tf: "Heavy: transformation", badend: "Heavy: a bad end is possible", kink: "Heavy: an unusual kink" },
  levelBar: n => `Level ${n}`, xpGain: n => `+${n} XP.`, levelUp: (n, hp, st) => `Level ${n}. Max HP +${hp}, ${st} +1.`,
  orientLbl: "Into", orientShort: o => `into ${o}`, orientNow: o => `(placeholder) You only want ${o} now.`,
  joinsCrew: n => `${n} joins your crew.`,
  noRelieveLocked: "Not with your hands locked in the boards.", noRelieveBody: "Your body won't let you, not yet.", reliefLocked: "(placeholder) You try, and your body just won't finish.", reliefNothing: "(placeholder) It doesn't help at all.",
  correctName: n => `Correct them: "It's ${n}."`, nameFixed: "(placeholder) They nod and use your real name from now on.", nameStubborn: "(placeholder) They laugh it off and keep calling you by your body's name.",
  impounded: "The Crown has impounded your ship. Ask at the harbour office about getting it back.",
  notorietyLbl: "Notoriety", notoriety: ["known", "wanted", "notorious", "infamous"], notorietyLine: (fac, word, n) => `${fac}: ${word} (${n} coin)`,
  tamGave: (n, f, g) => `You give Tam ${n} coin, and he drops it in his tin: ${f} of ${g}.`, incomePaid: (src, n) => `${src} sends you ${n} coin.`,
  proCow: "(placeholder) Somewhere between the bell and the milking, you stopped thinking of yourself as anything but a cow-girl.",
  rearStretch: w => `(placeholder) Your rear is left ${w} and aching.`,
  naked: "You are not wearing a stitch. (placeholder)",
  clothSlot: { upper: "upper body", lower: "lower body", under: "underwear", acc: "accessory", acc1: "accessory 1", acc2: "accessory 2", acc3: "accessory 3" },
  stripped: "(placeholder) You lose your [item].",
 ward: "Ward", chipProt: "Protected", chipLock: "Locked", chipWas: w => `was ${w}`, gives: s => `gives ${s}`, handSizeIs: n => `Hand size: ${n} (from Wit).`, inYourDeck: "In your deck while you carry it",
  flee: n => "Flee", noFlee: "(placeholder: there is no running from this one.)", surrender: "Surrender",
  // scene choices, event hand
  choose: "Choose", chooseHint: "Pick a card under the text.", trouble: "Trouble", troubleHint: "There is nothing else to do right now.", newRun: "Start a new run", endHint: "The choice is in the cards under the text.",
  checkBadge: (label, dc, pct) => `${label} check, DC ${dc}, ${pct}%`, troubleFinds: "Trouble finds you.", ship: "Ship", notBuilt: "Not built yet", fight: "Fight", fightFoe: name => `Fight: ${name}`, escape: "Escape",
  escapeText: "[placeholder: get away without a fight]", emptyTitle: "Nothing stirs", emptyText: "Wait, or travel elsewhere.", anywhere: "Anywhere", onRoute: "On this route", island: " (island)", only: " only", rest: h => `Rest / wait (${h}h): redraw`,
  // side actions
  seaHint: "You are between ports. Something is happening on the water: pick a card.", yourself: "Yourself", masturbate: n => `Masturbate: relieve lust (now ${n}, 1h)`,
  sleepBunk: h => `Sleep in your bunk (${h}h, free)`, setSail: "Set sail", sailTo: (name, h) => `Sail to ${name} (${h}h)`, ashore: "Ashore", disembark: place => `Disembark to the ${place}`,
  services: "Services", walk: "Walk", goTo: (name, h) => `Go to ${name}${h ? ` (${h}h)` : ""}`, lookAround: "Look around",
  talking: "Talking", talkLeave: "(Leave.)", talkHint: "Pick a numbered line under the text.",
  talkCheck: c => `${c.label} ${c.dc} \u2013 ${c.passed ? "passed" : Math.round(c.pct) + "%"}${c.red ? ", red" : ""}${c.mods ? `, ${c.mods > 0 ? "+" : ""}${Math.round(c.mods)} form` : ""}`,
  // dialogue transcript: speaker separator ("NAME - line"), your echo name, the person view's back line (prose tags; [npchim] is that NPC)
  youName: "YOU", sep: " \u2013 ", leaveNpc: "Leave [npchim] be.", npcIntroMissing: n => `[placeholder: a short intro for the ${n}]`,
  // overlays
  lookTitle: name => `Character Sheet \u2013 ${name}`, trulyName: (a, b) => `${a} (truly ${b})`, knownAs: n => `People here know you as ${n}.`, tabs: { body: "Appearance", measure: "Measurements", deck: "Deck", records: "Records", pack: "Pack" }, close: "Close", done: "Done",
  packEmpty: "Your pack is empty.", use: "Use", notNow: "Not while something is happening", goBy: "You go by", tags: "Tags", flags: "Flags", noFlags: "No flags.", reason: "Reason",
  settingsTitle: "Content settings", settingsNote: "Stored in this browser only. They apply immediately.",
  setHide: "Hide explicit text (scenes fade to black; appearance is reduced to a summary)", setTheft: "Disable body swaps (the Imp does not offer the Deal)",
  setBad: "Disable bad ends (you are pulled back from the edge)", setDev: "Developer mode (shows transformation progress and the Debug button)",
  menuKeys: "Arrows to move · Enter to choose · Esc to go back", menuContinue: "Continue", menuNew: "New Game", menuLoad: "Load", menuImport: "Import save file", menuResume: "Back to game", menuDev: "Dev launcher",
  savesTitle: "Saves", slotAuto: "Autosave", slotN: n => "Slot " + n, slotEmpty: "Empty", slotWhen: (d, t, loc) => `Day ${d}, ${t}${loc ? " - " + loc : ""}`,
  slotSave: "Save", slotLoad: "Load", slotExport: "Export", slotDelete: "Delete", exportCurrent: "Export current game", back: "Back",
  confirmOverwrite: "Overwrite this slot?", confirmLoad: "Load this save? Unsaved progress is lost.", confirmDelete: "Delete this save?", confirmMenu: "Go to the main menu? Unsaved progress is lost.",
  deckWhy: { lust: "Your lust gets the better of you.", mental: "Your mind slips.", daily: "Your body pulls at your instincts.", gain: "Your new shape pulls at your moves.", event: "This pulls at your moves.", drift: "Your moves shift." },
  npcUnlocked: n => `(placeholder) You can find the ${n.toLowerCase()} around here now.`,
  shipStolen: "Your ship is gone. Someone sailed off in her.", charterTo: (n, c) => `Charter passage to ${n} (${c} coin)`, charterPoor: "You can't afford the passage.",
  charterBooked: n => `(placeholder) You pay for passage to ${n} and wait on the dock for the boat to leave.`,
  shipTaken: "(placeholder) Over the boards you watch your old body stroll down the jetty, cast off your ship's lines, and sail out of the harbour in her.",
  shipBackHunt: "(placeholder) With them beaten, you take back your ship's papers and keys. She's yours again, tied up at the dock.",
  shipBackOffice: "(placeholder) Word comes from the harbour office: the Crown has brought your ship in. She's waiting at the dock.",
  
  whoTitle: "Who are you?", name: "Name", proLabel: "Pronouns", attractedTo: "Attracted to", attractedNote: "(nudges lust dealt and taken against enemies you are, or are not, attracted to)", origin: "Origin", bodyLabel: "Body",
  sexF: "female (pussy, breasts)", sexM: "male (cock, flat chest)", originNote: "Origins are soft defaults: a starting body and stat lean. Any part of it can be transformed away.", begin: "Begin",
  proOpts: [["he", "he/him"], ["she", "she/her"], ["they", "they/them"]]
};
const US = UI_STRINGS;
