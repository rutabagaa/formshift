// ---------------------------------------------------------------- src/deck.js: the persistent deck (v0.10)
// Every combatant carries c.deck: a stored list of DECK_SIZE card INSTANCES { u, id, src, item?, was?, from?, mut?, form? }. Nothing re-derives it: events change it.
//   u: instance id. src: where it came from (Baseline, Signature, Learned, Item, Curse: X). item: the gear instance it belongs to (an equipped item's card).
//   was: the baseline card an item card pushed out (it comes back on unequip). from: the card it was before it mutated (cleansing or reverting restores it).
//   mut: the pool entry that mutated it. form: the species that entry needs (a cow card is form "bull").
// c.gear: item INSTANCES { u, id, skill, card, on, protect }: each owns its card (card: the instance while unequipped, null while it sits in the deck).
// Entries (cards a mutation or a TF deck step can turn a card into): every template's pools (FS.template, content/templates/) and every part's `cards`.
// Mutations are CHANCE rolls per deck card (see MUT_* in constants.js): on gaining a part, on an event's deckRoll, and at max Lust / a broken will (no daily roll).
// TF deck steps (deckStepToward, src/tfrandom.js) are the steady path: a TF toward a species moves the deck toward its template's weights.
// Temporary combat flips (Cold Logic / Intrusive Thought from Mental, and the Lust takeover) never touch c.deck; they end with the fight.
let ENTRIES_CACHE = null;
// ---- templates: a pool lists cards ("Swipe", { card, w, need }) or "@id" (a shared FS.cardPool). A card's own `needs` (a cond: a tail, big hands) gates it everywhere.
function tplPool(T, name) {
  const out = [], add = x => out.push(typeof x === "string" ? { card: x } : x);
  ((T && T.pools[name]) || []).forEach(x => { if (typeof x === "string" && x[0] === "@") ((CARD_POOLS[x.slice(1)] || {}).cards || []).forEach(add); else add(x); });
  return out.filter(e => CARDS[e.card]);
}
const cardNeedOk = (id, c) => !CARDS[id] || !CARDS[id].needs || checkCond(CARDS[id].needs, c);
const tplSpecies = T => (T && T.body && FORMS[T.body] ? FORMS[T.body].species : null);
const tplNeed = tid => { const T = DECK_TEMPLATES[tid]; return T.need || (tplSpecies(T) ? { spGte: [tplSpecies(T), 1] } : {}); };
const templateFor = sp => (!sp ? null : DECK_TEMPLATES[sp] ? sp : Object.keys(DECK_TEMPLATES).find(t => tplSpecies(DECK_TEMPLATES[t]) === sp) || null);
const tplPoolOf = (T, id) => Object.keys(T.pools).find(n => tplPool(T, n).some(e => e.card === id)) || null;
function poolEntries() {
  if (ENTRIES_CACHE) return ENTRIES_CACHE;
  const out = [], seen = new Set();
  Object.keys(DECK_TEMPLATES).forEach(tid => { const T = DECK_TEMPLATES[tid], form = tplSpecies(T), need = tplNeed(tid);
    Object.keys(T.pools).forEach(pn => tplPool(T, pn).forEach(e => { const key = "tpl:" + tid + ":" + e.card; if (seen.has(key)) return; seen.add(key);
      const all = [need, e.need, CARDS[e.card].needs].filter(k => k && Object.keys(k).length);
      out.push({ key, card: e.card, need: all.length > 1 ? { allOf: all } : all[0] || {}, form, revert: !T.sticky, tpl: tid, pool: pn, w: e.w || 1, taint: !!T.taint }); })); });
  SLOT_IDS.forEach(sl => Object.keys(PARTS[sl]).forEach(id => (PARTS[sl][id].cards || []).forEach(card => {
    out.push({ key: "part:" + sl + ":" + id + ":" + card, card, need: { part: [sl, id] }, form: PARTS[sl][id].species || null, revert: true, part: [sl, id], w: 1 }); })));
  return (ENTRIES_CACHE = out);
}
const entryOk = (e, c) => !!CARDS[e.card] && checkCond(e.need, c);
const entryByKey = k => poolEntries().find(e => e.key === k);
const newUid = () => "k" + Math.random().toString(36).slice(2, 9);
const mkInst = (id, src, extra) => { const i = Object.assign({ u: newUid(), id, src: src || "Baseline" }, extra || {}); i.o = i.o || originOf(i); return i; };
// Every deck card records where it came from (inst.o), so later swaps, drains and cleanses can move it right: "body" (the body's own and form cards),
// "mind" (learned), "taint" (corruption, lust and bimbo cards), "item" (gear), "status" (curse and unwanted cards). docs/COMBAT.md.
function originOf(inst) {
  const C = CARDS[inst.id] || {}, m = inst.mut || "";
  if (inst.item) return "item"; if (inst.src === "Learned") return "mind";
  if (m.startsWith("curse:") || C.junk || C.core === "Status") return "status";
  if (inst.from && !inst.form) { const e = entryByKey(m); if (e && e.taint) return "taint"; }
  return "body";
}
const deckIds = c => (c.deck || []).map(i => i.id);
const gearOf = (c, u) => (c.gear || []).find(g => g.u === u);
// ---- protected / locked: both last only while their source holds
function protectedInst(c, inst) { return (c.gear || []).some(g => g.on && g.protect === inst.u && ITEMS[g.id] && ITEMS[g.id].equip && ITEMS[g.id].equip.protect); }
function lockedBy(c, inst) { if (!inst.from || !inst.form) return null; return (c.curses || []).find(id => CURSES[id] && CURSES[id].lockForm === inst.form) || null; }
// A body's signature cards (a convict's own deck: inst.sig) may still mutate, but a body with its own pool (c.sigPool: npc field mutPool) turns cards
// into ITS cards first; a signature card never turns into a generic one, and any other card only rarely (SIG_GENERIC_CHANCE).
const sigInst = inst => !!(inst && inst.sig);
const mutable = (c, inst) => !protectedInst(c, inst);
const SIG_GENERIC_CHANCE = 0.1;
// ---- the old derivation, kept for one job only: snapshotting saves from before v16
function deriveDeck(c) {
  const slots = BASE_DECK.map(id => mkInst(id, "Baseline"));
  const src = [];
  (c.moves || []).forEach(id => src.push({ id, src: "Signature" }));
  (c.learned || []).forEach(id => src.push({ id, src: "Learned" }));
  poolEntries().forEach(e => { if ((e.part || e.rule) && entryOk(e, c)) src.push({ id: e.card, src: e.part ? PARTS[e.part[0]][e.part[1]].name : "Body", e }); });
  (c.curses || []).forEach(k => ((CURSES[k] && CURSES[k].cards) || []).forEach(id => src.push({ id, src: "Curse: " + k, curse: k })));
  src.forEach(s => {
    if (!CARDS[s.id]) return;
    const put = i => { const was = slots[i].id; slots[i] = mkInst(s.id, s.src); if (s.e) Object.assign(slots[i], { from: was, mut: s.e.key, form: s.e.form }); if (s.curse) Object.assign(slots[i], { from: was, mut: "curse:" + s.curse }); };
    for (const t of [].concat(CARDS[s.id].replaces || [])) { const i = slots.findIndex(x => x.id === t && x.src === "Baseline"); if (i >= 0) return put(i); }
    for (const t of BASE_SPARE) { const base = slots.filter(x => x.id === t && x.src === "Baseline"); if (base.length >= 2) return put(slots.lastIndexOf(base[base.length - 1])); }
  });
  return slots;
}
const baselineDeck = () => BASE_DECK.map(id => mkInst(id, "Baseline"));
// A generic foe's deck, generated at spawn: the species template gives TPL_FOE_CARDS cards (by its weights), the kit (def.moves) fills the rest, each kit card once and then
// the repeatable ones again (no cooldown, wind-up, next-hand or exhaust). No card more than FOE_COPIES times; slots still open come from the template's pools, then a shared
// pool (fill, else FOE_FILL by the kit's commonest core), then baseline cards. Named or recurring foes list a `deck` and keep it; swapped bodies keep their deck.
const foeFill = kit => { const n = {}; kit.forEach(id => { n[CARDS[id].core] = (n[CARDS[id].core] || 0) + 1; }); return FOE_FILL[Object.keys(n).sort((a, b) => n[b] - n[a])[0]] || FOE_FILL.Physical; };
function genDeck(c, tid, kit, size, fill) {
  const T = DECK_TEMPLATES[tid]; size = size || (T && T.size) || DECK_SIZE; kit = (kit || []).filter(id => CARDS[id]);
  const out = [], copies = id => out.filter(x => x.id === id).length, room = id => copies(id) < FOE_COPIES, add = (id, src) => out.push(mkInst(id, src, { o: "body" }));
  const ok = e => cardNeedOk(e.card, c) && (!e.need || checkCond(e.need, c));
  if (T) {
    const n = Math.min(TPL_FOE_CARDS, size), names = Object.keys(T.weights).filter(k => T.weights[k] > 0 && T.pools[k]), tot = names.reduce((s, k) => s + T.weights[k], 0), want = {};
    if (tot) { let given = 0; names.forEach(k => { want[k] = Math.floor(n * T.weights[k] / tot); given += want[k]; });
      names.slice().sort((a, b) => (n * T.weights[b] / tot) % 1 - (n * T.weights[a] / tot) % 1).slice(0, Math.max(0, n - given)).forEach(k => want[k]++);   // largest remainder
      names.forEach(k => { const list = tplPool(T, k).filter(ok);
        for (let q = 0; q < want[k]; q++) { const free = list.filter(e => room(e.card)), pick = free.filter(e => !kit.includes(e.card)).length ? free.filter(e => !kit.includes(e.card)) : free;
          if (!pick.length) break; add(weightedPick(pick.map(e => ({ id: e.card, w: e.w || 1 }))).id, "Template"); } }); }
  }
  kit.slice(0, Math.max(0, size - out.length)).forEach(id => add(id, "Kit"));
  const again = kit.filter(id => { const C = CARDS[id]; return !C.cd && !C.tele && !C.next && !C.exhaust && !C.stuck; });
  for (let q = 0, miss = 0; again.length && out.length < size && miss < again.length; q++) { const id = again[q % again.length]; if (room(id)) { add(id, "Kit"); miss = 0; } else miss++; }
  const P = CARD_POOLS[fill || foeFill(kit)], extra = (T ? Object.keys(T.pools).flatMap(k => tplPool(T, k).filter(ok).map(e => e.card)) : []).concat(P ? P.cards : []).filter(id => CARDS[id] && cardNeedOk(id, c));
  while (out.length < size) { const free = extra.filter(room); if (!free.length) break; add(pickFrom(free), "Pool"); }
  BASE_DECK.forEach(id => { if (out.length < size) out.push(mkInst(id, "Baseline")); });
  return out.slice(0, size);
}
function foeDeck(def, c) { return def.deck ? def.deck.map(id => mkInst(id, "Signature")) : genDeck(c, def.template || templateFor(def.species), def.moves || [], null, def.fill); }
// ---- mutation
function pickFrom(list) { return list.length ? list[randInt(list.length)] : null; }
function mutateInst(c, inst, toId, e) {
  if (!CARDS[toId] || inst.id === toId) return false;
  if (!inst.from) inst.from = inst.id;
  inst.id = toId; inst.mut = e ? e.key : null; inst.form = e ? e.form : null;
  if (inst.from === inst.id) { delete inst.from; delete inst.mut; delete inst.form; }
  inst.o = originOf(inst); return true;
}
function revertInst(inst) { if (!inst.from) return false; inst.id = inst.from; delete inst.from; delete inst.mut; delete inst.form; inst.o = originOf(inst); return true; }
// One trigger: every mutable deck card rolls `chance`; a hit turns it into a card from `entries` (a hand-written `becomes` for that card wins when its pool applies).
// why: the cause, shown before the "X becomes Y" lines (c.deckWhy, read by noteDeckChanges / syncDeck).
function deckRoll(c, chance, entries, why) {
  if (!c || !c.deck) return 0;
  // Human parts' cards (Analyze, ...) are the baseline body, not a form: they never come in by mutation. A mutation never adds a card the deck already
  // holds MUT_COPY_MAX of, so a deck can't fill up with copies of one card.
  const usable = e => e.form !== "human" && entryOk(e, c), copies = id => c.deck.filter(i => i.id === id).length;
  entries = (entries || poolEntries()).filter(usable); const own = (c.sigPool || []).filter(id => CARDS[id]);
  if (!entries.length && !own.length) return 0;
  let n = 0;
  c.deck.forEach(inst => {
    if (!mutable(c, inst) || inst.item || (inst.mut || "").startsWith("body:") || rand() >= chance) return;   // item cards stay with their gear   // a card a body took over (deckFrom) is held by it
    const fresh = e => e.card !== inst.id && copies(e.card) < MUT_COPY_MAX;
    const special = Object.keys(DECK_TEMPLATES).filter(t => (DECK_TEMPLATES[t].becomes || {})[inst.id] && checkCond(tplNeed(t), c))
      .map(t => poolEntries().find(e => e.tpl === t && e.card === DECK_TEMPLATES[t].becomes[inst.id] && usable(e))).filter(e => e && fresh(e));
    if (own.length) {   // the body's own pool first
      const id = pickFrom(own.filter(x => x !== inst.id && copies(x) < MUT_COPY_MAX));
      if (id) { if (mutateInst(c, inst, id, { key: "sig", form: null })) { inst.sig = true; n++; } return; }
      if (sigInst(inst) || rand() >= SIG_GENERIC_CHANCE) return;
    }
    const e = special[0] || leanPick(entries.filter(fresh));
    if (e && mutateInst(c, inst, e.card, e)) n++;
  });
  if (n) c.deckWhy = why || c.deckWhy || US.deckWhy.drift;
  return n;
}
// on gaining a part: the entries that part (or its species) opens
function deckOnGain(c, slot, id) {
  const pt = ORGANS[slot] ? ORGANS[slot][id] : (PARTS[slot] || {})[id]; if (!pt || !c.deck) return;   // a part, or an organ type (slot "cock" / "pussy")
  const es = poolEntries().filter(e => (e.part && e.part[0] === slot && e.part[1] === id) || (pt.species && e.form === pt.species));
  deckRoll(c, MUT_GAIN, es, US.deckWhy.gain);
}
function deckDaily(c) { if (c === state.player) leanDecay(); }   // the daily mutation roll is cut: TF deck steps and the break roll (deckBreak) remain
// ---- lean (docs/COMBAT.md step 5): playing a card from a pool (or a part's species) ticks state.lean[key]; mutation picks are weighted toward leaned keys;
// at most one lean mutation per fight (after it, if a key reached LEAN.trigger); lean decays daily and a cleanse clears it. The number itself gives no power.
const LEAN = { step: 1, max: 12, weight: 0.25, trigger: 6, chance: 0.35, decay: 1 };   // weight: +25% pick weight per point (max 12 -> x4)
const leanKey = e => e.tpl || e.form || null;
const leanKeysOf = id => [...new Set(poolEntries().filter(e => e.card === id && e.form !== "human").map(leanKey).filter(Boolean))];
function leanTick(id) {
  const cb = state.combat, keys = leanKeysOf(id); if (!keys.length) return; state.lean = state.lean || {};
  keys.forEach(k => { state.lean[k] = Math.min(LEAN.max, (state.lean[k] || 0) + LEAN.step); if (cb && !cb.leanKey && state.lean[k] >= LEAN.trigger) cb.leanKey = k; });
}
function leanPick(list) {
  const L = state.lean || {}; if (!list.length) return null;
  return weightedPick(list.map(e => ({ e, w: 1 + LEAN.weight * (L[leanKey(e)] || 0) }))).e;
}
function leanAfterFight(cb) {   // the one lean-triggered mutation of a fight: a mutable card turns into a card of the leaned pool
  const p = state.player, k = cb && cb.leanKey; if (!k || !p.deck || rand() >= LEAN.chance) return;
  const es = poolEntries().filter(e => leanKey(e) === k && e.form !== "human" && entryOk(e, p) && !p.deck.some(i => i.id === e.card));
  const e = pickFrom(es), inst = e && pickFrom(p.deck.filter(i => mutable(p, i) && !i.item && !(i.mut || "").startsWith("body:") && !(i.mut || "").startsWith("curse:")));
  if (inst && mutateInst(p, inst, e.card, e)) p.deckWhy = US.deckWhy.drift;
}
function leanDecay() { const L = state.lean; if (!L) return; Object.keys(L).forEach(k => { L[k] -= LEAN.decay; if (L[k] <= 0) delete L[k]; }); }
function deckBreak(c, why) { return deckRoll(c, MUT_BREAK, null, why === "mental" ? US.deckWhy.mental : US.deckWhy.lust); }
// Keep the deck honest after anything changes: curse cards come and go with their curse, a lock accessory's `mutate` card arrives once,
// and a form card whose need no longer holds (the part was changed back) turns back into what it was.
function deckSync(c) {
  if (!c || !c.deck) return;
  const held = c.curses || [];
  c.deck.forEach(inst => { if (inst.mut && inst.mut.startsWith("curse:") && !held.includes(inst.mut.split(":")[1])) revertInst(inst); });
  held.forEach(k => { const C = CURSES[k]; if (!C) return;
    (C.cards || []).forEach(id => { if (c.deck.some(i => i.mut === "curse:" + k && i.id === id)) return; const inst = slotFor(c, id); if (inst) { mutateInst(c, inst, id, { key: "curse:" + k, form: null }); feel(c, k); } });
    if (C.mutate && !(c.deckGiven || {})[k]) { c.deckGiven = Object.assign({}, c.deckGiven, { [k]: true });
      feel(c, k); [].concat(C.mutate).forEach(id => { const e = poolEntries().find(x => x.card === id && entryOk(x, c)) || poolEntries().find(x => x.card === id); const inst = slotFor(c, id); if (inst) mutateInst(c, inst, id, e); }); } });
  Object.keys(c.deckGiven || {}).forEach(k => { if (!held.includes(k)) delete c.deckGiven[k]; });
  c.deck.forEach(inst => { if (!inst.mut || inst.mut.startsWith("curse:")) return; const e = entryByKey(inst.mut); if (e && e.revert && !entryOk(e, c)) revertInst(inst); });
  // a card gated by a part (its `needs`) that the body lost turns back into what it was, else the default for its place
  c.deck.forEach(inst => { if (inst.item || cardNeedOk(inst.id, c)) return; const was = inst.id;
    if (!revertInst(inst)) { inst.id = [].concat(CARDS[was].replaces || []).find(id => BASE_DECK.includes(id)) || "Strike"; delete inst.mut; delete inst.form; inst.o = originOf(inst); }
    c.deckWhy = c.deckWhy || US.deckWhyLost; });
}
// where a forced card goes: its `replaces` slot if that card is there and mutable, else a baseline Strike / Guard, else any mutable non-item card
function slotFor(c, id) {
  const ok = i => mutable(c, i) && !i.item, base = i => ok(i) && !i.from && i.src === "Baseline";
  for (const t of [].concat(CARDS[id].replaces || [])) { const i = c.deck.find(x => base(x) && x.id === t); if (i) return i; }
  return c.deck.find(x => base(x) && x.id === "Strike") || c.deck.find(x => base(x) && x.id === "Guard") || pickFrom(c.deck.filter(ok));
}
// A body taking over yours, card by card (the pig hex): n of your deck cards become cards from that enemy's stored deck (def.deck), until yours matches his.
// Item cards stay; protected cards stay. The new cards remember what they were (from), so the healer can cleanse them like any mutation.
function deckFrom(c, enemyId, n) {
  const def = ENEMIES[enemyId]; if (!def || !def.deck || !c.deck) return 0; let done = 0;
  const count = (list, id) => list.filter(x => x === id).length;
  for (let k = 0; k < (n || 1); k++) {
    const have = c.deck.map(i => i.id), want = def.deck.filter((id, i, a) => a.indexOf(id) === i && count(have, id) < count(def.deck, id));
    if (!want.length) break;
    const id = want[randInt(want.length)], extra = i => count(have, i.id) > count(def.deck, i.id);   // a card he has fewer of than you (or none) is the one to go
    const inst = pickFrom(c.deck.filter(i => mutable(c, i) && !i.item && extra(i)));
    if (!inst || !mutateInst(c, inst, id, { key: "body:" + enemyId, form: null })) break; done++;
  }
  if (done && c === state.player) c.deckSeen = c.deckSeen || deckIds(c);
  return done;
}
function learnCard(c, id) {
  if (!CARDS[id] || c.deck.some(i => i.id === id && i.src === "Learned")) return false;
  const inst = slotFor(c, id); if (!inst) return false;
  Object.assign(inst, { id, src: "Learned", o: "mind" }); delete inst.from; delete inst.mut; delete inst.form; return true;
}
// A kit (an enemy's moves) worked into a deck: one card per call, or all of it at once (instant: a forced respec). fx { k: "applyKit", id, instant }.
function applyKit(c, eid, instant) {
  const def = ENEMIES[eid], kit = ((def && def.moves) || []).filter(id => CARDS[id]); if (!kit.length || !c || !c.deck) return 0; let n = 0;
  for (const id of kit) {
    if (c.deck.some(i => i.id === id)) continue;
    const inst = pickFrom(c.deck.filter(i => mutable(c, i) && !i.item && (i.o || "body") === "body" && !kit.includes(i.id) && !(i.mut || "").startsWith("curse:")));
    if (!inst || !mutateInst(c, inst, id, { key: "kit:" + eid, form: null })) break;
    n++; if (!instant) break;
  }
  if (n) c.deckWhy = instant ? US.kitSet(def.name) : US.deckWhyKit;
  return n;
}
// ---- cleansing (the healer's per-card option)
const cleansable = c => (c.deck || []).filter(i => i.from && !(i.mut || "").startsWith("curse:"));
function cleanseCard(c, u) {
  const inst = (c.deck || []).find(i => i.u === u); if (!inst || !inst.from) return false;
  const lk = lockedBy(c, inst); if (lk) { feel(c, lk); log(`*The ${lk} holds it. It won't come loose.*`); return false; }
  const was = inst.id; revertInst(inst); if (c === state.player) { c.deckSeen = deckIds(c); state.lean = {}; }   // a cleanse clears the lean too log(`*Your ${was} is ${inst.id} again.*`); return true;
}
// ---- gear (item instances)
function addGear(c, id) {
  const it = ITEMS[id]; if (!it || !it.equip) return null;
  const g = { u: newUid(), id, skill: it.equip.pool ? it.equip.skill || it.equip.pool[0] : null, card: null, on: false, protect: null };
  if (g.skill) g.card = mkInst(g.skill, "Item", { item: g.u });
  (c.gear = c.gear || []).push(g); return g;
}
// ---- clothing slots (CLOTH_SLOTS): a worn clothing gear instance carries .slot
const wornClothes = c => ((c && c.gear) || []).filter(x => x.on && ITEMS[x.id] && ITEMS[x.id].equip && ITEMS[x.id].equip.wear);
const wornIn = (c, s) => wornClothes(c).some(x => x.slot === s || x.id === s);
function clothSlotFor(c, g) { const s = ITEMS[g.id].equip.slot || "upper"; if (s !== "acc") return s;
  const used = wornClothes(c).filter(x => x !== g).map(x => x.slot); return ["acc1", "acc2", "acc3"].find(a => !used.includes(a)) || "acc1"; }
// Shed one worn item (a random one, or the one in `slot`): it goes back in the pack. Mudge's body (trait strips) and fx stripClothes.
function stripOne(c, slot, text) {
  const cand = wornClothes(c).filter(x => (!slot || x.slot === slot) && !curseLockOf(c, x)); if (!cand.length) return false;
  const g = cand[randInt(cand.length)]; g.on = false; g.slot = null;
  if (c === state.player) log("*" + prose(String(text || US.stripped).split("[item]").join(ITEMS[g.id].name.toLowerCase())) + "*"); return true;
}
function equipWhy(c, g) {
  if (state.mode === "combat") return US.notNow;
  { const E = ITEMS[g.id].equip;
    if (!g.on && !canUseHands(c) && !E.wear) return US.noHandsWear;   // a held tool or weapon: mouth-carry is for simple pack use, not wielding; feral grants are the fight alternative
    const fw = !g.on && gearFitWhy(c, E); if (fw) return fw;   // does not fit this body (src/wear.js)
    if (!g.on && E.wear) { const s = clothSlotFor(c, g), held = wornClothes(c).find(x => x !== g && x.slot === s && curseLockOf(c, x)); if (held) return US.slotHeld(ITEMS[held.id].name); } }
  if (g.on || !g.card) return null;
  return c.deck.some(x => !x.item && !x.from && x.src === "Baseline" && (x.id === "Strike" || x.id === "Guard")) ? null : US.noFreeSlot;
}
function equipGear(c, u, quiet) {
  const g = gearOf(c, u); if (!g || g.on || equipWhy(c, g)) return false;
  if (g.card) {
    const free = x => !x.item && !x.from && x.src === "Baseline";
    const i = c.deck.findIndex(x => free(x) && x.id === "Strike") >= 0 ? c.deck.findIndex(x => free(x) && x.id === "Strike") : c.deck.findIndex(x => free(x) && x.id === "Guard");
    g.card.was = c.deck[i].id; g.card.item = g.u; c.deck[i] = g.card; g.card = null;
  }
  const wear = ITEMS[g.id].equip.wear; if (wear) { const s = clothSlotFor(c, g); wornClothes(c).forEach(x => { if (x !== g && x.slot === s) { x.on = false; x.slot = null; } }); g.slot = s; }   // one item per slot
  if (ITEMS[g.id].equip.cursed && c === state.player && ITEMS[g.id].equip.cursed.onWear) log(`*${prose(ITEMS[g.id].equip.cursed.onWear)}*`);
  g.on = true; if (c === state.player) { c.deckSeen = deckIds(c); if (!quiet) log(wear ? `*You put on the ${ITEMS[g.id].name}.*` : `*You take up the ${ITEMS[g.id].name}.*`); }
  return true;
}
function unequipGear(c, u) {
  const g = gearOf(c, u); if (!g || !g.on || state.mode === "combat") return false;
  { const K = curseLockOf(c, g); if (K) { if (c === state.player) log(`*${prose(K.why || US.cursedHeld(ITEMS[g.id].name))}*`); return false; }
    const K2 = ITEMS[g.id].equip.cursed; if (K2 && K2.consume) { if (K2.consume.item) c.items[K2.consume.item] = Math.max(0, (c.items[K2.consume.item] || 0) - 1); if (K2.consume.coin) c.coin = Math.max(0, c.coin - K2.consume.coin); } }
  const i = c.deck.findIndex(x => x.item === g.u);
  if (i >= 0) { g.card = c.deck[i]; c.deck[i] = mkInst(g.card.was || "Strike", "Baseline"); }
  g.on = false; g.protect = null; g.slot = null; if (c === state.player) { c.deckSeen = deckIds(c); log(ITEMS[g.id].equip.wear ? `*You take off the ${ITEMS[g.id].name}.*` : `*You put the ${ITEMS[g.id].name} away.*`); }
  return true;
}
function setGearSkill(c, u, skill) {   // the gunsmith / trainer: the item gives a different card from its pool (a fresh one)
  const g = gearOf(c, u), it = g && ITEMS[g.id]; if (!g || !it.equip.pool || !it.equip.pool.includes(skill) || g.skill === skill) return false;
  g.skill = skill; const inst = g.on ? c.deck.find(x => x.item === g.u) : g.card;
  const fresh = mkInst(skill, "Item", { item: g.u, was: inst && inst.was });
  if (g.on) { const i = c.deck.indexOf(inst); c.deck[i] = fresh; if (c === state.player) c.deckSeen = deckIds(c); } else g.card = fresh;
  log(`*The ${it.name} now gives ${skill}.*`); return true;
}
function setProtect(c, gu, cardU) { const g = gearOf(c, gu); if (!g || !g.on) return false; g.protect = g.protect === cardU ? null : cardU; return true; }
const gearCount = (c, id) => (c.gear || []).filter(g => g.id === id).length;
// ---- what a fight plays with: the stored deck, the temporary Mental flips, and one card per consumable you carry (the Pack)
function grantIds(c, ids) {   // the fight-only grants (FIGHT_GRANTS): each one whose cond holds takes its `over` card, else a baseline Strike / Guard
  ids = ids.slice();
  FIGHT_GRANTS.forEach(f => { if (!CARDS[f.card] || !checkCond(f.cond, c)) return; const overs = [].concat(f.over || []);
    let i = ids.findIndex((x, j) => overs.includes(x) && !(c.deck[j] || {}).item); if (i < 0) i = ids.findIndex((x, j) => (x === "Strike" || x === "Guard") && !(c.deck[j] || {}).item);
    if (i >= 0) ids[i] = f.card; });
  return ids;
}
const packCards = c => Object.keys(c.items || {}).filter(k => ITEMS[k] && ITEMS[k].cardId && c.items[k] > 0).map(k => ITEMS[k].cardId);
function combatIds(c, me) { return grantIds(c, deckIds(c)).concat(me ? packCards(c) : []); }
