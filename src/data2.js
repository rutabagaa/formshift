
// ---------------------------------------------------------------- CARDS
// fx kinds: dmg, block, lust (apply to target), selfLust (+gain/-lose), draw, heal.
// flags: exhaust, clear (clears compulsion). fx may carry  if:{cond}  (tag, enemyLustGte, lustGte, ...)
// Card text is hand-written; the test-suite lints it against fx so they cannot drift.
const CARDS = {
  "Strike":   { cost: 1, fx: [{ k: "dmg", n: 6 }], text: "Deal 6 damage." },
  "Defend":   { cost: 1, fx: [{ k: "block", n: 5 }], text: "Gain 5 block." },
  "Focus":    { cost: 1, fx: [{ k: "selfLust", n: -8 }, { k: "block", n: 2 }], clear: true, text: "Lose 8 lust. Gain 2 block. Clear your head." },
  "Analyze":  { cost: 0, fx: [{ k: "draw", n: 1 }, { k: "block", n: 2 }], text: "Draw 1 card. Gain 2 block." },
  "Cold Logic": { cost: 1, fx: [{ k: "block", n: 6 }, { k: "selfLust", n: -6 }], text: "Gain 6 block. Lose 6 lust." },
  "Gnaw":     { cost: 0, fx: [{ k: "dmg", n: 3 }], text: "Deal 3 damage." },
  "Dirty Trick": { cost: 1, fx: [{ k: "dmg", n: 3 }, { k: "block", n: 3 }], text: "Deal 3 damage. Gain 3 block." },
  "Rake":     { cost: 1, fx: [{ k: "dmg", n: 8 }], text: "Deal 8 damage." },
  "Peck":     { cost: 0, fx: [{ k: "dmg", n: 2 }, { k: "draw", n: 1 }], text: "Deal 2 damage. Draw 1 card." },
  "Gore":     { cost: 2, fx: [{ k: "dmg", n: 10 }], text: "Deal 10 damage." },
  "Charge":   { cost: 2, fx: [{ k: "dmg", n: 8 }, { k: "dmg", n: 6, if: { tag: "taur" } }], text: "Deal 8 damage. If taur, +6 damage." },
  "Trample":  { cost: 2, fx: [{ k: "dmg", n: 5 }, { k: "block", n: 3 }], text: "Deal 5 damage. Gain 3 block." },
  "Hoof Kick": { cost: 1, fx: [{ k: "dmg", n: 6 }], text: "Deal 6 damage." },
  "Skitter":  { cost: 1, fx: [{ k: "block", n: 4 }, { k: "draw", n: 1 }], text: "Gain 4 block. Draw 1 card." },
  "Pounce":   { cost: 2, fx: [{ k: "dmg", n: 6 }, { k: "lust", n: 4 }], text: "Deal 6 damage. Apply 4 lust." },
  "Wingbeat": { cost: 1, fx: [{ k: "dmg", n: 2 }, { k: "block", n: 4 }], text: "Deal 2 damage. Gain 4 block." },
  "Dive":     { cost: 2, fx: [{ k: "dmg", n: 13 }], text: "Deal 13 damage." },
  "Purr":     { cost: 1, fx: [{ k: "lust", n: 4 }, { k: "block", n: 3 }], text: "Apply 4 lust. Gain 3 block." },
  "Tease":    { cost: 1, fx: [{ k: "lust", n: 5 }, { k: "lust", n: 3, if: { enemyLustGte: 30 } }], text: "Apply 5 lust. If the enemy has 30+ lust, +3 lust." },
  "Touch":    { cost: 1, fx: [{ k: "lust", n: 6 }, { k: "selfLust", n: 2 }], text: "Apply 6 lust. Gain 2 lust." },
  "Lustful Strike": { cost: 1, fx: [{ k: "dmg", n: 4 }, { k: "lust", n: 4 }], text: "Deal 4 damage. Apply 4 lust." },
  "Seduce":   { cost: 2, fx: [{ k: "lust", n: 10 }, { k: "draw", n: 1 }], text: "Apply 10 lust. Draw 1 card." },
  "Feed":     { cost: 1, fx: [{ k: "dmg", n: 5 }, { k: "heal", n: 5 }], text: "Deal 5 damage. Heal 5 HP." },
  "Musk":     { cost: 1, fx: [{ k: "lust", n: 4 }, { k: "draw", n: 1 }], text: "Apply 4 lust. Draw 1 card." },
  "Infernal Embrace": { cost: 2, fx: [{ k: "lust", n: 12 }, { k: "selfLust", n: 4 }], text: "Apply 12 lust. Gain 4 lust." },
  "Rut Display": { cost: 1, fx: [{ k: "lust", n: 6 }, { k: "lust", n: 3, if: { tag: "taur" } }], text: "Apply 6 lust. If taur, +3 lust." },
  "Preen":    { cost: 0, fx: [{ k: "lust", n: 3 }], text: "Apply 3 lust." },
  // --- transformation cards: clean by default (effect + TF pressure); two carry a self-lust cost.
  // "+1 <form> pressure": 3 pressure on one form converts one more part of your body toward it.
  "Gutter Surge":  { cost: 1, tf: true, fx: [{ k: "dmg", n: 7 }, { k: "pressure", form: "rat", n: 1 }], text: "Deal 7 damage. +1 rat pressure." },
  "Musk Bloom":    { cost: 1, tf: true, fx: [{ k: "lust", n: 6 }, { k: "selfLust", n: 3 }, { k: "pressure", form: "rat", n: 1 }], text: "Apply 6 lust. Gain 3 lust. +1 rat pressure." },
  "Ember Surge":   { cost: 1, tf: true, fx: [{ k: "dmg", n: 6 }, { k: "block", n: 3 }, { k: "pressure", form: "demon", n: 1 }], text: "Deal 6 damage. Gain 3 block. +1 demon pressure." },
  "Infernal Heat": { cost: 2, tf: true, fx: [{ k: "lust", n: 11 }, { k: "selfLust", n: 4 }, { k: "pressure", form: "demon", n: 1 }], text: "Apply 11 lust. Gain 4 lust. +1 demon pressure." },
  "Antler Rush":   { cost: 1, tf: true, fx: [{ k: "dmg", n: 9 }, { k: "pressure", form: "stag", n: 1 }], text: "Deal 9 damage. +1 stag pressure." },
  "Feather Storm": { cost: 1, tf: true, fx: [{ k: "dmg", n: 5 }, { k: "draw", n: 1 }, { k: "pressure", form: "corvid", n: 1 }], text: "Deal 5 damage. Draw 1 card. +1 corvid pressure." },
  "Shake It Off":  { cost: 1, fx: [{ k: "exorcise" }, { k: "block", n: 3 }], text: "Exhaust a curse in hand. Gain 3 block." },
  // --- CURSES (distinct frame). trig: when = onDraw | handEnd. unplayable cards can only be removed outside combat.
  // needTag: the curse only applies to bodies with that tag. removeCost: scrip price at Dr. Vey (default 12).
  "Heat":   { curse: true, cost: 1, exhaust: true, fx: [], trig: [{ when: "handEnd", k: "selfLust", n: 3 }], text: "Curse. At end of turn, if in hand: Gain 3 lust. Exhaust." },
  "Rut":    { curse: true, cost: 2, exhaust: true, fx: [], trig: [{ when: "handEnd", k: "selfLust", n: 5 }], text: "Curse. At end of turn, if in hand: Gain 5 lust. Exhaust." },
  "Sensitive Spot": { curse: true, cost: 0, unplayable: true, fx: [], trig: [{ when: "onDraw", k: "selfLust", n: 3 }], text: "Curse. Unplayable. When drawn: Gain 3 lust." },
  "Twitchy Tail": { curse: true, cost: 0, unplayable: true, needTag: "tailed", fx: [], trig: [{ when: "handEnd", k: "handMinus", n: 1 }], text: "Curse. Unplayable. At end of turn, if in hand: Next turn's hand has 1 fewer card." },
  "Unwanted Erection": { curse: true, cost: 2, exhaust: true, needTag: "cock", fx: [], trig: [{ when: "onDraw", k: "selfLust", n: 2 }], text: "Curse. When drawn: Gain 2 lust. Exhaust." },
  "Distracting Bounce": { curse: true, cost: 0, unplayable: true, needTag: "breasts", fx: [], trig: [{ when: "onDraw", k: "energy", n: -1 }], text: "Curse. Unplayable. When drawn: Lose 1 energy." },
  "Brand of the Broker": { curse: true, cost: 0, unplayable: true, removeCost: 35, fx: [], trig: [{ when: "onDraw", k: "energy", n: -1 }, { when: "handEnd", k: "selfLust", n: 2 }], text: "Curse. Unplayable. When drawn: Lose 1 energy. At end of turn, if in hand: Gain 2 lust." },
  "Intrusive Thought": { cost: 0, fx: [{ k: "selfLust", n: 5 }], exhaust: true, junk: true, text: "Gain 5 lust. Exhaust." }
};
// Base deck + stat-derived additions (in priority order; the last ones are dropped first when the
// sexual-card cap is hit -- see buildDeck).
const BASE_DECK = ["Strike", "Strike", "Defend", "Defend", "Focus"];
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
  { card: "Shake It Off", cond: { hasCurse: true } },
  { card: "Focus",  cond: { lustGte: 60 } },
  { card: "Intrusive Thought", cond: { mentalLt: 30 } },
  { card: "Intrusive Thought", cond: { mentalLt: 15 } }
];
const TF_PRESSURE_THRESHOLD = 3;   // pressure needed to convert one more part
const MAX_CURSES = 4;             // persistent curses carried at once
// TF thresholds: first time your body meets the condition (via a transformation), you gain the curse (once per run).
const TF_CURSES = [
  { id: "tail", when: { tag: "tailed" }, pool: ["Twitchy Tail"] },
  { id: "bounce", when: { allOf: [{ tag: "taur" }, { tag: "breasts" }] }, pool: ["Distracting Bounce"] },
  { id: "erection", when: { allOf: [{ tag: "cock" }, { tag: "monstrous" }] }, pool: ["Unwanted Erection"] },
  { id: "heat", when: { tag: "demon" }, pool: ["Heat"] }
];
const SEX_CARD_CAP = 0.4;      // sexual cards may be at most 40% of the deck
const LUST_PER_TURN_CAP = 14;  // incoming lust per enemy action
const LUST_DIMINISH = 0.25;    // each further sexual card in one turn is 25% weaker

// ---------------------------------------------------------------- ITEMS
const ITEMS = {
  papers: { name: "Ward Papers (forged)", text: "Lets a mixed or monstrous body pass the Ward gate and the clinic." },
  grove_token: { name: "Thornwood Token", text: "A carved antler tine. The Thornwood wardens recognise it." }
};

// ---------------------------------------------------------------- ENEMIES
// lust: {max, resist (0..1 reduction, 1=immune, negative=weak), likes[], dislikes[]} -- likes/dislikes are body tags.
// corruptionOnLoss: the ONLY way an enemy raises Corruption. (Victory never does.)
const ENEMIES = {
  constable: { name: "Foundry Constable", hp: 68, tags: ["human", "law"], corruptionOnLoss: 0, lossCurse: null,
    lust: { max: 0, resist: 1, likes: [], dislikes: ["mixed", "monstrous"], note: "Procedure does not blush." },
    desc: `A Foundry Constable in a soot-grey coat with a brass badge and a sealed visor, hands steady on a shock-baton. [if passing]He nods at you like a colleague, then remembers he is working.[else]His visor sweeps over your [covering] and [legs], and the baton comes up.[/if]`,
    pattern: [{ name: "Baton Strike", dmg: 18 }, { name: "Cite Violation", block: 10 }, { name: "Restraint Order", dmg: 10, mental: 4 }] },
  rat: { name: "Sump Rat", hp: 53, tags: ["rat", "vermin"], corruptionOnLoss: 12, lossCurse: ["Heat"],
    lust: { max: 45, resist: -0.25, likes: ["small", "rat"], dislikes: ["passing"], note: "Filthy, hungry, and not shy." },
    desc: `A hunched, sooty rat-man the size of a big dog on his hind legs, whiskers twitching, grinning with too many yellow teeth. He smells of damp wool and old drains, and he is looking at you with plain, greedy interest.`,
    pattern: [{ name: "Gnaw", dmg: 14 }, { name: "Skitter", block: 7 }, { name: "Filthy Frenzy", dmg: 7, lust: 9, curse: ["Heat"] }] },
  broker: { name: "Brass Broker", hp: 78, tags: ["demon", "supernatural"], corruptionOnLoss: 22, lossCurse: ["Brand of the Broker"],
    lust: { max: 80, resist: 0.25, likes: ["corrupt", "monstrous"], dislikes: ["passing"], note: "A professional; she has seen it all, twice." },
    desc: `A hellcat in a waistcoat of riveted brass plates, her black fur lit orange along the ribs, two ledger-books chained to her belt and a smile that costs extra. Her tail curls round a pen as she looks you over. [if passing]"Citizen. Slumming?"[else]"Oh, I do like a customer who's already halfway to mine."[/if]`,
    pattern: [{ name: "Contract Clause", block: 10 }, { name: "Hellfire Claw", dmg: 18 }, { name: "Silken Offer", lust: 12, mental: 4, curse: ["Rut"] }, { name: "Hellfire Claw", dmg: 22 }] },
  huntress: { name: "Thornwood Huntress", hp: 64, tags: ["stag", "taur", "supernatural"], corruptionOnLoss: 0, lossCurse: ["Rut"],
    lust: { max: 60, resist: 0, likes: ["human", "passing"], dislikes: ["rat", "vermin"], note: "Proud, wild, and not above taking what she wants." },
    desc: `A stag-taur huntress as tall as a cart-horse, with a woman's torso rising from her deer-shouldered body, antlers wreathed in thorn-vines and a hooked spear in her fist. [if taur]She tilts her antlered head at you, curious and kin-sized.[else]She is looking at you the way a hunter looks at a deer.[/if]`,
    pattern: [{ name: "Stalk", block: 8 }, { name: "Spear Jab", dmg: 13 }, { name: "Charge", dmg: 25 }] },
  thief: { name: "Skin-thief", hp: 64, tags: ["supernatural", "doppel"], corruptionOnLoss: 0, lossCurse: null, theft: true,
    lust: { max: 50, resist: 0, likes: ["passing"], dislikes: [], note: "It wants what you are wearing. It might want more." },
    desc: `A pale, sliding thing in the shape of someone you almost recognise, wearing a face it hasn't finished choosing. [if passing]It settles on your face, with a small, hopeful smile.[else]It tries on your [covering], then your [legs], and seems delighted.[/if]`,
    pattern: [{ name: "Slip", dmg: 16 }, { name: "Mimic", block: 8 }, { name: "Wear Your Face", dmg: 8, mental: 5, curse: ["Twitchy Tail", "Distracting Bounce"] }] },
  wraith: { name: "Flue Wraith", hp: 55, tags: ["spirit", "supernatural"], corruptionOnLoss: 18, lossCurse: ["Sensitive Spot"],
    lust: { max: 55, resist: 0.5, likes: ["corrupt"], dislikes: ["passing"], note: "Barely a body; barely cares." },
    desc: `A thing of soot and gutter-draught that gathers in the old flue-stacks: a long, hungry shape with two coal-bright eyes and no real face, whispering things you almost agree with.`,
    pattern: [{ name: "Soot Grasp", dmg: 14 }, { name: "Whisper", mental: 6, lust: 5, curse: ["Sensitive Spot"] }, { name: "Choke", dmg: 19 }] }
};
const BAD_ENDS = {
  fallen: { title: "The Furnace Takes You", text: `Your Corruption has reached the brim. Something in the Seam hums your name and you finally answer, and you do not come back. The Ward never hears of you again, but the Seam's brokers say there's a new fixture in the foundry-cathedral, and it smiles at everyone.` },
  hollow: { title: "Hollow", text: `Your Mental has run out. You can still walk, speak, and answer to your name. Nothing in you minds anymore, and someone eventually finds a use for the empty thing you've become.` },
  conscripted: { title: "Conscripted", text: `Three arrests are three too many for the Ward. A stamped order sends you to the Foundry floor for the duration, where nobody asks what your body used to be, and the work does not end.` }
};
