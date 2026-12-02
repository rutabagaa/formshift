// ---------------------------------------------------------------- src/swap.js: body swaps, thieves, presentation
// The deck goes with the body: the whole stored instance list (c.deck) and the gear swap. Exception: a card with keepOnSwap stays with the mind:
// it trades places with a baseline Strike / Guard in the other deck. opts.names: the names swap too (the imp's Deal).
function swapBodies(a, b, opts) {
  const keep = c => (c.deck || []).filter(i => !i.item && CARDS[i.id] && CARDS[i.id].keepOnSwap), keepA = keep(a), keepB = keep(b);
  SWAP_KEYS.forEach(k => { const t = a[k]; a[k] = b[k]; b[k] = t; });
  const back = (owner, cards) => cards.forEach(inst => {   // inst now sits in the other body's deck; bring it home
    const other = owner === a ? b : a, i = other.deck.indexOf(inst), j = owner.deck.findIndex(x => !x.item && !x.from && x.src === "Baseline" && (x.id === "Strike" || x.id === "Guard"));
    if (i >= 0 && j >= 0) { other.deck[i] = owner.deck[j]; owner.deck[j] = inst; } });
  back(a, keepA); back(b, keepB);
  if (opts && opts.names) { const t = a.name; a.name = b.name; b.name = t; }
  if (opts && opts.kinks) { const t = a.kinks; a.kinks = b.kinks || []; b.kinks = t || []; }
  a.hp = clamp(a.hp, 1, derive(a).maxHp); b.hp = clamp(b.hp, 1, derive(b).maxHp);
}
// ---- thieves: one per swap SCENARIO at a time (only "imp" for now). state.thieves[scenarioId] is that thief's NPC record, state.thiefKey points at the one in focus
// (the one you are hunting or that a scene is about). The record: { scenario, by (enemy id), name (their own true name, the one you now carry; null if unnamed),
// wearsName (the name they go by now: your old one), originalName (your name before the swap), variant, rec (the body they wear: your old body, frozen as swapped,
// and rec.deck is your old deck), loc, kinks, named, flags: {}, met (fights/talks), seen (sightings), rel: { affection, stage, flags } (room for a future per-NPC relationship file) }.
const curThief = () => (state && state.thieves && state.thieves[state.thiefKey]) || null;
const thiefAt = loc => Object.keys(state.thieves || {}).map(k => state.thieves[k]).filter(t => t.loc === loc);
// Presentation (what a body reads as, from its visible parts): masculine / feminine / neutral, scored like species. Weights are data (PRESENTATION in constants.js).
function presentationScore(c) {
  const d = derive(c), b = c.body || {}; let s = 0;
  d.tags.forEach(t => { s += PRESENTATION.tags[t] || 0; });
  Object.keys(PRESENTATION.numbers).forEach(k => { const rows = PRESENTATION.numbers[k], v = b[k] == null ? 0 : b[k]; const r = rows.find(x => v < x[0]); s += r ? r[1] : 0; });
  return s;
}
const presentationOf = c => { const s = presentationScore(c); return s >= PRESENTATION.threshold ? "m" : s <= -PRESENTATION.threshold ? "f" : "n"; };
const presentedPro = c => ({ m: "he", f: "she", n: "they" })[presentationOf(c)];
// A body swap (the Imp's deal for now). opts.scenario (default: the foe id) picks the thief slot. opts.kinks: kinks swap too (default: they stay with you); the same choice is used again when you swap back.
// opts.named: the thief is a named NPC (you take his name, he takes yours and remembers it).
function doSwap(by, opts) {
  by = by || "imp"; opts = opts || {}; const def = ENEMIES[by], who = def ? def.name : "the other party", key = opts.scenario || by;
  if (settings.noTheft) { log("*(Body swaps are disabled in your content settings: nothing happens.)*"); return; }
  state.thieves = state.thieves || {};
  if (!state.thieves[key]) {   // they take the body they wore in the fight (a copy of the foe's real body); a bare call (dev, tests) builds one
    const rec = opts.rec || (state.foe && state.foe.id === by && state.foe.body ? JSON.parse(JSON.stringify(state.foe.body)) : makeFoeBody(by));   // opts.rec: a body built by the caller (the stocks convicts)
    rec.moves = rec.moves || (def && def.moves || []).slice();   // their moveset rides on their body, so it becomes yours
    const npc = { scenario: key, by, name: null, wearsName: state.player.name, originalName: state.player.name, variant: rec.foeVariant || null, rec, loc: pickThiefLoc(), kinks: !!opts.kinks, named: false, flags: {}, met: 0, seen: 0, rel: { affection: 0, stage: 0, flags: {} } };
    if (opts.named) { npc.named = true; npc.name = IMP_NAMES[randInt(IMP_NAMES.length)]; rec.name = npc.name; rec.bodyName = npc.name; }   // the imp's name is now yours; he goes by your old one
    state.thieves[key] = npc;
  }
  const npc = state.thieves[key]; state.thiefKey = key;
  if (!state.player.bodyName) state.player.bodyName = state.player.name;   // the body you leave keeps your name: people will call its new owner that (the thief's wearsName)
  const before = state.player.corruption;
  swapBodies(state.player, npc.rec, { kinks: npc.kinks, names: npc.named });
  npc.loc = pickThiefLoc(); state.swapCount++;
  if (state.player.corruption !== before) state.corrLog.push({ n: state.player.corruption - before, src: "swap", t: state.turnCount });
  state.identity.byTheft = true; state.identity.theftAs = artOf(raceLabel(state.player));
  log(`*You are now ${artOf(raceLabel(state.player))}, and everything that was theirs is yours: the body, the purse, the deck, and the Corruption they were carrying. Your old body is walking away somewhere on the islands, with ${who} in it.*`);
  if (npc.named) log(`*(placeholder: the imp's name was ${npc.name}, and now it is yours. He leaves wearing your old body and answering to ${npc.originalName}.)*`);
  checkEnds();
}
function pickThiefLoc() { const ids = Object.keys(ISLANDS).filter(l => l !== state.loc && !islandLock(l)); return ids[randInt(ids.length)]; }
function doSwapBack(key) {
  const npc = key ? state.thieves[key] : curThief(); if (!npc) return;
  swapBodies(state.player, npc.rec, { kinks: npc.kinks, names: npc.named }); delete state.thieves[npc.scenario];
  state.thiefKey = Object.keys(state.thieves)[0] || null;
  if (!Object.keys(state.thieves).length) { state.identity.byTheft = false; state.identity.theftAs = null; }
  log("*You take your body back, and they go, empty-handed.*");
}
