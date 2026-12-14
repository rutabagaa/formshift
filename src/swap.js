// ---------------------------------------------------------------- src/swap.js: body swaps, thieves, presentation
// The deck goes with the body: the whole stored instance list (c.deck) and the gear swap. Exception: mind cards (inst.o "mind": learned) and keepOnSwap cards
// stay with the mind: each trades places with a baseline Strike / Guard (else any body card) in the other deck. opts.names: the names swap too (the imp's Deal).
function swapBodies(a, b, opts) {
  const keep = c => (c.deck || []).filter(i => !i.item && CARDS[i.id] && (i.o === "mind" || CARDS[i.id].keepOnSwap)), keepA = keep(a), keepB = keep(b);
  SWAP_KEYS.forEach(k => { const t = a[k]; a[k] = b[k]; b[k] = t; });
  const back = (owner, cards) => cards.forEach(inst => {   // inst now sits in the other body's deck; bring it home
    const other = owner === a ? b : a, i = other.deck.indexOf(inst), base = x => !x.item && !x.from && x.src === "Baseline" && (x.id === "Strike" || x.id === "Guard");
    let j = owner.deck.findIndex(base); if (j < 0) j = owner.deck.findIndex(x => !x.item && (x.o || "body") === "body");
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
// Presentation (what a body reads as: m / n / f) and presentedPro now come from the femininity score: femOf / presentationOf in src/anatomy.js.
// A body swap (the Imp's deal for now). opts.scenario (default: the foe id) picks the thief slot. opts.kinks: kinks swap too (default: they stay with you); the same choice is used again when you swap back.
// opts.named: the thief is a named NPC (you take his name, he takes yours and remembers it).
// opts.npc: swap into a named NPC's own body (npcBodyRec: stocksSwap style; fx { k: "swap", npc, scenario, named }). Names do NOT swap (you stay [truename], the body reads as the NPC's [name]);
// the thief goes by your old name ([thief]) and keeps their own as [thiefreal]. `by` (the foe stats for the hunt) is opts.by, else the NPC's `enemy`, else "imp". Not pinned: the thief roams like any other.
// opts.about: an NPC id to name in the log line when the swap is built from opts.rec (stocksSwap). The line names them by npcName, else by their body ("a goblin").
// opts.named: for an NPC, also learn their name; for an imp, the imp's name is yours now and the names swap.
const npcRef = id => (nameKnown(id) || !(npcDef(id) || {}).unknownName ? npcName(id) : "the " + npcName(id).replace(/^./, c => c.toLowerCase()));   // a name in running text: the name once learned, else "the goblin convict"
function doSwap(by, opts) {
  opts = opts || {}; const npcId = opts.npc && NPCS[opts.npc] ? opts.npc : null, ND = npcId ? NPCS[npcId] : null;
  by = by || (ND && ND.enemy) || "imp"; const def = ENEMIES[by], key = opts.scenario || (npcId ? "npc_" + npcId : by);
  if (settings.noTheft) { log("*(Body swaps are disabled in your content settings: nothing happens.)*"); return; }
  state.thieves = state.thieves || {};
  if (!state.thieves[key]) {   // they take the body they wore in the fight (a copy of the foe's real body); a bare call (dev, tests) builds one
    const rec = opts.rec || (npcId ? npcBodyRec(npcId) : state.foe && state.foe.id === by && state.foe.body ? JSON.parse(JSON.stringify(state.foe.body)) : makeFoeBody(by));   // opts.rec: a body built by the caller (the stocks convicts)
    rec.moves = rec.moves || (def && def.moves || []).slice();   // their moveset rides on their body, so it becomes yours
    const npc = { scenario: key, by, name: null, wearsName: state.player.name, originalName: state.player.name, variant: rec.foeVariant || null, rec, loc: pickThiefLoc(), kinks: !!opts.kinks, mindTaken: opts.mindTaken != null ? !!opts.mindTaken : SWAP_MIND_TAKEN.includes(key), named: false, flags: {}, met: 0, seen: 0, rel: { affection: 0, stage: 0, flags: {} } };
    if (npcId) { npc.npc = npcId; npc.name = ND.name; npc.label = ND.name; npc.named = !!opts.named; npc.swapNames = false; }
    else if (opts.named) { npc.named = true; npc.name = IMP_NAMES[randInt(IMP_NAMES.length)]; rec.name = npc.name; rec.bodyName = npc.name; }   // the imp's name is now yours; he goes by your old one
    state.thieves[key] = npc;
  }
  const npc = state.thieves[key]; state.thiefKey = key;
  if (!state.player.bodyName) state.player.bodyName = state.player.name;   // the body you leave keeps your name: people will call its new owner that (the thief's wearsName)
  const before = state.player.corruption;
  const who = npc.npc || opts.about ? npcRef(npc.npc || opts.about) : artOf(raceLabel(npc.rec));   // who is in your old body now: a named NPC (name hidden until learned), else what they looked like ("a goblin"), never the foe's variant label
  swapBodies(state.player, npc.rec, { kinks: npc.kinks, names: npc.swapNames != null ? npc.swapNames : npc.named });
  if (npcId && opts.named) learnNpcName(npcId);
  npc.loc = pickThiefLoc(); state.swapCount++;
  if (state.player.corruption !== before) state.corrLog.push({ n: state.player.corruption - before, src: "swap", t: state.turnCount });
  state.identity.byTheft = true; state.identity.theftAs = artOf(raceLabel(state.player));
  log(`*You are now ${artOf(raceLabel(state.player))}, and everything that was theirs is yours: the body, the purse, the deck, and the Corruption they were carrying. Your old body is walking away somewhere on the islands, with ${who} in it.*`);
  if (npc.named && !npc.npc) log(`*(placeholder: the imp's name was ${npc.name}, and now it is yours. He leaves wearing your old body and answering to ${npc.originalName}.)*`);
  checkEnds();
}
function pickThiefLoc() { const ids = Object.keys(ISLANDS).filter(l => l !== state.loc && !ISLANDS[l].sea && !islandLock(l)); return ids[randInt(ids.length)]; }
// text (optional, fx { k: "swapBack", scenario, text }): replaces the default log line (prose)
function doSwapBack(key, text) {
  const npc = key ? state.thieves[key] : curThief(); if (!npc) return;
  swapBodies(state.player, npc.rec, { kinks: npc.kinks, names: npc.swapNames != null ? npc.swapNames : npc.named }); delete state.thieves[npc.scenario];
  state.thiefKey = Object.keys(state.thieves)[0] || null;
  if (!Object.keys(state.thieves).length) { state.identity.byTheft = false; state.identity.theftAs = null; }
  log(text ? prose(text) : "*You take your body back, and they go, empty-handed.*");
}
// An NPC's own body as a swap record (used by stocksSwap and swap fx { npc }): the NPC def's body (form, numbers, torso, traits) with their name on it (bodyName, for posters and [name]),
// the enemy's moves and deck when the NPC has an `enemy`, else the NPC's `deck` / a derived one.
function npcBodyRec(id) {
  const D = NPCS[id], E = ENEMIES[D.enemy] || null;
  const rec = makeCreature(Object.assign({ name: D.name, bodyName: D.name }, D.body)); rec.moves = E ? (E.moves || []).slice() : [];
  rec.deck = D.deck ? D.deck.map(c => ["Strike", "Guard", "Focus"].includes(c) ? mkInst(c, "Baseline") : mkInst(c, "Signature", { sig: true })) : foeDeck(E || {}, rec);
  if (D.deck) rec.sigPool = (D.mutPool || D.deck).filter(c => !["Strike", "Guard", "Focus"].includes(c));   // mutations prefer the body's own cards
  rec.hp = derive(rec).maxHp;
  return rec;
}
const thiefLabel = th => th.label || (ENEMIES[th.by] || {}).name || "someone";   // what a hunt calls them: the NPC's name for an NPC swap, else the foe's name

// ---- copyBody: { k: "copyBody", foe | npc | variant | enemy, name?, pronouns? }. The player's body becomes a full copy of a target body. NOT a swap: nobody else changes,
// and the mind stays (player.name / truename, stats, caps, deck and its mastery, kinks, curses, coin, items, xp, corruption).
// Copied: the body's shape and looks (parts, frame, organs, colours, height, traits, size category, race, label, variant, body stats and cap mods, femininity, libido,
// pregnancy / heat and the other body-held states). name: true also copies the public bodyName (what people call this body); pronouns: true copies pronouns (pro).
// Target: foe (default) = the current fight's foe, else the last foe fought (state.foe: loss / win scenes); npc = that NPC's body (npcBodyRec); variant = a variant id;
// enemy = an enemy's body (rolled fresh).
const COPY_BODY_KEYS = ["parts", "body", "organs", "colors", "height", "traits", "sizeCat", "race", "label", "variant", "foeVariant", "capMods", "bodyStats", "fem", "libido", "goalOnce", "tfNudge", "sigPool", "moves", "bredUntil", "reliefLockUntil", "heat", "preg"];
function copyBodyTarget(f) {
  const clone = o => JSON.parse(JSON.stringify(o));
  if (f.npc) return NPCS[f.npc] ? npcBodyRec(f.npc) : null;
  if (f.variant) return VARIANTS[f.variant] ? makeCreature({ variant: f.variant }) : null;
  if (f.enemy) return ENEMIES[f.enemy] ? makeFoeBody(f.enemy) : null;
  if (state.combat && state.combat.body) return clone(state.combat.body);
  return state.foe && state.foe.body ? clone(state.foe.body) : null;
}
function copyBody(f) {
  const p = state.player, t = copyBodyTarget(f); if (!t) return false;
  COPY_BODY_KEYS.forEach(k => { if (t[k] === undefined) delete p[k]; else p[k] = JSON.parse(JSON.stringify(t[k])); });
  if (f.name) { if (t.bodyName || t.name) p.bodyName = t.bodyName || t.name; else delete p.bodyName; }
  if (f.pronouns && t.pro) p.pro = t.pro;
  p.hp = Math.min(p.hp, derive(p).maxHp);   // derived stats are recomputed on read, as after a TF
  log(f.text ? prose(f.text) : "*[placeholder: your body becomes a copy of theirs.]*");
  return true;
}
