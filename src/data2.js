
// ---------------------------------------------------------------- CARDS
// fx kinds: dmg, block, lust (apply to target), selfLust (+gain/-lose), draw, heal.
// flags: exhaust, clear (clears compulsion). fx may carry  if:{cond}  (tag, enemyLustGte, lustGte, ...)
// Card text is hand-written; the test-suite lints it against fx so they cannot drift.
const CARDS = {
  // --- generic baseline set (v0.6): plain names, plain text. Bespoke per-species cards come later.
  // attacks
  "Strike":   { cost: 1, fx: [{ k: "dmg", n: 6 }], text: "Deal 6 damage." },
  "Light Strike": { cost: 0, fx: [{ k: "dmg", n: 2 }], text: "Deal 2 damage." },
  "Quick Strike": { cost: 0, fx: [{ k: "dmg", n: 3 }], text: "Deal 3 damage." },
  "Hard Strike": { cost: 1, fx: [{ k: "dmg", n: 8 }], text: "Deal 8 damage." },
  "Heavy Strike": { cost: 2, retain: true, fx: [{ k: "dmg", n: 10 }], text: "Deal 10 damage. Retain." },
  "Wild Strike": { cost: 0, exhaust: true, fx: [{ k: "dmg", n: 7 }, { k: "selfDmg", n: 3 }], text: "Deal 7 damage. Lose 3 HP. Exhaust." },
  "Reckless Strike": { cost: 1, retain: true, fx: [{ k: "dmg", n: 11 }, { k: "selfDmg", n: 5 }], text: "Deal 11 damage. Lose 5 HP. Retain." },
  "Charge":   { cost: 2, retain: true, fx: [{ k: "dmg", n: 8 }, { k: "dmg", n: 6, if: { tag: "taur" } }], text: "Deal 8 damage. If taur, +6 damage. Retain." },
  "Finisher": { cost: 2, retain: true, exhaust: true, fx: [{ k: "dmg", n: 12 }], text: "Deal 12 damage. Exhaust. Retain." },
  // block and utility
  "Defend":   { cost: 1, fx: [{ k: "block", n: 5 }], text: "Gain 5 block." },
  "Focus":    { cost: 1, fx: [{ k: "selfLust", n: -8 }, { k: "block", n: 2 }], clear: true, text: "Lose 8 lust. Gain 2 block. Clear your head: 2 swapped cards turn back." },
  "Analyze":  { cost: 0, fx: [{ k: "draw", n: 1 }, { k: "block", n: 2 }], text: "Draw 1 card. Gain 2 block." },
  "Cold Logic": { cost: 1, fx: [{ k: "block", n: 6 }, { k: "selfLust", n: -6 }], text: "Gain 6 block. Lose 6 lust." },
  "Sidestep": { cost: 1, fx: [{ k: "block", n: 4 }, { k: "draw", n: 1 }], text: "Gain 4 block. Draw 1 card." },
  "Gamble":   { cost: 0, fx: [{ k: "draw", n: 2 }, { k: "selfLust", n: 4 }], text: "Draw 2 cards. Gain 4 lust." },
  "Drain":    { cost: 1, fx: [{ k: "dmg", n: 5 }, { k: "heal", n: 5 }], text: "Deal 5 damage. Heal 5 HP." },
  // attack and block
  "Feint":    { cost: 1, fx: [{ k: "dmg", n: 3 }, { k: "block", n: 3 }], text: "Deal 3 damage. Gain 3 block." },
  "Guarded Strike": { cost: 1, fx: [{ k: "dmg", n: 2 }, { k: "block", n: 4 }], text: "Deal 2 damage. Gain 4 block." },
  "Press On": { cost: 2, fx: [{ k: "dmg", n: 5 }, { k: "block", n: 3 }], text: "Deal 5 damage. Gain 3 block." },
  "Kick":     { cost: 1, fx: [{ k: "dmg", n: 6 }], text: "Deal 6 damage." },
  // lust (tease) cards
  "Flirt":    { cost: 1, fx: [{ k: "lust", n: 4 }], text: "Apply 4 lust." },
  "Wink":     { cost: 0, fx: [{ k: "lust", n: 2 }], text: "Apply 2 lust." },
  "Tease":    { cost: 1, fx: [{ k: "lust", n: 5 }, { k: "lust", n: 3, if: { enemyLustGte: 30 } }], text: "Apply 5 lust. If the enemy has 30+ lust, +3 lust." },
  "Tempt":    { cost: 1, fx: [{ k: "lust", n: 4 }, { k: "draw", n: 1 }], text: "Apply 4 lust. Draw 1 card." },
  "Charm":    { cost: 1, fx: [{ k: "lust", n: 4 }, { k: "block", n: 3 }], text: "Apply 4 lust. Gain 3 block." },
  "Touch":    { cost: 1, fx: [{ k: "lust", n: 6 }, { k: "selfLust", n: 2 }], text: "Apply 6 lust. Gain 2 lust." },
  "Show Off": { cost: 1, fx: [{ k: "lust", n: 6 }, { k: "lust", n: 3, if: { tag: "taur" } }], text: "Apply 6 lust. If taur, +3 lust." },
  "Lustful Strike": { cost: 1, fx: [{ k: "dmg", n: 4 }, { k: "lust", n: 4 }], text: "Deal 4 damage. Apply 4 lust." },
  "Combo":    { cost: 2, fx: [{ k: "dmg", n: 6 }, { k: "lust", n: 4 }], text: "Deal 6 damage. Apply 4 lust." },
  "Seduce":   { cost: 2, retain: true, fx: [{ k: "lust", n: 10 }, { k: "draw", n: 1 }], text: "Apply 10 lust. Draw 1 card. Retain." },
  "Full Tease": { cost: 2, exhaust: true, fx: [{ k: "lust", n: 16 }, { k: "selfLust", n: 4 }], text: "Apply 16 lust. Gain 4 lust. Exhaust." },
  // --- transformation cards (generic names): effect + TF pressure; two carry a self-lust cost.
  // "+1 <form> pressure": 3 pressure on one form converts one more part of your body toward it.
  "Rat Strike":   { cost: 1, tf: true, fx: [{ k: "dmg", n: 7, scale: { sp: "rat", n: 1 } }, { k: "pressure", form: "rat", n: 1 }], text: "Deal 7 damage, +1 per rat part. +1 rat pressure." },
  "Rat Tease":    { cost: 1, tf: true, fx: [{ k: "lust", n: 6, scale: { sp: "rat", n: 1 } }, { k: "selfLust", n: 3 }, { k: "pressure", form: "rat", n: 1 }], text: "Apply 6 lust, +1 per rat part. Gain 3 lust. +1 rat pressure." },
  "Demon Strike": { cost: 1, tf: true, fx: [{ k: "dmg", n: 6, scale: { sp: "demon", n: 1 } }, { k: "block", n: 3 }, { k: "pressure", form: "demon", n: 1 }], text: "Deal 6 damage, +1 per demon part. Gain 3 block. +1 demon pressure." },
  "Demon Tease":  { cost: 2, tf: true, fx: [{ k: "lust", n: 11, scale: { sp: "demon", n: 1 } }, { k: "selfLust", n: 4 }, { k: "pressure", form: "demon", n: 1 }], text: "Apply 11 lust, +1 per demon part. Gain 4 lust. +1 demon pressure." },
  "Stag Strike":  { cost: 1, tf: true, fx: [{ k: "dmg", n: 9, scale: { sp: "stag", n: 1 } }, { k: "pressure", form: "stag", n: 1 }], text: "Deal 9 damage, +1 per stag part. +1 stag pressure." },
  "Corvid Strike": { cost: 1, tf: true, fx: [{ k: "dmg", n: 4, scale: { sp: "corvid", n: 1 } }, { k: "draw", n: 1 }, { k: "pressure", form: "corvid", n: 1 }], text: "Deal 4 damage, +1 per corvid part. Draw 1 card. +1 corvid pressure." },
  "Rat Surge":    { cost: 2, tf: true, fx: [{ k: "dmg", n: 10, scale: { sp: "rat", n: 1 } }, { k: "lust", n: 5 }, { k: "pressure", form: "rat", n: 1 }], text: "Deal 10 damage, +1 per rat part. Apply 5 lust. +1 rat pressure." },
  "Demon Surge":  { cost: 2, tf: true, fx: [{ k: "lust", n: 12, scale: { sp: "demon", n: 1 } }, { k: "selfLust", n: 5 }, { k: "pressure", form: "demon", n: 1 }], text: "Apply 12 lust, +1 per demon part. Gain 5 lust. +1 demon pressure." },
  "Stag Surge":   { cost: 2, tf: true, fx: [{ k: "dmg", n: 12, scale: { sp: "stag", n: 1 } }, { k: "block", n: 4 }, { k: "pressure", form: "stag", n: 1 }], text: "Deal 12 damage, +1 per stag part. Gain 4 block. +1 stag pressure." },
  "Corvid Surge": { cost: 1, tf: true, fx: [{ k: "dmg", n: 4, scale: { sp: "corvid", n: 1 } }, { k: "draw", n: 1 }, { k: "pressure", form: "corvid", n: 1 }], text: "Deal 4 damage, +1 per corvid part. Draw 1 card. +1 corvid pressure." },
  // ---- LUST TAKEOVER cards: never in your deck. As Lust climbs during a fight, ordinary cards in your hand and draw pile are
  // swapped for these (see updateTakeover). They revert when the fight ends. level = first takeover level that can produce it.
  // needAny: the card only appears if the body has at least one of those tags.
  "Distracted":        { takeover: true, level: 1, cost: 1, unplayable: true, fx: [], trig: [{ when: "handEnd", k: "selfLust", n: 2 }], text: "Unplayable. At end of turn, if in hand: Gain 2 lust." },
  "Aroused":           { takeover: true, level: 1, cost: 0, unplayable: true, fx: [], trig: [{ when: "handEnd", k: "selfLust", n: 2 }], text: "Unplayable. At end of turn, if in hand: Gain 2 lust." },
  "Weighed Down":      { takeover: true, level: 1, cost: 0, unplayable: true, needAny: ["bigcock", "bigbust", "bigass", "taur"], fx: [], trig: [{ when: "handEnd", k: "selfLust", n: 3 }], text: "Unplayable. At end of turn, if in hand: Gain 3 lust." },
  "Touch Yourself":    { takeover: true, level: 1, cost: 0, fx: [{ k: "selfLust", n: 5 }], text: "Gain 5 lust." },
  "Beg":               { takeover: true, level: 2, cost: 1, fx: [{ k: "selfLust", n: 8 }], text: "Gain 8 lust." },
  "Present Yourself":  { takeover: true, level: 3, cost: 1, fx: [{ k: "selfLust", n: 10 }], text: "Gain 10 lust." },
  "Moan":              { takeover: true, level: 4, cost: 1, fx: [{ k: "selfLust", n: 9 }], text: "Gain 9 lust." },
  "Drop To Your Knees": { takeover: true, level: 5, cost: 0, fx: [{ k: "selfLust", n: 15 }], text: "Gain 15 lust." },
  "Give In":           { takeover: true, level: 6, cost: 0, fx: [{ k: "selfLust", n: 30 }], text: "Gain 30 lust." },
  "Intrusive Thought": { cost: 0, fx: [{ k: "selfLust", n: 5 }], exhaust: true, junk: true, text: "Gain 5 lust. Exhaust." }
};
// ---------------------------------------------------------------- CURSES (v0.6)
// Curses are no longer cards. Each is a persistent condition with a real effect, carried in c.curses (max MAX_CURSES) and swapped with the body.
//   mods:      combat/passive modifiers merged into getMods (lustTakenPct, lustDealtPct, openLust = lust you start every fight with,
//              takeoverShift = lust-takeover levels added once Lust is 5+)
//   stats:     overworld stat modifiers (apply to every event check, and to conditional options)
//   hourLust:  Lust gained per hour passing outside combat, up to hourLustCap (never past it)
//   compelLust: while Lust is at least this, sexual cards are compelled (the same rule as very low Mental)
//   removeCost: coin price at a healer (default 12)
// They are rare on purpose: see ENEMIES (lossCurse / lossCurseChance), TF_CURSES and the events that offer one.
const CURSES = {
  "Demon's Brand": { removeCost: 35, mods: { openLust: 10 }, stats: { will: -2 }, text: "You start every fight with +10 lust. Will -2." },
  "Needy": { removeCost: 20, hourLust: 1, hourLustCap: 50, mods: { takeoverShift: 1 }, text: "Lust rises 1 an hour outside combat (up to 50). Lust takeover starts one level earlier (once Lust is 5+)." },
  "Sensitive Spot": { removeCost: 15, mods: { lustTakenPct: 25 }, stats: { grace: -1 }, text: "You take 25% more lust. Grace -1." },
  "Rut": { removeCost: 15, compelLust: 50, stats: { might: 1, charm: 1, wit: -2 }, text: "While Lust is 50+, your sexual cards are compelled. Might +1, Charm +1, Wit -2." }
};
// Base deck + stat-derived additions (in priority order; the last ones are dropped first when the
// sexual-card cap is hit -- see buildDeck).
const BASE_DECK = ["Strike", "Strike", "Defend", "Defend", "Focus", "Flirt"];
const STAT_CARDS = [
  { card: "Tease",  cond: { anyOf: [{ lustGte: 20 }, { corrGte: 10 }] } },
  { card: "Touch",  cond: { lustGte: 40 } },
  { card: "Lustful Strike", cond: { corrGte: 15 } },
  { card: "Seduce", cond: { corrGte: 30 } },
  { card: "Drain",  cond: { corrGte: 50 } },
  { card: "Cold Logic", cond: { mentalGte: 70 } },
  { card: "Rat Strike", cond: { spGte: ["rat", 2] } }, { card: "Rat Tease", cond: { spGte: ["rat", 2] } },
  { card: "Demon Strike", cond: { spGte: ["demon", 2] } }, { card: "Demon Tease", cond: { spGte: ["demon", 2] } },
  { card: "Stag Strike", cond: { spGte: ["stag", 2] } }, { card: "Corvid Strike", cond: { spGte: ["corvid", 2] } },
  { card: "Rat Surge", cond: { spGte: ["rat", 4] } }, { card: "Demon Surge", cond: { spGte: ["demon", 4] } },
  { card: "Stag Surge", cond: { spGte: ["stag", 4] } }, { card: "Corvid Surge", cond: { spGte: ["corvid", 4] } },
  { card: "Focus",  cond: { lustGte: 60 } },
  { card: "Intrusive Thought", cond: { mentalLt: 30 } },
  { card: "Intrusive Thought", cond: { mentalLt: 15 } }
];
const TF_PRESSURE_THRESHOLD = 3;   // pressure needed to convert one more part
const ATTUNE_PARTS = 4;           // visible parts of one species that make you 'attuned' (double TF pressure)
const MAX_CURSES = 4;             // persistent curses carried at once (only 4 exist for now)
// TF thresholds: the first time your body meets the condition (via a transformation), you gain the curse (once per run).
// v0.6: only one is left, so curses stay rare.
const TF_CURSES = [
  { id: "needy", when: { spGte: ["demon", 3] }, pool: ["Needy"] }
];
const SEX_CARD_CAP = 0.4;      // sexual cards may be at most 40% of the deck
const LUST_PER_TURN_CAP = 14;  // incoming lust per enemy action
const TAKEOVER_STEP = 15;           // Lust per takeover level (levels 0-6; level 6 = lust 90+)
const TAKEOVER_MAX = 6;
const COMBAT_MENTAL_FLOOR = 10;   // enemy Mental drain cannot push you below this during a fight (no mid-fight Hollow end)
const LUST_DIMINISH = 0.25;    // each further sexual card in one turn is 25% weaker

// ---------------------------------------------------------------- ITEMS
const ITEMS = {
  sea_charm: { name: "Sea-glass Charm", text: "[placeholder item] A lucky trinket. Lets you slip out of some ambushes." },
  dragon_token: { name: "Dragon Token", text: "[placeholder item] A scale on a cord. Proof you have been to Scalefall." }
};

// ---------------------------------------------------------------- ENEMIES (all names and descriptions are placeholders; the mechanics are the old templates)
// lust: {max, resist (0..1 reduction, 1=immune, negative=weak), likes[], dislikes[]} -- likes/dislikes are body tags.
// sex: "m" | "f" | null. Your orientation nudges lust dealt and taken against sexed enemies (see orientMult).
// lossTf: {form, n}: the transformation a loss applies (null = none; only clearly thematic losses have one, see docs/COMBAT_AUDIT.md).
// lossCurse / lossCurseChance: the curse a loss may give (default chance 1). Curses are rare (see CURSES).
// corruptionOnLoss: the ONLY way an enemy raises Corruption, and only demons have it. (Victory never does.)
const ENEMIES = {
  bruiser: { name: "Hired Bruiser", sex: "m", hp: 88, tags: ["human", "muscle"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 0, resist: 1, likes: [], dislikes: ["monstrous"], note: "[placeholder] Lust-immune template." },
    desc: `[placeholder: describe the hired bruiser]. He is here to hurt you for coin.`,
    pattern: [{ name: "Heavy Swing", dmg: 23 }, { name: "Brace", block: 10 }, { name: "Shove", dmg: 13, mental: 4 }] },
  scavenger: { name: "Pier Scavenger", sex: "m", hp: 80, tags: ["rat", "vermin"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 58, resist: -0.25, likes: ["small", "rat"], dislikes: [], note: "[placeholder] Weak to lust." },
    desc: `[placeholder: describe the pier scavenger]. He is grinning at you.`,
    pattern: [{ name: "Gnaw", dmg: 21 }, { name: "Skitter", block: 7 }, { name: "Dirty Rush", dmg: 10, lust: 14 }] },
  imp: { name: "Contract Imp", sex: "f", hp: 94, tags: ["demon", "supernatural"], corruptionOnLoss: 22, lossCurse: ["Demon's Brand"], lossCurseChance: 1, lossTf: { form: "demon", n: 2 },
    lust: { max: 90, resist: 0.3, likes: [], dislikes: [], note: "[placeholder] Demon. Losing to it costs Corruption and brands you." },
    desc: `[placeholder: describe the contract imp]. She is holding out a pen.`,
    pattern: [{ name: "Fine Print", block: 10 }, { name: "Hellfire Claw", dmg: 22 }, { name: "Silken Offer", lust: 14, mental: 4 }, { name: "Hellfire Claw", dmg: 26 }] },
  fiend: { name: "Cinder Fiend", sex: "f", hp: 72, tags: ["demon", "supernatural"], corruptionOnLoss: 18, lossCurse: ["Sensitive Spot"], lossCurseChance: 0.5, lossTf: { form: "demon", n: 1 },
    lust: { max: 65, resist: 0.5, likes: ["corrupt"], dislikes: [], note: "[placeholder] Demon. Mental drain, lust-resistant." },
    desc: `[placeholder: describe the cinder fiend]. It is made of smoke and ash.`,
    pattern: [{ name: "Ash Grasp", dmg: 18 }, { name: "Whisper", mental: 6, lust: 7 }, { name: "Choke", dmg: 25 }] },
  warden: { name: "Field Warden", sex: "f", hp: 90, tags: ["stag", "taur", "supernatural"], corruptionOnLoss: 0, lossCurse: ["Rut"], lossCurseChance: 0.5, lossTf: null,
    lust: { max: 83, resist: 0.15, likes: ["human", "passing"], dislikes: ["rat", "vermin"], note: "[placeholder] Stag-taur. Charges for big damage." },
    desc: `[placeholder: describe the field warden]. She is a stag-taur with a spear.`,
    pattern: [{ name: "Stalk", block: 8 }, { name: "Spear Jab", dmg: 15 }, { name: "Charge", dmg: 24 }] },
  thief: { name: "Skin-thief", sex: null, hp: 86, tags: ["supernatural", "doppel"], corruptionOnLoss: 0, lossCurse: null, lossTf: null, theft: true,
    lust: { max: 60, resist: 0, likes: ["passing"], dislikes: [], note: "It wants what you are wearing." },
    desc: `[placeholder: describe the skin-thief]. It is wearing a face it hasn't finished choosing.`,
    pattern: [{ name: "Slip", dmg: 22 }, { name: "Mimic", block: 8 }, { name: "Wear Your Face", dmg: 11, mental: 5 }] },
  wraith: { name: "Fog Wraith", sex: null, hp: 70, tags: ["spirit", "supernatural"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 65, resist: 0.5, likes: [], dislikes: [], note: "[placeholder] Spirit. Barely a body." },
    desc: `[placeholder: describe the fog wraith]. It drifts closer.`,
    pattern: [{ name: "Cold Grasp", dmg: 18 }, { name: "Whisper", mental: 6, lust: 7 }, { name: "Choke", dmg: 24 }] }
};
const BAD_ENDS = {
  fallen: { title: "Corruption", text: `[placeholder: bad end. Your Corruption reached 100 and you stopped being someone who could come back from it.]` },
  hollow: { title: "Hollow", text: `[placeholder: bad end. Your Mental ran out and nothing in you minds anymore.]` }
};
