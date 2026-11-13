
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

// ---------------------------------------------------------------- ENEMIES (v0.7: a clear species + a tropey archetype; all names and descriptions are placeholders)
// Every enemy has a real body in the SAME part model as the player (species, parts, measurements, sex, tags): it can be looked at, copied
// (a TF or a body swap uses its actual parts) and flagged for kinks. `body` is a makeCreature spec; null = built when met (the Skin-thief).
//   species / archetype: the label shown on the Look panel ("Fennec-morph, pirate").
//   reason: why a loss may change you. "contagious" (its body or musk spreads), "converter" (changing others is its goal) or "none".
//           Only a foe with a reason may have lossTf / theft / corruptionOnLoss. The test-suite enforces this (see docs/COMBAT_AUDIT.md).
//   kinkTags: what an imposed kink can fixate on (see KINKS).  lossKink / lossKinkChance: a kink a loss may impose.
//   lust: {max, resist (0..1 reduction; 1 = immune, none are for now: constructs may be later), likes[], dislikes[]}; likes/dislikes are body tags.
//   lossTf: {form, n}.  lossCurse / lossCurseChance.  corruptionOnLoss: only demons.  (Victory never changes Corruption.)
const ENEMIES = {
  goblin_m: { name: "Goblin Pirate (M)", species: "goblin", archetype: "cutthroat", sex: "m", hp: 52, reason: "none",
    body: { form: "goblin", sex: "m", pro: "he", height: 140, coin: 12 },
    tags: ["goblin", "pirate"], kinkTags: ["sweaty"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 58, resist: -0.25, likes: ["small"], dislikes: [], note: "[placeholder] Easily toppled. Weak to lust." },
    desc: `[placeholder: describe the goblin pirate. A scrawny cutthroat with a rusty cutlass and a lot of nerve]`,
    pattern: [{ name: "Cutlass Slash", dmg: 17 }, { name: "Dodge", block: 6 }, { name: "Dirty Trick", dmg: 8, lust: 10 }] },
  goblin_f: { name: "Goblin Pirate (F)", species: "goblin", archetype: "breeder", sex: "f", hp: 74, reason: "none",
    body: { form: "goblin", sex: "f", pro: "she", height: 144, coin: 14, numbers: { breasts: 8, ass: 8 } },
    tags: ["goblin", "pirate"], kinkTags: ["musky", "feet"], corruptionOnLoss: 0, lossCurse: ["Sensitive Spot"], lossCurseChance: 0.5, lossTf: null,
    lust: { max: 85, resist: 0, likes: ["cock", "big"], dislikes: [], note: "[placeholder] Horny and pushy. She wants a breeding partner." },
    desc: `[placeholder: describe the goblin pirate. Busty, green, half-dressed, and entirely focused on getting you under her]`,
    pattern: [{ name: "Grab", dmg: 12, lust: 6 }, { name: "Rub Up", lust: 14, mental: 3 }, { name: "Cutlass Slash", dmg: 17 }, { name: "Dodge", block: 7 }] },
  imp: { name: "Imp", species: "demon", archetype: "contract-pusher", sex: "m", hp: 80, reason: "converter",
    body: { form: "demon", sex: "m", pro: "he", height: 140, corruption: 35, coin: 25, numbers: { cockLen: 6 } },
    tags: ["demon", "supernatural"], kinkTags: [], corruptionOnLoss: 22, lossCurse: null, lossTf: null, lossChoice: "lose_imp",
    lust: { max: 90, resist: 0.3, likes: [], dislikes: [], note: "[placeholder] Demon. Losing to it is a choice, and both choices cost Corruption." },
    desc: `[placeholder: describe the imp. A small horned demon in a clerk's waistcoat, holding out a pen and a very long contract]`,
    pattern: [{ name: "Fine Print", block: 10 }, { name: "Hellfire Claw", dmg: 20 }, { name: "Silken Offer", lust: 14, mental: 4 }, { name: "Hellfire Claw", dmg: 24 }] },
  minotaur: { name: "Minotaur", species: "bull", archetype: "rutting bull", sex: "m", hp: 118, reason: "contagious",
    body: { form: "bull", sex: "m", pro: "he", height: 204, coin: 8, numbers: { cockLen: 15 } },
    tags: ["bull", "horned", "big"], kinkTags: ["rutting", "huge", "big"], corruptionOnLoss: 0, lossCurse: ["Rut"], lossCurseChance: 0.5, lossTf: { form: "bull", n: 1 },
    lossKink: "musk", lossKinkChance: 0.5,
    lust: { max: 95, resist: 0.1, likes: ["small", "passing"], dislikes: [], note: "[placeholder] Contagious musk. A roving, horny bull. Charges for big damage." },
    desc: `[placeholder: describe the minotaur. A huge horned bull-man, always in rut, with a musk you can smell from across the field]`,
    pattern: [{ name: "Snort", block: 8, lust: 6 }, { name: "Gore", dmg: 16 }, { name: "Charge", dmg: 26 }, { name: "Pin Down", dmg: 10, lust: 12 }] },
  otter: { name: "Otter Pirate", species: "otter", archetype: "salty sailor", sex: "m", hp: 76, reason: "none",
    body: { form: "otter", sex: "m", pro: "he", height: 176, coin: 16 },
    tags: ["otter", "pirate"], kinkTags: ["salty", "musky", "paws"], corruptionOnLoss: 0, lossCurse: null, lossTf: null, lossKink: "musk", lossKinkChance: 0.5,
    lust: { max: 75, resist: 0, likes: ["furred"], dislikes: [], note: "[placeholder] Salty, musky and flirty." },
    desc: `[placeholder: describe the otter pirate. A sleek brown otter in a stained sailor's vest, smelling of brine and old sweat]`,
    pattern: [{ name: "Boarding Axe", dmg: 18 }, { name: "Roll With It", block: 8 }, { name: "Wink and Grin", lust: 12, mental: 2 }] },
  orc: { name: "Orc Brute", species: "human", archetype: "sweaty bruiser", sex: "m", hp: 108, reason: "none",
    body: { form: "human", origin: "orc", sex: "m", pro: "he", height: 205, torso: "stocky", coin: 10, numbers: { cockLen: 9 } },
    tags: ["orc", "muscle", "big"], kinkTags: ["sweaty", "big"], corruptionOnLoss: 0, lossCurse: null, lossTf: null, lossKink: "size", lossKinkChance: 0.5,
    lust: { max: 70, resist: 0.15, likes: ["small"], dislikes: ["monstrous"], note: "[placeholder] Big, sweaty and plain." },
    desc: `[placeholder: describe the orc brute. A tusked, scarred dockhand the size of a doorway, sweating through his shirt]`,
    pattern: [{ name: "Heavy Swing", dmg: 22 }, { name: "Brace", block: 10 }, { name: "Shove", dmg: 12, mental: 4 }] },
  fennec: { name: "Fennec Pirate", species: "fennec", archetype: "scoundrel", sex: "f", hp: 70, reason: "none",
    body: { form: "fennec", sex: "f", pro: "she", height: 164, coin: 18 },
    tags: ["fennec", "pirate", "furred"], kinkTags: ["feet"], corruptionOnLoss: 0, lossCurse: null, lossTf: null, lossKink: "paws", lossKinkChance: 0.5,
    lust: { max: 72, resist: 0, likes: ["passing"], dislikes: ["rat", "vermin"], note: "[placeholder] A small, quick, flirty scoundrel." },
    desc: `[placeholder: describe the fennec pirate. A small sand-furred fox with huge ears, a tricorn hat, and quick, bare, clever feet]`,
    pattern: [{ name: "Quick Stab", dmg: 15 }, { name: "Skip Away", block: 8 }, { name: "Playful Nip", lust: 12, dmg: 6 }] },
  thief: { name: "Skin-thief", species: "doppelganger", archetype: "body thief", sex: null, hp: 86, reason: "converter", body: null,
    tags: ["supernatural", "doppel"], kinkTags: [], corruptionOnLoss: 0, lossCurse: null, lossTf: null, theft: true,
    lust: { max: 60, resist: 0, likes: ["passing"], dislikes: [], note: "It wants what you are wearing." },
    desc: `[placeholder: describe the skin-thief. A doppelganger wearing a body it has not finished choosing]`,
    pattern: [{ name: "Slip", dmg: 22 }, { name: "Mimic", block: 8 }, { name: "Wear Your Face", dmg: 11, mental: 5 }] }
};
// ---------------------------------------------------------------- KINKS (v0.7)
// Imposed conditions (curses, events, TF, demons). While you carry one, "Fantasize" blocked cards (unplayable, like lust takeover) enter your
// hand, more often as Lust climbs. The card's line is generated from the foe you are fighting: the first of KINKS[id].tags (in order) that the
// foe's kinkTags has picks the line. No match = the "someone from Pencreak" fallback. Straight / gay are different: they pick the line by the
// foe's sex vs. yours and fixate on the matching body parts with real measurements.  Lines are short placeholder prose, no dialogue.
// Line tags: [race] [his] [him] [hands] [covering] [chest] [cocklen] [cockgirth] [cup] [height] and [if cock]..[else]..[/if].
const MAX_KINKS = 3;
const KINK_REMOVE_COST = 25;
const KINK_CARD_LUST = 3;
const KINKS = {
  musk: { name: "Musk", card: "Fantasize: Musk", text: "Strong smells pull you in. Fantasize cards appear as Lust climbs.",
    tags: ["rutting", "salty", "sweaty", "musky"],
    lines: {
      rutting: `You can almost smell the [race]'s rut from here. You picture burying your face in [his] [covering].`,
      salty: `You picture the [race]'s [covering], damp with sea salt, and breathe in.`,
      sweaty: `You picture pressing your face into the [race]'s sweaty [chest].`,
      musky: `You picture the [race]'s musk, thick in [his] [covering], and your mouth waters.`
    },
    fallback: `Nothing here smells like much, so you think of a sailor on the Pencreak boat and how his bunk smelled.` },
  paws: { name: "Paws and feet", card: "Fantasize: Feet", text: "Paws and bare feet fix your attention. Fantasize cards appear as Lust climbs.",
    tags: ["paws", "feet"],
    lines: {
      paws: `You picture the [race]'s [hands] held against your face.`,
      feet: `You look at the [race]'s feet and keep looking.`
    },
    fallback: `You think of a pair of bare feet on the Pencreak docks, and who they belonged to.` },
  size: { name: "Size", card: "Fantasize: Size", text: "Big bodies get to you. Fantasize cards appear as Lust climbs.",
    tags: ["huge", "big"],
    lines: {
      huge: `[if cock]The [race]'s cock is [cocklen] inches long and [cockgirth] inches thick. You keep doing the maths.[else]The [race] is huge, and you keep picturing being underneath [him].[/if]`,
      big: `The [race] stands [height] tall. You picture being picked up.`
    },
    fallback: `You think of the biggest person you ever saw in Pencreak, and what it would be like to be under them.` },
  straight: { name: "Straight (imposed)", card: "Fixate: Straight", orient: "straight", text: "You are only drawn to the opposite sex, and badly. Fixation cards appear as Lust climbs.",
    lines: {
      m: `Your eyes keep dropping to the [race]'s [if cock][cocklen] inch cock[else]hips[/if].`,
      f: `Your eyes keep dropping to the [race]'s [if breasts][cup]-cup chest[else]hips[/if].`
    },
    fallback: `That is not who you want. You picture someone who is, back in Pencreak.` },
  gay: { name: "Gay (imposed)", card: "Fixate: Gay", orient: "gay", text: "You are only drawn to your own sex, and badly. Fixation cards appear as Lust climbs.",
    lines: {
      m: `Your eyes keep dropping to the [race]'s [if cock][cocklen] inch cock[else]hips[/if].`,
      f: `Your eyes keep dropping to the [race]'s [if breasts][cup]-cup chest[else]hips[/if].`
    },
    fallback: `That is not who you want. You picture someone who is, back in Pencreak.` }
};
Object.keys(KINKS).forEach(id => {
  const k = KINKS[id];
  CARDS[k.card] = { takeover: true, kink: id, level: 1, cost: 0, unplayable: true, fx: [], trig: [{ when: "handEnd", k: "selfLust", n: KINK_CARD_LUST }],
    text: `Unplayable. At end of turn, if in hand: Gain ${KINK_CARD_LUST} lust.` };
});
const BAD_ENDS = {
  fallen: { title: "Corruption", text: `[placeholder: bad end. Your Corruption reached 100 and you stopped being someone who could come back from it.]` },
  hollow: { title: "Hollow", text: `[placeholder: bad end. Your Mental ran out and nothing in you minds anymore.]` }
};
