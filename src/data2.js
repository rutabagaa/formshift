
// ---------------------------------------------------------------- CARDS
// fx kinds: dmg, block, lust (apply to target), selfLust (+gain/-lose), draw, heal.
// flags: exhaust, clear (clears compulsion). fx may carry  if:{cond}  (tag, enemyLustGte, lustGte, ...)
// Card text is hand-written; the test-suite lints it against fx so they cannot drift.
const CARDS = {
  "Strike":   { cost: 1, fx: [{ k: "dmg", n: 6 }], text: "Deal 6 damage." },
  "Defend":   { cost: 1, fx: [{ k: "block", n: 5 }], text: "Gain 5 block." },
  "Focus":    { cost: 1, fx: [{ k: "selfLust", n: -8 }, { k: "block", n: 2 }], clear: true, text: "Lose 8 lust. Gain 2 block. Clear your head: 2 swapped cards turn back." },
  "Analyze":  { cost: 0, fx: [{ k: "draw", n: 1 }, { k: "block", n: 2 }], text: "Draw 1 card. Gain 2 block." },
  "Cold Logic": { cost: 1, fx: [{ k: "block", n: 6 }, { k: "selfLust", n: -6 }], text: "Gain 6 block. Lose 6 lust." },
  "Flirt":    { cost: 1, fx: [{ k: "lust", n: 4 }], text: "Apply 4 lust." },
  "Gnaw":     { cost: 0, fx: [{ k: "dmg", n: 3 }], text: "Deal 3 damage." },
  "Dirty Trick": { cost: 1, fx: [{ k: "dmg", n: 3 }, { k: "block", n: 3 }], text: "Deal 3 damage. Gain 3 block." },
  "Blood Frenzy": { cost: 0, exhaust: true, fx: [{ k: "dmg", n: 7 }, { k: "selfDmg", n: 3 }], text: "Deal 7 damage. Lose 3 HP. Exhaust." },
  "Reckless Charge": { cost: 1, retain: true, fx: [{ k: "dmg", n: 11 }, { k: "selfDmg", n: 5 }], text: "Deal 11 damage. Lose 5 HP. Retain." },
  "Hasty Bargain": { cost: 0, fx: [{ k: "draw", n: 2 }, { k: "selfLust", n: 4 }], text: "Draw 2 cards. Gain 4 lust." },
  "Rake":     { cost: 1, fx: [{ k: "dmg", n: 8 }], text: "Deal 8 damage." },
  "Peck":     { cost: 0, fx: [{ k: "dmg", n: 2 }], text: "Deal 2 damage." },
  "Gore":     { cost: 2, retain: true, fx: [{ k: "dmg", n: 10 }], text: "Deal 10 damage. Retain." },
  "Charge":   { cost: 2, retain: true, fx: [{ k: "dmg", n: 8 }, { k: "dmg", n: 6, if: { tag: "taur" } }], text: "Deal 8 damage. If taur, +6 damage. Retain." },
  "Trample":  { cost: 2, fx: [{ k: "dmg", n: 5 }, { k: "block", n: 3 }], text: "Deal 5 damage. Gain 3 block." },
  "Hoof Kick": { cost: 1, fx: [{ k: "dmg", n: 6 }], text: "Deal 6 damage." },
  "Skitter":  { cost: 1, fx: [{ k: "block", n: 4 }, { k: "draw", n: 1 }], text: "Gain 4 block. Draw 1 card." },
  "Pounce":   { cost: 2, fx: [{ k: "dmg", n: 6 }, { k: "lust", n: 4 }], text: "Deal 6 damage. Apply 4 lust." },
  "Wingbeat": { cost: 1, fx: [{ k: "dmg", n: 2 }, { k: "block", n: 4 }], text: "Deal 2 damage. Gain 4 block." },
  "Dive":     { cost: 2, retain: true, exhaust: true, fx: [{ k: "dmg", n: 12 }], text: "Deal 12 damage. Exhaust. Retain." },
  "Purr":     { cost: 1, fx: [{ k: "lust", n: 4 }, { k: "block", n: 3 }], text: "Apply 4 lust. Gain 3 block." },
  "Tease":    { cost: 1, fx: [{ k: "lust", n: 5 }, { k: "lust", n: 3, if: { enemyLustGte: 30 } }], text: "Apply 5 lust. If the enemy has 30+ lust, +3 lust." },
  "Touch":    { cost: 1, fx: [{ k: "lust", n: 6 }, { k: "selfLust", n: 2 }], text: "Apply 6 lust. Gain 2 lust." },
  "Lustful Strike": { cost: 1, fx: [{ k: "dmg", n: 4 }, { k: "lust", n: 4 }], text: "Deal 4 damage. Apply 4 lust." },
  "Seduce":   { cost: 2, retain: true, fx: [{ k: "lust", n: 10 }, { k: "draw", n: 1 }], text: "Apply 10 lust. Draw 1 card. Retain." },
  "Feed":     { cost: 1, fx: [{ k: "dmg", n: 5 }, { k: "heal", n: 5 }], text: "Deal 5 damage. Heal 5 HP." },
  "Musk":     { cost: 1, fx: [{ k: "lust", n: 4 }, { k: "draw", n: 1 }], text: "Apply 4 lust. Draw 1 card." },
  "Infernal Embrace": { cost: 2, exhaust: true, fx: [{ k: "lust", n: 16 }, { k: "selfLust", n: 4 }], text: "Apply 16 lust. Gain 4 lust. Exhaust." },
  "Rut Display": { cost: 1, fx: [{ k: "lust", n: 6 }, { k: "lust", n: 3, if: { tag: "taur" } }], text: "Apply 6 lust. If taur, +3 lust." },
  "Preen":    { cost: 0, fx: [{ k: "lust", n: 2 }], text: "Apply 2 lust." },
  // --- transformation cards: clean by default (effect + TF pressure); two carry a self-lust cost.
  // "+1 <form> pressure": 3 pressure on one form converts one more part of your body toward it.
  "Gutter Surge":  { cost: 1, tf: true, fx: [{ k: "dmg", n: 7, scale: { sp: "rat", n: 1 } }, { k: "pressure", form: "rat", n: 1 }], text: "Deal 7 damage, +1 per rat part. +1 rat pressure." },
  "Musk Bloom":    { cost: 1, tf: true, fx: [{ k: "lust", n: 6, scale: { sp: "rat", n: 1 } }, { k: "selfLust", n: 3 }, { k: "pressure", form: "rat", n: 1 }], text: "Apply 6 lust, +1 per rat part. Gain 3 lust. +1 rat pressure." },
  "Ember Surge":   { cost: 1, tf: true, fx: [{ k: "dmg", n: 6, scale: { sp: "demon", n: 1 } }, { k: "block", n: 3 }, { k: "pressure", form: "demon", n: 1 }], text: "Deal 6 damage, +1 per demon part. Gain 3 block. +1 demon pressure." },
  "Infernal Heat": { cost: 2, tf: true, fx: [{ k: "lust", n: 11, scale: { sp: "demon", n: 1 } }, { k: "selfLust", n: 4 }, { k: "pressure", form: "demon", n: 1 }], text: "Apply 11 lust, +1 per demon part. Gain 4 lust. +1 demon pressure." },
  "Antler Rush":   { cost: 1, tf: true, fx: [{ k: "dmg", n: 9, scale: { sp: "stag", n: 1 } }, { k: "pressure", form: "stag", n: 1 }], text: "Deal 9 damage, +1 per stag part. +1 stag pressure." },
  "Feather Storm": { cost: 1, tf: true, fx: [{ k: "dmg", n: 4, scale: { sp: "corvid", n: 1 } }, { k: "draw", n: 1 }, { k: "pressure", form: "corvid", n: 1 }], text: "Deal 4 damage, +1 per corvid part. Draw 1 card. +1 corvid pressure." },
  "Shake It Off":  { cost: 1, fx: [{ k: "exorcise" }, { k: "block", n: 3 }], text: "Exhaust a curse in hand. Gain 3 block." },
  // --- CURSES (distinct frame). trig: when = onDraw | handEnd. unplayable cards can only be removed outside combat.
  // needTag: the curse only applies to bodies with that tag. removeCost: coin price at a healer (default 12).
  "Needy":   { curse: true, cost: 1, exhaust: true, fx: [], trig: [{ when: "handEnd", k: "selfLust", n: 3 }], text: "Curse. At end of turn, if in hand: Gain 3 lust. Exhaust." },
  "Rut":    { curse: true, cost: 2, exhaust: true, fx: [], trig: [{ when: "handEnd", k: "selfLust", n: 5 }], text: "Curse. At end of turn, if in hand: Gain 5 lust. Exhaust." },
  "Sensitive Spot": { curse: true, cost: 0, unplayable: true, fx: [], trig: [{ when: "onDraw", k: "selfLust", n: 3 }], text: "Curse. Unplayable. When drawn: Gain 3 lust." },
  "Twitchy Tail": { curse: true, cost: 0, unplayable: true, needTag: "tailed", fx: [], trig: [{ when: "handEnd", k: "handMinus", n: 1 }], text: "Curse. Unplayable. At end of turn, if in hand: Next turn's hand has 1 fewer card." },
  "Unwanted Erection": { curse: true, cost: 2, exhaust: true, needTag: "cock", fx: [], trig: [{ when: "onDraw", k: "selfLust", n: 2 }], text: "Curse. When drawn: Gain 2 lust. Exhaust." },
  "Distracting Bounce": { curse: true, cost: 0, unplayable: true, needTag: "breasts", fx: [], trig: [{ when: "onDraw", k: "energy", n: -1 }], text: "Curse. Unplayable. When drawn: Lose 1 energy." },
  "Demon's Brand": { curse: true, cost: 0, unplayable: true, removeCost: 35, fx: [], trig: [{ when: "onDraw", k: "energy", n: -1 }, { when: "handEnd", k: "selfLust", n: 2 }], text: "Curse. Unplayable. When drawn: Lose 1 energy. At end of turn, if in hand: Gain 2 lust." },
  "Swarm Call":   { cost: 2, tf: true, fx: [{ k: "dmg", n: 10, scale: { sp: "rat", n: 1 } }, { k: "lust", n: 5 }, { k: "pressure", form: "rat", n: 1 }], text: "Deal 10 damage, +1 per rat part. Apply 5 lust. +1 rat pressure." },
  "Brimstone Kiss": { cost: 2, tf: true, fx: [{ k: "lust", n: 12, scale: { sp: "demon", n: 1 } }, { k: "selfLust", n: 5 }, { k: "pressure", form: "demon", n: 1 }], text: "Apply 12 lust, +1 per demon part. Gain 5 lust. +1 demon pressure." },
  "Stampede":     { cost: 2, tf: true, fx: [{ k: "dmg", n: 12, scale: { sp: "stag", n: 1 } }, { k: "block", n: 4 }, { k: "pressure", form: "stag", n: 1 }], text: "Deal 12 damage, +1 per stag part. Gain 4 block. +1 stag pressure." },
  "Murder Storm": { cost: 1, tf: true, fx: [{ k: "dmg", n: 4, scale: { sp: "corvid", n: 1 } }, { k: "draw", n: 1 }, { k: "pressure", form: "corvid", n: 1 }], text: "Deal 4 damage, +1 per corvid part. Draw 1 card. +1 corvid pressure." },
  // ---- LUST TAKEOVER cards: never in your deck. As Lust climbs during a fight, ordinary cards in your hand and draw pile are
  // swapped for these (see updateTakeover). They revert when the fight ends. level = first takeover level that can produce it.
  "Distracted":        { takeover: true, level: 1, cost: 1, unplayable: true, fx: [], trig: [{ when: "handEnd", k: "selfLust", n: 2 }], text: "Unplayable. At end of turn, if in hand: Gain 2 lust.", flavor: "You lost the plan three seconds ago. Your skin is louder than your thoughts." },
  "Touch Yourself":    { takeover: true, level: 1, cost: 0, fx: [{ k: "selfLust", n: 5 }], text: "Gain 5 lust.", flavor: "Your hand is already there. You don't remember sending it." },
  "Beg":               { takeover: true, level: 2, cost: 1, fx: [{ k: "selfLust", n: 8 }], text: "Gain 8 lust.", flavor: "\"Please\" comes out of your mouth before the rest of you has agreed to anything." },
  "Present Yourself":  { takeover: true, level: 3, cost: 1, notTag: "taur", fx: [{ k: "selfLust", n: 10 }], text: "Gain 10 lust.", flavor: "You turn, bend, and stick it out. The fight is still going on. You are not a part of it." },
  "Raise Your Rump":   { takeover: true, level: 3, cost: 1, needTag: "taur", fx: [{ k: "selfLust", n: 12 }], text: "Gain 12 lust.", flavor: "Your tail goes up and your forelegs go down. Your hindquarters have apparently made a decision." },
  "Moan":              { takeover: true, level: 4, cost: 1, fx: [{ k: "selfLust", n: 9 }], text: "Gain 9 lust.", flavor: "The sound that comes out of you is not a battle cry." },
  "Drop To Your Knees": { takeover: true, level: 5, cost: 0, fx: [{ k: "selfLust", n: 15 }], text: "Gain 15 lust.", flavor: "Your legs fold on their own. Floor, then hands, then whatever comes next." },
  "Give In":           { takeover: true, level: 6, cost: 0, fx: [{ k: "selfLust", n: 30 }], text: "Gain 30 lust.", flavor: "There is nothing left in your head but yes." },
  "Stroke Yourself":   { takeover: true, level: 2, cost: 0, needTag: "cock", fx: [{ k: "selfLust", n: 7 }], text: "Gain 7 lust.", flavor: "One slow pull, base to tip. Then another. You are in a fight." },
  "Rub Yourself":      { takeover: true, level: 2, cost: 0, needTag: "pussy", fx: [{ k: "selfLust", n: 7 }], text: "Gain 7 lust.", flavor: "Two fingers, flat, slow circles. Your thighs close around your own wrist." },
  "Grope Your Chest":  { takeover: true, level: 2, cost: 0, needTag: "breasts", fx: [{ k: "selfLust", n: 6 }], text: "Gain 6 lust.", flavor: "You squeeze, thumb across the nipple, and your breath catches." },
  "Tail Between Your Legs": { takeover: true, level: 2, cost: 0, needTag: "tailed", fx: [{ k: "selfLust", n: 6 }], text: "Gain 6 lust.", flavor: "Your tail curls up between your thighs and starts working, and you let it." },
  "In The Way":        { takeover: true, level: 1, cost: 0, unplayable: true, needTag: "bigcock", fx: [], trig: [{ when: "handEnd", k: "selfLust", n: 3 }], text: "Unplayable. At end of turn, if in hand: Gain 3 lust.", flavor: "It is hard, it is long, and it is pressed against everything you try to do." },
  "Heavy Chest":       { takeover: true, level: 1, cost: 0, unplayable: true, needTag: "bigbust", fx: [], trig: [{ when: "handEnd", k: "selfLust", n: 3 }], text: "Unplayable. At end of turn, if in hand: Gain 3 lust.", flavor: "Every step swings them, and every swing is a hand on your nipples." },
  "Swaying Hips":      { takeover: true, level: 1, cost: 0, unplayable: true, needTag: "bigass", fx: [], trig: [{ when: "handEnd", k: "selfLust", n: 2 }], text: "Unplayable. At end of turn, if in hand: Gain 2 lust.", flavor: "You can feel how you walk. Everyone else can see it." },
  "Hooves Shuffling":  { takeover: true, level: 1, cost: 0, unplayable: true, needTag: "taur", fx: [], trig: [{ when: "handEnd", k: "selfLust", n: 2 }], text: "Unplayable. At end of turn, if in hand: Gain 2 lust.", flavor: "You keep shifting your weight from hoof to hoof, and your barrel is warm and your flanks are twitching." },
  "Dripping":          { takeover: true, level: 1, cost: 0, unplayable: true, needTag: "pussy", fx: [], trig: [{ when: "handEnd", k: "selfLust", n: 2 }], text: "Unplayable. At end of turn, if in hand: Gain 2 lust.", flavor: "Wet down the inside of one thigh, and you know it shows." },
  "Intrusive Thought": { cost: 0, fx: [{ k: "selfLust", n: 5 }], exhaust: true, junk: true, text: "Gain 5 lust. Exhaust." }
};
// Base deck + stat-derived additions (in priority order; the last ones are dropped first when the
// sexual-card cap is hit -- see buildDeck).
const BASE_DECK = ["Strike", "Strike", "Defend", "Defend", "Focus", "Flirt"];
const STAT_CARDS = [
  { card: "Tease",  cond: { anyOf: [{ lustGte: 20 }, { corrGte: 10 }] } },
  { card: "Touch",  cond: { lustGte: 40 } },
  { card: "Lustful Strike", cond: { corrGte: 15 } },
  { card: "Seduce", cond: { corrGte: 30 } },
  { card: "Feed",   cond: { corrGte: 50 } },
  { card: "Cold Logic", cond: { mentalGte: 70 } },
  { card: "Gutter Surge", cond: { spGte: ["rat", 2] } }, { card: "Musk Bloom", cond: { spGte: ["rat", 2] } },
  { card: "Ember Surge", cond: { spGte: ["demon", 2] } }, { card: "Infernal Heat", cond: { spGte: ["demon", 2] } },
  { card: "Antler Rush", cond: { spGte: ["stag", 2] } }, { card: "Feather Storm", cond: { spGte: ["corvid", 2] } },
  { card: "Swarm Call", cond: { spGte: ["rat", 4] } }, { card: "Brimstone Kiss", cond: { spGte: ["demon", 4] } },
  { card: "Stampede", cond: { spGte: ["stag", 4] } }, { card: "Murder Storm", cond: { spGte: ["corvid", 4] } },
  { card: "Shake It Off", cond: { hasCurse: true } },
  { card: "Focus",  cond: { lustGte: 60 } },
  { card: "Intrusive Thought", cond: { mentalLt: 30 } },
  { card: "Intrusive Thought", cond: { mentalLt: 15 } }
];
const TF_PRESSURE_THRESHOLD = 3;   // pressure needed to convert one more part
const ATTUNE_PARTS = 4;           // visible parts of one species that make you 'attuned' (double TF pressure)
const MAX_CURSES = 4;             // persistent curses carried at once
// TF thresholds: first time your body meets the condition (via a transformation), you gain the curse (once per run).
const TF_CURSES = [
  { id: "tail", when: { tag: "tailed" }, pool: ["Twitchy Tail"] },
  { id: "bounce", when: { allOf: [{ tag: "taur" }, { tag: "breasts" }] }, pool: ["Distracting Bounce"] },
  { id: "erection", when: { allOf: [{ tag: "cock" }, { tag: "monstrous" }] }, pool: ["Unwanted Erection"] },
  { id: "needy", when: { tag: "demon" }, pool: ["Needy"] }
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
// corruptionOnLoss: the ONLY way an enemy raises Corruption, and only demons have it. (Victory never does.)
const ENEMIES = {
  bruiser: { name: "Hired Bruiser", sex: "m", hp: 88, tags: ["human", "muscle"], corruptionOnLoss: 0, lossCurse: null,
    lust: { max: 0, resist: 1, likes: [], dislikes: ["monstrous"], note: "[placeholder] Lust-immune template." },
    desc: `[placeholder: describe the hired bruiser]. He is here to hurt you for coin.`,
    pattern: [{ name: "Heavy Swing", dmg: 23 }, { name: "Brace", block: 10 }, { name: "Shove", dmg: 13, mental: 4 }] },
  scavenger: { name: "Pier Scavenger", sex: "m", hp: 80, tags: ["rat", "vermin"], corruptionOnLoss: 0, lossCurse: ["Needy"],
    lust: { max: 58, resist: -0.25, likes: ["small", "rat"], dislikes: [], note: "[placeholder] Weak to lust, shuffles Needy into your deck." },
    desc: `[placeholder: describe the pier scavenger]. He is grinning at you.`,
    pattern: [{ name: "Gnaw", dmg: 21 }, { name: "Skitter", block: 7 }, { name: "Dirty Rush", dmg: 10, lust: 14, curse: ["Needy"] }] },
  imp: { name: "Contract Imp", sex: "f", hp: 94, tags: ["demon", "supernatural"], corruptionOnLoss: 22, lossCurse: ["Demon's Brand"],
    lust: { max: 90, resist: 0.3, likes: [], dislikes: [], note: "[placeholder] Demon. Losing to it costs Corruption and brands you." },
    desc: `[placeholder: describe the contract imp]. She is holding out a pen.`,
    pattern: [{ name: "Fine Print", block: 10 }, { name: "Hellfire Claw", dmg: 22 }, { name: "Silken Offer", lust: 14, mental: 4, curse: ["Rut"] }, { name: "Hellfire Claw", dmg: 26 }] },
  fiend: { name: "Cinder Fiend", sex: "f", hp: 72, tags: ["demon", "supernatural"], corruptionOnLoss: 18, lossCurse: ["Sensitive Spot"],
    lust: { max: 65, resist: 0.5, likes: ["corrupt"], dislikes: [], note: "[placeholder] Demon. Mental drain, lust-resistant." },
    desc: `[placeholder: describe the cinder fiend]. It is made of smoke and ash.`,
    pattern: [{ name: "Ash Grasp", dmg: 18 }, { name: "Whisper", mental: 6, lust: 7, curse: ["Sensitive Spot"] }, { name: "Choke", dmg: 25 }] },
  warden: { name: "Field Warden", sex: "f", hp: 90, tags: ["stag", "taur", "supernatural"], corruptionOnLoss: 0, lossCurse: ["Rut"],
    lust: { max: 83, resist: 0.15, likes: ["human", "passing"], dislikes: ["rat", "vermin"], note: "[placeholder] Stag-taur. Charges for big damage." },
    desc: `[placeholder: describe the field warden]. She is a stag-taur with a spear.`,
    pattern: [{ name: "Stalk", block: 8 }, { name: "Spear Jab", dmg: 15 }, { name: "Charge", dmg: 24 }] },
  thief: { name: "Skin-thief", sex: null, hp: 86, tags: ["supernatural", "doppel"], corruptionOnLoss: 0, lossCurse: null, theft: true,
    lust: { max: 60, resist: 0, likes: ["passing"], dislikes: [], note: "It wants what you are wearing." },
    desc: `[placeholder: describe the skin-thief]. It is wearing a face it hasn't finished choosing.`,
    pattern: [{ name: "Slip", dmg: 22 }, { name: "Mimic", block: 8 }, { name: "Wear Your Face", dmg: 11, mental: 5, curse: ["Twitchy Tail", "Distracting Bounce"] }] },
  wraith: { name: "Fog Wraith", sex: null, hp: 70, tags: ["spirit", "supernatural"], corruptionOnLoss: 0, lossCurse: ["Sensitive Spot"],
    lust: { max: 65, resist: 0.5, likes: [], dislikes: [], note: "[placeholder] Spirit. Barely a body." },
    desc: `[placeholder: describe the fog wraith]. It drifts closer.`,
    pattern: [{ name: "Cold Grasp", dmg: 18 }, { name: "Whisper", mental: 6, lust: 7, curse: ["Sensitive Spot"] }, { name: "Choke", dmg: 24 }] }
};
const BAD_ENDS = {
  fallen: { title: "Corruption", text: `[placeholder: bad end. Your Corruption reached 100 and you stopped being someone who could come back from it.]` },
  hollow: { title: "Hollow", text: `[placeholder: bad end. Your Mental ran out and nothing in you minds anymore.]` }
};
