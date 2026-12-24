// ---------------------------------------------------------------- src/combat.js: decks from the body, lust takeover, kink cards, body-changing fx, combat
// v0.9 combat: ONE card a turn, no energy. Both sides are "fighters" on one sheet (HP, Lust, block, fight-scoped stat drains, a deck) and play the same card data.
// Win meters: HP to 0, Lust full. Will erosion (hypnosis, herd conditioning, some demons) drains Will; worn down to WILL_BREAK it also ends the fight. Foes pick from their own hand; big moves (tele) are wound up a turn ahead.

// ---------------------------------------------------------------- items and card presentation (the deck itself: src/deck.js)
const itemUsable = id => !!(ITEMS[id] && ITEMS[id].use);
function useItem(id) {   // from the pack, outside combat only: applies its `use` effects and uses one up
  const p = state.player, it = ITEMS[id];
  if (state.mode !== "explore" || !itemUsable(id) || !(p.items[id] > 0)) return false;
  p.items[id]--; log(`*${canUseHands(p) ? "You use the " + it.name + "." : prose(US.mouthUse(it.name))}*`); applyFx(it.use, "choice"); return true;
}
const isSexual = id => CARDS[id].fx.some(f => f.k === "lust");
// ---- card presentation data (UI reads these)
function cardType(id) { const c = CARDS[id]; return c.takeover ? "takeover" : c.item ? "item" : c.junk || c.filler ? "junk" : c.tf ? "tf" : isSexual(id) ? "lust" : c.fx.some(f => f.k === "dmg") ? "attack" : c.fx.some(f => f.k === "mental" || f.k === "skip") ? "mental" : "skill"; }
const TYPE_LABEL = { item: "Item", takeover: "Lust takeover", junk: "Unwanted", tf: "Transformation", lust: "Lust", attack: "Attack", skill: "Skill", mental: "Will" };
const TYPE_GLYPH = { item: "\u25C6", takeover: "\u2764", junk: "\u2716", tf: "\u2742", lust: "\u2665", attack: "\u2694", skill: "\u25C8", mental: "\u2735" };
// ---- card tags (keywords): the card's own `tags`, then tags read off what it does. Each has a rules line in TAGS (content/tags/); a few change numbers (tagRiders).
const SP_TAG = { demon: "Demon", rat: "Rat", stag: "Stag", corvid: "Corvid", bull: "Cow", human: "Human", goblin: "Goblin", fennec: "Fennec", gnoll: "Gnoll", otter: "Otter", pig: "Pig", seal: "Seal", eel: "Eel", walrus: "Walrus" };
function cardTags(id) {
  const c = CARDS[id], t = (c.tags || []).slice(), has = k => c.fx.some(f => f.k === k), add = x => { if (TAGS[x] && !t.includes(x)) t.push(x); };
  if (c.sp && SP_TAG[c.sp]) add(SP_TAG[c.sp]);
  const magic = t.includes("Hex") || t.includes("Potion");
  if (has("dmg") && !magic) add("Physical");
  if ((has("lust") || has("foeLust")) && !magic) add("Lust");
  if (has("mental")) add("Will");
  if (has("block") && !has("dmg")) add("Defence");
  if (c.tf || has("tf") || has("tfPart") || has("grow") || has("pressure")) add("Transformation");
  if (c.fx.some(f => f.pierce)) add("Pierce");
  if (c.tele) add("Telegraph"); if (c.cd) add("Cooldown"); if (c.clear) add("Clear"); if (c.exhaust) add("Exhaust"); if (c.unplayable) add("Unplayable"); if (c.stuck) add("Stuck"); if (c.next && (c.next.hand || c.next.only)) add("Overwrite");
  if (c.junk || c.filler) add("Unwanted"); if (c.item) add("Item"); if (Object.keys(ITEMS).some(k => ((ITEMS[k].equip || {}).pool || []).includes(id))) add("Gear"); if (c.kink) add("Kink"); else if (c.takeover) add("Takeover");
  return t;
}
// The stat that feeds a number: the first tag (overriding tags first: Hex, Potion) whose `boosts` lists the effect kind. +1 per STAT_CARD_DIV points.
function statFor(id, kind) {
  const tags = cardTags(id).map(x => TAGS[x]).filter(T => T && (T.boosts || []).includes(kind));
  const T = tags.find(x => x.overrides) || tags[0]; return T ? T.stat || null : null;
}
const statBonus = (c, id, kind) => { const st = statFor(id, kind); return st ? Math.floor(statOf(c, st) / STAT_CARD_DIV) : 0; };
// Lines for the card's tooltip: tags with their rules, then every scaling formula and its live value right now.
function cardTip(id, c) {
  c = c || state.player; const card = CARDS[id], tags = cardTags(id), m = getMods(c), sp = derive(c).species;
  const lbl = { dmg: "damage", lust: "lust", mental: "Will erosion", block: "block" };
  const isHit = (f, k) => (f.k === k || (k === "lust" && f.k === "foeLust")) && !f.if && !f.vs;
  const kinds = ["dmg", "lust", "mental", "block"].filter(k => card.fx.some(f => isHit(f, k)));
  const stat = [];
  kinds.forEach(k => {
    const st = statFor(id, k); if (!st) return;
    const v = statOf(c, st), raw = Math.floor(v / STAT_CARD_DIV), b = k === "mental" ? Math.round(raw / 2) : raw;
    const hits = card.fx.filter(f => isHit(f, k)).length;
    stat.push(`${STAT_NAMES[st]} ${v}: +${b} ${lbl[k]}${hits > 1 ? ` per hit (×${hits} = +${b * hits})` : ""} (+1 per ${STAT_CARD_DIV}${k === "mental" ? ", halved" : ""})`);
  });
  card.fx.forEach(f => {
    if (!f.scale) return;
    const pts = sp[f.scale.sp] || 0, cur = Math.min(SCALE_CAP, f.scale.n * pts), k = f.k === "foeLust" ? "lust" : f.k;
    stat.push(`${SPECIES_LABEL[f.scale.sp] || f.scale.sp} parts (${pts}): +${cur} ${lbl[k] || k} (+${f.scale.n} per part, max +${SCALE_CAP})`);
  });
  tags.forEach(t => {
    const R = TAGS[t] || {};
    if (R.scaleSp) { const pts = sp[R.scaleSp] || 0, per = R.per || 1, cap = R.cap || 3, cur = Math.min(cap, Math.floor(pts / per));
      stat.push(`${t} (${SPECIES_LABEL[R.scaleSp] || R.scaleSp} parts ${pts}): +${cur} (+1 per ${per}, max +${cap})`); }
    if (R.plusNoBlock) stat.push(`${t}: +${R.plusNoBlock} vs unblocked target`);
    if (R.plusWillBelow) stat.push(`${t}: +${R.plusWillBelow[1]} vs Will under ${R.plusWillBelow[0]}`);
    if (m["cardBonus_" + t]) stat.push(`${t} bonus: +${m["cardBonus_" + t]} (curses/gear)`);
  });
  const dmgHits = card.fx.filter(f => isHit(f, "dmg")).length;
  if (dmgHits && m.attackBonus) stat.push(`Attack bonus: +${m.attackBonus} damage${dmgHits > 1 ? " per hit" : ""} (body/gear)`);
  if (kinds.includes("lust") && m.lustDealtPct) stat.push(`Lust dealt: ${m.lustDealtPct > 0 ? "+" : ""}${m.lustDealtPct}% (body/gear)`);
  if (c === state.player && kinds.some(k => k === "dmg" || k === "lust")) { const L = statOf(c, "luck"); stat.push(`Luck ${L}: ${Math.round(critChance(L) * 100)}% chance to crit (x${CRIT_MULT})`); }
  card.fx.forEach(f => { if (f.k === "selfDmg" && f.pct != null) stat.push(`Costs ${Math.round(f.pct * 100)}% of max HP (${Math.max(1, Math.round(derive(c).maxHp * f.pct))} HP now), never below 1 HP`); });
  card.fx.forEach(f => { if (f.k === "buff") { const v = statOf(c, f.s); stat.push(`${STAT_NAMES[f.s]} ${v}: ${f.n > 0 ? "+" : ""}${f.n} for the fight${f.s === "luck" ? ` (crit ${Math.round(critChance(v) * 100)}% -> ${Math.round(critChance(v + f.n) * 100)}%)` : ""}`); } });
  return { tags: tags.filter(t => t !== card.core).map(t => ({ t, text: TAGS[t] ? TAGS[t].text : "" })), stat };
}
function condLabel(k) {
  if (k.anyOf) return k.anyOf.map(condLabel).join(" or ");
  if (k.lustGte != null) return "Lust " + k.lustGte + "+"; if (k.corrGte != null) return "Corruption " + k.corrGte + "+";
  if (k.willGte != null) return "Will " + k.willGte + "+"; if (k.willLt != null) return "Will under " + k.willLt;
  if (k.spGte) return SPECIES_LABEL[k.spGte[0]] + " parts " + k.spGte[1] + "+"; if (k.tag) return [].concat(k.tag).join(", "); return "body";
}
function cardSource(id, c) {
  c = c || (state && state.player); const card = CARDS[id];
  if (card.kink) return "Kink: " + KINKS[card.kink].name;
  if (card.takeover) return "Lust takeover";
  if (card.item) return US.packSrc;
  const inst = c && (c.deck || []).find(x => x.id === id); if (!inst) return (FIGHT_GRANTS.find(f => f.card === id) || {}).src || "Special";
  return inst.item && gearOf(c, inst.item) ? ITEMS[gearOf(c, inst.item).id].name : inst.src;
}
function handSize(c) {
  const m = getMods(c); let n = HAND_BASE + Math.floor(statOf(c, "wit") / HAND_WIT_DIV) + (m.handSize || 0);
  if (willOf(c) < WILL_LOW) n -= 1;
  if (statOf(c, "wit") < HAND_WIT_LOW) n -= 1;   // a badly drained Wit can take the hand down to 1
  return clamp(n, HAND_MIN, HAND_MAX);
}
function applyFightStat(F, s, n) {   // fight-scoped; stacks; no upper cap in a fight, floor 0
  if (!F || !n || !STATS.includes(s)) return 0;
  const c = bodyOf(F), before = statOf(c, s);
  F.fightStats = F.fightStats || {};
  const cur = F.fightStats[s] || 0, applied = Math.max(0, before + n) - before;   // no upper cap in a fight; floor 0
  if (!applied) return 0;
  F.fightStats[s] = cur + applied;
  if (!F.fightStats[s]) delete F.fightStats[s];
  return applied;
}
// ---- deck changes are events: a TF (in or out of a fight) that changes a slot logs it and queues a dissolve (state.reveal, read by the UI)
function deckPairs(old, now) { const out = []; now.forEach((id, i) => { if (old[i] && old[i] !== id) out.push({ from: old[i], to: id }); }); return out; }
function announcePairs(pairs, whose) {
  if (!pairs.length) return;
  if (pairs.length > 3) log(`*${whose} moveset shifts: ${pairs.map(x => x.from + " becomes " + x.to).join(", ")}.*`);
  else pairs.forEach(x => log(`*${whose} ${x.from} becomes ${x.to}.*`));
}
function noteDeckChanges() {   // out of combat (and on load): compare your deck with the one you last saw
  if (!state || !state.player) return; const p = state.player;
  if (state.combat) return syncDeck(state.combat.me);
  gearSweep(p); deckSync(p); const now = deckIds(p);
  if (!Array.isArray(p.deckSeen) || p.deckSeen.length !== now.length) { p.deckSeen = now; return; }
  const pairs = deckPairs(p.deckSeen, now); p.deckSeen = now; if (!pairs.length) return;
  if (p.deckWhy) { log("*" + p.deckWhy + "*"); delete p.deckWhy; }
  announcePairs(pairs, "Your"); state.reveal = (state.reveal || []).concat(pairs.map(x => Object.assign({ why: "" }, x)));
}
// In a fight: swap the changed cards wherever they are (hand first), and record the dissolve so the UI can show it on the card
function syncDeck(F) {
  const cb = state.combat; if (!cb || !F) return; const body = bodyOf(F); deckSync(body); const now = combatIds(body, F.me);
  const n = (body.deck || []).length, pairs = deckPairs((F.slots || now).slice(0, n), now.slice(0, n)); F.slots = now; if (F.me) state.player.deckSeen = deckIds(body);   // the Pack cards past the deck never pair
  if (!pairs.length) return;
  pairs.forEach(x => {
    let done = false;
    for (const pile of ["hand", "draw", "discard"]) { const i = F[pile].indexOf(x.from); if (i >= 0) { F[pile][i] = x.to; done = true; if (pile === "hand") (cb.dissolve = cb.dissolve || []).push({ side: F.me ? "me" : "foe", i, from: x.from, to: x.to }); else if (F.me) state.reveal = (state.reveal || []).concat([x]); break; } }
    if (!done && F.me) { const sw = (cb.swaps || []).find(s => s.orig === x.from); if (sw) sw.orig = x.to; state.reveal = (state.reveal || []).concat([x]); }
  });
  if (F.me && body.deckWhy) { log("*" + body.deckWhy + "*"); delete body.deckWhy; }
  announcePairs(pairs, F.me ? "Your" : F.name + "'s");
}

// ---------------------------------------------------------------- LUST TAKEOVER (the deck reflects your state)
// Level = floor(Lust / TAKEOVER_STEP), 0..6. During a fight, level/6 of the ordinary cards in hand + draw pile are swapped
// for takeover cards (body-aware, mostly harmful or dead). Swaps are recorded so Focus-style "clear your head" can undo some;
// all of it lives in combat piles only, so it ends with the fight. At level 6 everything you draw is a takeover card.
function takeoverLevel(c) {   // (Lust steps scale up with a max Lust above 100, so a bigger meter takes longer to fill.) A curse can shift the level up (only once Lust is 5+, so a calm fight stays calm)
  const shift = c.lust >= 5 ? (c.curses || []).reduce((s, id) => s + ((CURSES[id] && CURSES[id].mods && CURSES[id].mods.takeoverShift) || 0), 0) : 0;
  if (shift && Math.floor(c.lust / (TAKEOVER_STEP * Math.max(1, maxLust(c) / LUST_MAX))) + shift > 0) (c.curses || []).forEach(id => { if (CURSES[id] && CURSES[id].mods && CURSES[id].mods.takeoverShift) feel(c, id); });
  return Math.min(TAKEOVER_MAX, Math.floor(c.lust / (TAKEOVER_STEP * Math.max(1, maxLust(c) / LUST_MAX))) + shift);
}
function takeoverOk(id, c) { const k = CARDS[id]; return !!k.takeover && !k.kink && (!k.needTag || hasTag(c, k.needTag)) && (!k.needAny || k.needAny.some(t => hasTag(c, t))) && (!k.notTag || !hasTag(c, k.notTag)); }
function takeoverPick(level, c) {
  const pool = Object.keys(CARDS).filter(id => takeoverOk(id, c) && CARDS[id].level <= level), w = id => CARDS[id].level * CARDS[id].level;
  let r = rand() * pool.reduce((s, id) => s + w(id), 0);
  for (const id of pool) { r -= w(id); if (r <= 0) return id; }
  return pool[pool.length - 1];
}
function takeoverStats(cb) {
  const ids = cb.me.hand.concat(cb.me.draw).filter(id => !CARDS[id].junk);
  return { total: ids.length, swapped: ids.filter(id => CARDS[id].takeover && !CARDS[id].kink).length, hand: cb.me.hand.filter(id => CARDS[id].takeover && !CARDS[id].kink).length, kink: ids.filter(id => CARDS[id].kink).length };
}
// ---------------------------------------------------------------- KINK cards (v0.7)
// Kinks are imposed conditions. "Fantasize" blocked cards of each kind you carry enter your hand and draw pile more often as Lust climbs.
function kinkLine(kinkId, def, body) {   // the line for this kink against this foe, or "" when the foe has nothing that fits (then no card appears)
  const K = KINKS[kinkId]; if (!K) return ""; const p = state.player; let line = null;
  if (K.orient) { const fs = foeSexOf(body); if (fs && attractedTo(p, body) && K.lines[fs]) line = K.lines[fs]; }
  else for (const tg of K.tags) if (def && kinkTagsOf(def, body).includes(tg) && K.lines[tg]) { line = K.lines[tg]; break; }
  return line ? prose(line, { c: body || p }) : "";
}
const kinksVs = (c, enemyId, body) => (c.kinks || []).filter(k => kinkLine(k, ENEMIES[enemyId], body));   // the kinks this foe actually triggers
function cardFlavor(id) {   // the generated line for a kink card against the current foe ("" for any other card or out of combat)
  const k = CARDS[id] && CARDS[id].kink, cb = state.combat; if (!k || !cb) return "";
  feel(state.player, "kink:" + k);   // a kink shows in the afflictions once its card has turned up
  return kinkLine(k, ENEMIES[cb.enemyId], cb.body);
}
function addKink(id) {
  const p = state.player, K = KINKS[id]; if (!K || p.kinks.includes(id)) return false;
  if (K.orient) p.kinks = p.kinks.filter(x => !KINKS[x].orient);   // straight and gay exclude each other
  if (p.kinks.length >= MAX_KINKS) { log("*You already carry as many kinks as you can hold.*"); return false; }
  p.kinks.push(id); log(`*Kink gained: ${K.name}. ${K.text}*`); return true;
}
function removeKink(id) {
  const p = state.player; if (id === "any") id = p.kinks.find(k => !(p.hex && p.hex.kinkLocked === k)); const i = p.kinks.indexOf(id); if (i < 0 || (p.hex && p.hex.kinkLocked === id)) return false;
  p.kinks.splice(i, 1); log(`*Kink lifted: ${KINKS[id].name}.*`); return true;
}
// ---------------------------------------------------------------- body-changing event effects (the Gloryhole and its comebacks)
// Size thief: a primary cock over 3" is cut to 1"; at 3" or less every cock (and so the balls) is taken whole and you are left with a pussy. The inches go in
// state.flags.stolen_inches and the organs in state.stolen { cocks, balls } (the big orc who took them recurs in other events; flag met_size_orc).
function sizeThief() {
  const p = state.player, O = p.organs; if (p.hex) return;
  if (!hasCock(p)) { growBody(p, "bust", -1); return; }   // no cock: the drain takes from the bust instead (grow/shrink, no curse)
  if (cockOf(p).len < 3) {
    const sp = (organDef("cock", cockOf(p).type) || {}).species || "human";
    state.stolen = { cocks: JSON.parse(JSON.stringify(O.cocks)), balls: O.balls ? Object.assign({}, O.balls) : null }; state.flags.stolen_inches = cockOf(p).len;
    O.cocks = []; O.balls = null; if (!O.pussy) O.pussy = newPussy(pussyTypeFor(sp));
    log(`*Your cock is gone, and you have a pussy where it was. (It is stored with the orc, for now.)*`); organDone(p);
  } else {
    const before = cockOf(p).len; growBody(p, "cock", 1 - before);   // shrink through the ordinary grow/shrink path
    const lost = Math.round((before - cockOf(p).len) * 10) / 10;
    state.flags.stolen_inches = Math.round(((state.flags.stolen_inches || 0) + lost) * 10) / 10;
    log(`*(The rest is stolen.)*`);
  }
}
function returnInches() {
  const p = state.player, n = state.flags.stolen_inches, O = p.organs; if (!n) return;
  if (state.stolen && state.stolen.cocks && !hasCock(p) && !p.hex) { O.cocks = state.stolen.cocks; O.balls = state.stolen.balls || newBalls(O.cocks[0]); }
  else if (hasCock(p)) { const k = O.cocks[0], was = k.len; k.len = round1(k.len + n); k.girth = round1(k.girth * k.len / was); }
  else return;
  delete state.stolen; delete state.flags.stolen_inches; organDone(p); log(`*Your cock is back, with every stolen inch.*`);
}
// Canine / equine (fx setGenitals { set, sex }): the species' whole set (sheath and knot or flare, with balls). sex "m" makes every cock that type (one is added
// if you have none) and takes any pussy; "f" makes the pussy that type (added if none) and takes any cocks; no sex converts what you have. A hex or lock blocks it.
function setGenitalsSet(set, sex) {
  const p = state.player, O = p.organs; if (p.hex || organLocked(p, "cock") || organLocked(p, "pussy")) return;
  const wantC = sex === "m" || (!sex && hasCock(p)), wantP = sex === "f" || (!sex && !!pussyOf(p));
  if (wantC && !organDef("cock", set)) return; if (wantP && !organDef("pussy", set)) return;
  if (wantC) { if (!O.cocks.length) O.cocks.push(newCock(set)); O.cocks.forEach(k => { k.type = set; delete k.color; }); if (!O.balls) O.balls = newBalls(O.cocks[0]); }
  if (wantP) { if (!O.pussy) O.pussy = newPussy(set); O.pussy.type = set; delete O.pussy.color; }
  if (sex === "m") O.pussy = null; if (sex === "f") { O.cocks = []; O.balls = null; }
  organDone(p); log("*" + prose(organDef(wantC ? "cock" : "pussy", set).tf, { c: p }) + "*");
}
// The pig hex (fx hexGenitals { id, cock: { type, len, girth }, balls: { size }, pussy: null | {...}, curse, orient }): those genitals, the curses and an imposed
// orientation, all pinned until dispelHex. Your own genitals are stored on c.hex.prev (it travels with the body).
function hexGenitals(f) {
  const p = state.player, O = p.organs; if (p.hex) return;
  const replaced = p.kinks.filter(k => KINKS[k] && KINKS[k].orient && k !== f.kink);
  p.hex = { id: f.id || "hex", type: f.cock ? f.cock.type : null, spread: 0, prev: { cocks: JSON.parse(JSON.stringify(O.cocks)), balls: O.balls ? Object.assign({}, O.balls) : null, pussy: O.pussy ? Object.assign({}, O.pussy) : null, orient: p.orient }, replaced: [], kinkLocked: null, curses: [] };
  O.cocks = f.cock ? [newCock(f.cock.type, f.cock)] : []; O.balls = O.cocks.length ? newBalls(O.cocks[0], f.balls || {}) : null; O.pussy = f.pussy ? newPussy(f.pussy.type || "human", f.pussy) : null;
  [].concat(f.curse || []).forEach(k => { if (CURSES[k] && !p.curses.includes(k)) { p.curses.push(k); p.hex.curses.push(k); } });   // the hex's curses go when it breaks
  if (f.orient && ORIENTATIONS[f.orient]) { p.orient = f.orient; p.hex.orientSet = f.orient; }   // an orientation change, not a kink: it is part of who the hex makes you (restored when it breaks)
  state.flags.pig_hexed = true; organDone(p);
  log(`*Your genitals are now ${sexWords(p)}, and they will not change back until the hex is broken.${f.orient ? " " + US.orientNow(ORIENTATIONS[f.orient]) : ""}*`);
}
// The hex spreading (curse field spread: { chance, stages: [{ text, fx }] }): each climax (onClimax, src/player.js) while the hexed genitals are yours may push it one
// stage further. Stage parts are real TFs and stay when the hex breaks; only the genitals go back. Returns true if it spread.
function hexSpread(p) {
  const h = p.hex; if (!h || (h.type && !cocksOf(p).some(k => k.type === h.type))) return false;
  const id = (p.curses || []).find(k => CURSES[k] && CURSES[k].spread), S = id && CURSES[id].spread;
  if (!S || (h.spread || 0) >= S.stages.length || rand() >= S.chance) return false;
  const st = S.stages[h.spread || 0]; h.spread = (h.spread || 0) + 1; feel(p, id);
  log("*" + prose(st.text, { c: p }) + "*"); applyFx(st.fx || [], "curse");
  return true;
}
function dispelHex(curse) {
  const p = state.player, h = p.hex, O = p.organs; if (curse) removeCurse(curse, true);
  if (!h) return;
  (h.curses || []).forEach(k => { if (k !== curse && p.curses.includes(k)) removeCurse(k, true); });
  if (h.orientSet && p.orient === h.orientSet && h.prev.orient) p.orient = h.prev.orient;
  O.cocks = h.prev.cocks || []; O.balls = O.cocks.length ? h.prev.balls : null; O.pussy = h.prev.pussy || null;
  if (h.kinkLocked) p.kinks = p.kinks.filter(k => k !== h.kinkLocked);
  (h.replaced || []).forEach(k => { if (!p.kinks.includes(k)) p.kinks.push(k); });
  delete p.hex; organDone(p); log("*The hex breaks. Your own body comes back.*");
}
// Hair Trigger and its kind (curse field onLustGain: { chance, needs: "attracted", text }): when Lust rises in a fight, and the foe is one your orientation applies to,
// the chance may put you straight to 100 Lust, and the normal lust-defeat flow takes it from there. Called only where a combat-end check follows.
function lustGainHook(n) {
  const cb = state.combat, p = state.player; if (!cb || !(n > 0) || p.lust >= maxLust(p)) return;
  const fs = cb.body || null;
  (p.curses || []).forEach(id => {
    const T = CURSES[id] && CURSES[id].onLustGain; if (!T || p.lust >= maxLust(p)) return;
    if (T.needs === "attracted" && attractedTo(p, fs) !== true) return;
    if (rand() < T.chance) { p.lust = maxLust(p); feel(p, id); log(`*${T.text}*`); }
  });
}
function randomKink() { const own = state.player.kinks, pool = Object.keys(KINKS).filter(k => !own.includes(k) && !KINKS[k].orient); return pool.length ? pool[randInt(pool.length)] : null; }
function kinkShare(c, nSlots, nk) {   // how many of your cards turn into kink cards: scales with Lust and with how many of your kinks this foe triggers
  nk = nk == null ? (c.kinks || []).length : nk; return nk ? Math.round(nSlots * Math.min(0.4, (c.lust / 100) * 0.25 * nk)) : 0;
}
function updateTakeover() {
  const cb = state.combat; if (!cb) return; const p = state.player, level = takeoverLevel(p); cb.takeLevel = level; cb.swaps = cb.swaps || []; cb.flash = cb.flash || [];
  const slots = []; cb.me.hand.forEach((id, i) => slots.push({ a: cb.me.hand, i, hand: true })); cb.me.draw.forEach((id, i) => slots.push({ a: cb.me.draw, i }));
  const counted = slots.filter(s => { const k = CARDS[s.a[s.i]]; return !k.junk && !k.stuck; });
  const isKink = s => !!CARDS[s.a[s.i]].kink, isTake = s => CARDS[s.a[s.i]].takeover && !isKink(s);
  let n = 0, nk = 0;
  // kink fantasies first (they stay even at the top takeover level), then the level's share of the remaining ordinary cards
  const active = kinksVs(p, cb.enemyId, cb.body);   // only kinks this foe fits: a foe with no matching trait raises no kink cards at all
  const kwant = kinkShare(p, counted.length, active.length), khave = counted.filter(isKink).length;
  if (kwant > khave) {
    const elig = shuffle(counted.filter(s => !CARDS[s.a[s.i]].takeover));
    for (let k = 0; k < kwant - khave && k < elig.length; k++) {
      const s = elig[k], repl = KINKS[active[randInt(active.length)]].card;
      cb.swaps.push({ repl, orig: s.a[s.i] }); s.a[s.i] = repl; nk++; if (s.hand) cb.flash.push(s.i);
    }
  }
  if (level) {
    const base = counted.filter(s => !isKink(s)).length, have = counted.filter(isTake).length;
    const want = level >= TAKEOVER_MAX ? base : Math.ceil(base * level / TAKEOVER_MAX);
    const elig = shuffle(counted.filter(s => !CARDS[s.a[s.i]].takeover));
    for (let k = 0; k < Math.max(0, want - have) && k < elig.length; k++) {
      const s = elig[k], repl = takeoverPick(level, p);
      cb.swaps.push({ repl, orig: s.a[s.i] }); s.a[s.i] = repl; n++; if (s.hand) cb.flash.push(s.i);
    }
  }
  // updateTakeover runs several times a turn: gather the counts and log once per turn (flushTakeoverLog)
  cb.pendN = (cb.pendN || 0) + n; cb.pendK = (cb.pendK || 0) + nk; cb.pendLevel = level;
}
function flushTakeoverLog() {
  const cb = state.combat; if (!cb) return; const p = state.player, n = cb.pendN || 0, nk = cb.pendK || 0;
  cb.pendN = 0; cb.pendK = 0;
  if (n) log(`*Lust ${Math.round(p.lust)}: takeover level ${cb.pendLevel}. ${n} card${n > 1 ? "s" : ""} in your head ${n > 1 ? "turn" : "turns"} into something else.*`);
  if (nk) log(`*Your kinks surface: ${nk} card${nk > 1 ? "s" : ""} in your head ${nk > 1 ? "turn" : "turns"} into fantasies.*`);
}
function revertTakeover(n) {
  const cb = state.combat; let done = 0; cb.swaps = cb.swaps || []; cb.flash = cb.flash || [];
  for (let k = cb.swaps.length - 1; k >= 0 && done < n; k--) {
    const sw = cb.swaps[k]; let pile = null, at = -1;
    for (const a of [cb.me.hand, cb.me.draw, cb.me.discard]) { const i = a.indexOf(sw.repl); if (i >= 0) { pile = a; at = i; break; } }
    if (!pile) continue;
    pile[at] = sw.orig; cb.swaps.splice(k, 1); done++; if (pile === cb.me.hand) cb.flash.push(at);
  }
  if (done) log(`*Your head clears a little: ${done} card${done > 1 ? "s" : ""} turn back into what they were.*`);
  return done;
}
// sexual cards are compelled at very low Mental, or by a curse (Rut) while Lust is high enough
function compelOn(c) { if (willOf(c) < WILL_LOW) return true; const id = (c.curses || []).find(k => CURSES[k] && CURSES[k].compelLust != null && c.lust >= CURSES[k].compelLust); if (id) feel(c, id); return !!id; }
const isCompelled = id => compelOn(state.player) && isSexual(id);

// ---------------------------------------------------------------- foes
function enemyLustMult(e, c) {
  const L = e.lust; if (L.max <= 0) return 0;
  let m = 1 - L.resist;
  if (L.likes.some(t => hasTag(c, t))) m *= 1.25;
  if (L.dislikes.some(t => hasTag(c, t))) m *= 0.75;
  return m;
}
// A foe's body is rolled when it is drawn. def.heightRange [lo, hi] (cm) is the final standing height; def.variants is a list of
// { id, label, desc, variant, kinkTags }: one is rolled (or chosen with variantId); its body variant (FS.variant) builds the body and the entry id is kept as c.foeVariant.
function makeFoeBody(id, variantId) {   // a real creature in the same part model as the player
  const def = ENEMIES[id]; if (!def.body) return null;
  const spec = Object.assign({}, def.body, { name: def.name, level: def.level || 1 }), vs = def.variants || [];
  const v = vs.length ? (variantId ? vs.find(x => x.id === variantId) : vs[randInt(vs.length)]) : null;
  if (variantId && vs.length && !v) throw new Error(`${id} has no variant "${variantId}" (${vs.map(x => x.id).join(", ")})`);
  if (v && v.variant) spec.variant = v.variant;   // a variants entry names a body variant (content/variants/foes.js)
  if (v && v.form) { spec.form = v.form; delete spec.variant; }   // ...or a whole form and sex (the bounty hunter's pool)
  if (v && v.sex) { spec.sex = v.sex; delete spec.pro; }
  const c = makeCreature(spec);
  if (v) c.foeVariant = v.id;
  if (def.heightRange) { const r = def.heightRange; c.height = r[0] + randInt(r[1] - r[0] + 1); c.height -= derive(c).heightCm - c.height; }   // final height, part modifiers included
  c.moves = (def.moves || []).slice();   // the foe's signature moves (kept for reference; the stored deck is what plays)
  c.deck = foeDeck(def, c);               // a real stored 10-card deck: a swap hands it over whole
  c.hp = derive(c).maxHp; return c;
}
const kinkTagsOf = (def, body) => { const v = body && body.foeVariant && ((def && def.variants) || []).find(x => x.id === body.foeVariant); return ((def && def.kinkTags) || []).concat(v && v.kinkTags || []); };
// opts: {hunt: fight the foe wearing your old body, body: a body drawn earlier, lead: keep the text of the event that started this fight}
// ---------------------------------------------------------------- the Look panel for a foe (third person; the same part model as yours)
function foeLook(id, body) {
  const def = ENEMIES[id], c = body || makeFoeBody(id), d = derive(c), race = raceLabel(c);
  const P = slot => PARTS[slot][c.parts[slot]], build = buildName(c);
  const partRows = [["Head", "head"], ["Covering", "covering"], ["Arms", "arms"], ["Legs", "lowerBody"], ["Tail", "tail"], ["Wings", "wings"], ["Horns", "horns"]]
    .filter(r => P(r[1]).species !== null).map(r => [r[0], P(r[1]).name]).concat([["Sex", sexWords(c)]]);
  const rows = measurements(c).filter(r => !settings.hideExplicit || ["Size", "Height", "Weight", "Build"].includes(r[0]));
  const flags = kinkTagsOf(def, c).slice(), vr = c.foeVariant && (def.variants || []).find(x => x.id === c.foeVariant);
  return { id, name: def.name, species: speciesLabel(def.species, c), archetype: def.archetype, sex: genderOf(c), reason: def.reason,
    paras: [prose(def.desc, { c }), `${artOf(race)} (${build} build), ${sizeOf(c).id} in size.`.replace(/^./, m => m.toUpperCase())].concat(vr ? [prose(vr.desc, { c })] : []),
    parts: partRows, rows, flags, tags: Array.from(d.tags) };
}

// ---------------------------------------------------------------- fighters
// cb.me (you) and cb.enemy (the foe) share one sheet: { me, name, maxHp, lustMax, mental, mentalStart, block, hand, draw, discard, exhaust, cd, skip, weak, expose, charge, plan, slots, goal }.
// Your HP and Lust live on state.player (they persist); the foe's live on its fighter. Mental in a fight is a working copy: yours starts at your Mental and
// comes back when the fight ends (mentalOf reads it, so compulsion, hand size and Mental conds see the erosion); the foe's is def.mental.
const bodyOf = F => (F.me ? state.player : state.combat.body);
const sheet = F => (F.me ? state.player : F);   // where hp and lust live
const maxHpOf = F => (F.me ? derive(state.player).maxHp : F.maxHp);
const otherOf = F => (F.me ? state.combat.enemy : state.combat.me);
const cdLeft = (F, id) => Math.max(0, (F.cd && F.cd[id]) || 0);
// enemy field hpScale: { per, max }: +per HP for every 100 coin of Crown bounty on you, up to +max (bounty hunters)
const foeHp = def => def.hp + (def.hpScale ? Math.min(def.hpScale.max || Infinity, Math.floor(bountyOf("crown") / 100) * def.hpScale.per) : 0);
function makeFighter(me, c, def) {
  const F = { me, name: me ? (perceivedName(c) || "You") : def.name, maxHp: me ? null : foeHp(def), lustMax: me ? 100 : def.lust.max,
    block: 0, hand: [], draw: [], discard: [], exhaust: [], cd: {}, skip: 0, weak: 0, expose: null, charge: null, plan: null, slots: combatIds(c, me), goal: me ? null : def.goal || "hp", fightStats: {} };
  if (!me) { F.hp = F.maxHp; F.lust = 0; }
  F.draw = shuffle(F.slots.slice()); return F;
}
function drawCards(F, n) {
  if (typeof F === "number") { n = F; F = state.combat.me; }
  while (n-- > 0) {
    if (!F.draw.length) { if (!F.discard.length) return; F.draw = shuffle(F.discard); F.discard = []; if (F.me) { updateTakeover(); flushTakeoverLog(); } }
    let id = F.draw.pop(); if (F.me) id = dumbCard(id); F.hand.push(id); if (F.me) runTrig(id, "onDraw");
  }
}
// ---- stuck cards, next-hand overwrite (docs/COMBAT.md). A stuck card (card field stuck: true) sits in the hand outside the normal draw: it is never
// discarded at the end of a turn, and it counts against MAX_HAND (normal draws are min(hand size, MAX_HAND - stuck)). It leaves when played (exhausted) or by unstick.
// card.next: { hand: [card ids] } | { only: <card type>, fallback: <card id> }: the player's (or foe's) NEXT hand is replaced; those generated cards vanish after the turn.
const MAX_HAND = 10, STUCK_MAX = 6;   // STUCK_MAX: no more than this many stuck cards in one hand (a clog always leaves a few draws)
const isStuck = id => !!(CARDS[id] && CARDS[id].stuck);
function addStuck(F, id, n) { if (!CARDS[id]) return 0; let k = 0; while (k < n && F.hand.filter(isStuck).length < STUCK_MAX) { F.hand.push(id); k++; } return k; }
function unstick(F, id, n) { let k = 0; for (let i = F.hand.length - 1; i >= 0 && (n == null || k < n); i--) if (isStuck(F.hand[i]) && (!id || F.hand[i] === id)) { F.hand.splice(i, 1); k++; } return k; }
function spendCard(F, id, exhaust) { const g = (F.gen || []).indexOf(id); if (g >= 0) { F.gen.splice(g, 1); return; } (exhaust || isStuck(id) ? F.exhaust : F.discard).push(id); }
function endHand(F) { F.hand.filter(id => !isStuck(id)).forEach(id => spendCard(F, id)); F.hand = F.hand.filter(isStuck); F.gen = []; }
function drawRound(F, size) {
  const stuck = F.hand.filter(isStuck).length, room = Math.max(0, Math.min(size, MAX_HAND - stuck)), N = F.next; F.next = null;
  if (N && N.hand) { F.gen = N.hand.filter(id => CARDS[id]).slice(0, room || 1); F.hand.push(...F.gen); return; }
  if (N && N.only) {   // draw only cards of that type (cardType), reshuffling once; none: the fallback card
    if (!F.draw.length) { F.draw = shuffle(F.discard); F.discard = []; }
    const pick = F.draw.filter(id => cardType(id) === N.only).slice(0, room || 1); pick.forEach(id => F.draw.splice(F.draw.indexOf(id), 1)); F.hand.push(...pick);
    if (!pick.length && CARDS[N.fallback]) { F.gen = [N.fallback]; F.hand.push(N.fallback); } return; }
  const n = room - (F.hand.length - stuck); drawCards(F, stuck ? n : Math.max(1, n));
  const extra = ((N && N.add) || []).filter(id => CARDS[id]);   // next: { add: [card ids], addItems: n }: extra cards on top of a normal draw (they vanish after the turn)
  if (N && N.addItems) { const ids = Object.keys(ITEMS).filter(k => ITEMS[k].cardId && !ITEMS[k].equip).map(k => ITEMS[k].cardId); for (let q = 0; q < N.addItems && ids.length; q++) extra.push(ids[randInt(ids.length)]); }
  if (extra.length) { F.gen = (F.gen || []).concat(extra); F.hand.push(...extra); }
}
// dumbAs { witBelow, card }: with your Wit under the line, this card comes up as the other one (Mudge's Belch / Ball Scratch)
const dumbCard = id => { const D = CARDS[id] && CARDS[id].dumbAs; return D && CARDS[D.card] && statOf(state.player, "wit") < D.witBelow ? D.card : id; };
function runTrig(id, when) {
  const p = state.player;
  (CARDS[id].trig || []).forEach(t => {
    if (t.when !== when) return;
    if (t.k === "selfLust") { addLust(p, t.n); log(CARDS[id].kink ? `*${id}: ${cardFlavor(id)} +${t.n} lust.*` : `*${id}: +${t.n} lust.*`); if (when !== "onDraw") lustGainHook(t.n); }
  });
}
function startCombat(enemyId, opts) {
  opts = opts || {}; const e = ENEMIES[enemyId], p = state.player;
  noteDeckChanges();
  const hunted = opts.hunt ? state.thieves[opts.thiefKey || state.thiefKey] : null, body = hunted ? hunted.rec : (opts.body || makeFoeBody(enemyId));
  if (hunted) { state.thiefKey = hunted.scenario; hunted.met++; }
  state.combat = { enemyId, noFlee: !!opts.noFlee, hunt: !!opts.hunt, bounty: opts.bounty || null, thiefKey: hunted ? hunted.scenario : null, body, turn: 0, clearHead: false, takeLevel: 0, swaps: [], flash: [], dissolve: [], log: [] };
  const cb = state.combat;
  cb.me = makeFighter(true, p, null); cb.enemy = makeFighter(false, body, e);
  if (opts.bounty && bountyDef(opts.bounty) && (bountyDef(opts.bounty).targetName || NPCS[bountyDef(opts.bounty).target])) cb.enemy.name = bountyTargetName(bountyDef(opts.bounty));   // a bounty on a named target
  if (hunted) cb.enemy.name = hunted.named ? `${hunted.wearsName} (${thiefLabel(hunted)}, in your old body)` : thiefLabel(hunted) + " (in your old body)";
  p.deckSeen = deckIds(p);
  if (state.devItemCards) cb.me.draw.sort((x, y) => !!CARDS[x].item - !!CARDS[y].item);   // dev: item cards come off the top
  state.mode = "combat"; state.scene = null; state.hand = null;
  state.log = opts.lead && state.leadFrom != null ? state.log.slice(state.leadFrom) : []; state.leadFrom = null;   // a fight reads on a clean page (the lead-in is kept)
  const open = getMods(p).openLust || 0; if (open) { addLust(p, Math.max(0, Math.min(open, 99 - p.lust))); log(`*Your curse acts up: you start this fight with ${Math.round(p.lust)} lust.*`); }
  log(prose(e.desc, { c: body }) + (e.lust.max <= 0 ? "\n*(Lust-immune.)*" : ""));
  const hooked = (p.curses || []).some(id => CURSES[id] && CURSES[id].onFightStart);
  (p.curses || []).slice().forEach(id => { const C = CURSES[id]; if (!C || !C.onFightStart || !state.combat) return;   // generic curse hook: an fx list run once the fight is set up
    if (C.clearOnFightStart) { p.curses.splice(p.curses.indexOf(id), 1); log(`*${curseName(id)} is spent.*`); }
    applyFx(C.onFightStart, "auto"); });
  if (hooked && state.combat) { cb.me.slots = combatIds(p, true); cb.me.draw = shuffle(cb.me.slots.slice()); cb.me.name = perceivedName(p) || "You"; }   // a fight-start hook may have changed the body
  const sub = (p.curses || []).find(id => CURSES[id] && CURSES[id].autoLoseVs && hasTag(body, CURSES[id].autoLoseVs));   // Bull-Broken and its kind: no fight at all
  if (sub) { feel(p, sub); log(`*${CURSES[sub].submitText || "You submit."}*`); endCombat("lose", "submit"); return; }
  const mo = getMods(p).openBlock || 0, fo = getMods(body).openBlock || 0; cb.me.block += mo; cb.enemy.block += fo;
  drawCards(cb.enemy, handSize(body));
  updateTakeover();
  roundStart(true);   // logs the takeover once, after the opening draw
}
// A round: you start (block resets, cooldowns tick, draw up to your hand size), the foe has already shown its plan; you play one card (or pass); then the foe acts.
function turnTick(F, first) {
  const m = getMods(bodyOf(F)); F.block = (first ? F.block : 0) + Math.max(0, m.startBlock || 0);
  Object.keys(F.cd).forEach(id => { F.cd[id]--; if (F.cd[id] <= 0) delete F.cd[id]; });
  if (m.hpRegen && sheet(F).hp > 0) { if (F.me) healPlayer(m.hpRegen); else F.hp = Math.min(F.maxHp, F.hp + m.hpRegen); }
}
// Fatigue: a long fight wears both sides down (chip damage that grows each turn, and a small fight-only stat drain), so stalls and loops end.
function fatigueTick(cb) {
  const n = FATIGUE_DMG + (cb.turn - FATIGUE_TURN) * FATIGUE_STEP;
  [cb.me, cb.enemy].forEach(F => { sheet(F).hp -= n; FATIGUE_STATS.forEach(s => applyFightStat(F, s, -FATIGUE_DRAIN)); });
  log(`*${US.fatigue(n)}*`);
}
function roundStart(first) {
  const cb = state.combat, me = cb.me, p = state.player; if (!cb) return;
  cb.turn++; cb.clearHead = false;
  if (cb.turn >= FATIGUE_TURN) { fatigueTick(cb); checkCombatEnd(); if (!state.combat) return; }
  turnTick(me, first);
  updateTakeover();
  drawRound(me, handSize(p));
  cb.enemy.plan = aiPlan(cb.enemy);
  if (compelOn(p)) log("*Your thoughts keep snagging on one thing. Sexual cards in your hand are compelled.*");
  if (me.skip) { me.skip = 0; log("*You're dazed and lose your move.*"); finishMyTurn(); }
  flushTakeoverLog();
}
// ---- the foe's choice: its charged move if it wound one up, else the best card in its hand (by its goal), with a little noise
function aiScore(F, id) {
  const c = CARDS[id], T = otherOf(F), S = sheet(F), ST = sheet(T); let s = 0;
  c.fx.forEach(f => { const n = f.n || 0, w = k => (F.goal === k ? 1.35 : 1);
    if (f.k === "dmg") s += n * w("hp") * (ST.hp <= n ? 3 : 1);
    else if (f.k === "lust") s += n * w("lust") * (T.lustMax > 0 ? 1 : 0) * (ST.lust + n >= T.lustMax ? 3 : 1);
    else if (f.k === "mental") { const d = n; s += d * 2 * w("mental") * (willOf(bodyOf(T)) - d <= WILL_BREAK ? 3 : 1); }
    else if (f.k === "block") s += n * (S.hp < maxHpOf(F) * 0.5 ? 0.9 : 0.45);
    else if (f.k === "heal") s += S.hp < maxHpOf(F) * 0.6 ? n : n * 0.2;
    else if (f.k === "selfLust") s -= n * (n > 0 ? 0.6 : (S.lust > F.lustMax * 0.4 ? 0.8 : 0.2));
    else if (f.k === "selfMental") s += n * (((F.fightStats || {}).will || 0) < 0 ? 0.8 : 0.1);
    else if (f.k === "selfDmg") s -= n * 0.6;
    else if (f.k === "drain") s += n * 0.7; else if (f.k === "buff") s += n * 0.5;
    else if (f.k === "skip") s += 9; else if (f.k === "weaken" || f.k === "expose") s += 4;
    else if (["tf", "tfPart", "grow"].includes(f.k)) s += 4; else if (f.k === "draw") s += 1.5 * (f.n || 1);
  });
  return s * (0.85 + rand() * 0.3);
}
const playable = (F, id) => !!CARDS[id] && !CARDS[id].unplayable && !cdLeft(F, id);
function aiPlan(F) {
  if (F.charge) return { id: F.charge, fire: true };
  let best = null, bs = 0; F.hand.forEach(id => { if (!playable(F, id)) return; const s = aiScore(F, id); if (s > bs) { bs = s; best = id; } });
  if (!best) return { pass: true };
  return CARDS[best].tele ? { id: best, windup: true, core: CARDS[best].core, tags: cardTags(best) } : { id: best, core: CARDS[best].core, tags: cardTags(best) };   // core + tags: for counters to read
}
// The intent line: size words, no numbers. dmg / lust / mental totals map to a word by INTENT_BANDS (up to two shown, biggest first); otherwise one word for the move's kind.
const INTENT_KIND = { dmg: "dmg", lust: "lust", mental: "mental", block: "guard", heal: "heal", buff: "buff", selfMental: "buff", drain: "debuff", weaken: "debuff", expose: "debuff", skip: "debuff", stuck: "debuff", tf: "tf", tfPart: "tf", grow: "tf", randomTf: "tf", pressure: "tf" };
function intentOf(F, id) {
  const c = CARDS[id], sum = {}, me = bodyOf(F);
  const hits = { dmg: 0, lust: 0 };
  c.fx.forEach(f => { const k = INTENT_KIND[f.k]; if (!k) return; sum[k] = (sum[k] || 0) + (f.n || 0) * (f.chance || 1); if ((k === "dmg" || k === "lust") && !f.if && !f.vs) hits[k] += (f.chance || 1); });
  ["dmg", "lust"].forEach(k => { if (hits[k]) sum[k] += statBonus(me, id, k) * hits[k]; });
  const sized = ["dmg", "lust", "mental"].filter(k => sum[k] > 0).sort((a, b) => sum[b] - sum[a]).slice(0, 2);
  const words = sized.map(k => { const b = INTENT_BANDS[k]; return US.intent[k][sum[k] >= b[1] ? 2 : sum[k] >= b[0] ? 1 : 0]; });
  if (!words.length) words.push(US.intent[["guard", "heal", "buff", "debuff", "tf"].find(k => k in sum) || "other"]);
  return { text: words.join(US.intentAnd), core: c.core, tags: cardTags(id) };
}
function planText(F) {
  const pl = F.plan; if (!pl) return ""; if (pl.pass) return US.foePass;
  const w = intentOf(F, pl.id).text + (typeof dbgView === "function" && dbgView() ? ` (${pl.id}: ${CARDS[pl.id].text})` : "");
  return pl.windup ? US.foeWindup(w) : pl.fire ? US.foeFire(w) : w;
}
// ---- one card, either side
function vsOk(v, T) {
  if (!v) return true; const S = sheet(T);
  if (v.noBlock && T.block > 0) return false;
  if (v.hpBelow != null && !(S.hp < maxHpOf(T) * v.hpBelow)) return false;
  if (v.lustAbove != null && !(T.lustMax > 0 && S.lust > T.lustMax * v.lustAbove)) return false;
  return true;
}
const erodeAmt = n => (n > 0 ? n : 0);   // a "mental" number IS Will drained (v0.29: card numbers are Will, no halving)
const willBroken = F => ((F.fightStats || {}).will || 0) < 0 && willOf(bodyOf(F)) <= WILL_BREAK;   // eroded this fight and worn down to WILL_BREAK
const deckHasMental = F => F.slots.some(id => CARDS[id] && CARDS[id].fx.some(f => f.k === "mental"));
function weakTrack(T) {   // a foe's def.weak; for you, whichever track is closest to breaking. Mental only counts if the attacker has Mental cards.
  const A = otherOf(T), mOk = deckHasMental(A);
  if (!T.me) { const w = ENEMIES[state.combat.enemyId].weak || "hp"; return w === "mental" && !mOk ? (T.lustMax > 0 ? "lust" : "hp") : w; }
  const p = state.player, r = { hp: p.hp / maxHpOf(T), lust: 1 - p.lust / 100 }; if (mOk) r.mental = clamp((willOf(p) - WILL_BREAK) / 20, 0, 1);
  return Object.keys(r).sort((a, b) => r[a] - r[b])[0];
}
function lustInto(A, T, base, tags) {   // tags: the card's tags (lustTakenTag_<Tag> mods)
  tags = tags || [];   // the real lust a card lands: the target's resistances, attraction, mods
  const cb = state.combat, def = ENEMIES[cb.enemyId], p = state.player, mA = getMods(bodyOf(A)), mT = getMods(bodyOf(T));
  if (T.lustMax <= 0) return 0;
  let mult = (1 + (mA.lustDealtPct || 0) / 100) * orientMult(p, cb.body);
  if (!T.me) mult *= enemyLustMult(def, p);
  else { let pct = mT.lustTakenPct || 0; const fs = sexOf(bodyOf(A)); Object.keys(mT).forEach(k => { const m = /^lustTakenVs_(\w+)$/.exec(k), t = /^lustTakenTag_(\w+)$/.exec(k), x = /^lustTakenSex_(\w+)$/.exec(k);
    if (m && hasTag(bodyOf(A), m[1])) pct += mT[k]; if (t && tags.includes(t[1])) pct += mT[k]; if (x && fs === x[1]) pct += mT[k]; }); mult *= (1 + pct / 100) * (p.lust >= 70 ? 0.75 : 1);
    (p.curses || []).forEach(id => { const M = CURSES[id] && CURSES[id].mods; if (!M) return;   // a curse that just changed the lust you took is felt
      if (M.lustTakenPct || Object.keys(M).some(k => (/^lustTakenVs_(\w+)$/.exec(k) || [])[1] && hasTag(bodyOf(A), k.split("_")[1]) || (k.startsWith("lustTakenTag_") && tags.includes(k.split("_")[1])) || (k === "lustTakenSex_" + fs))) feel(p, id); }); }
  if (mult <= 0) return 0;
  let n = Math.max(1, Math.round(base * mult)); if (T.me) n = Math.min(LUST_PER_TURN_CAP, n); return n;
}
function lustOnto(T, n) { const S = sheet(T); if (T.me) addLust(S, n); else S.lust = clamp(S.lust + n, 0, T.lustMax); }
function exposeHit(T, track, n) { if (T.expose === track && n > 0) { T.expose = null; return Math.round(n * EXPOSE_MULT); } return n; }
// Luck crits: only YOUR damage and lust hits (uniform). Chance from Luck on a log curve (CRIT_* in constants.js); a crit multiplies the hit by CRIT_MULT, rounded.
const critChance = luck => Math.min(CRIT_CAP, CRIT_SCALE * Math.log1p(Math.max(0, luck) / CRIT_DIV));
function critRoll(A, n) { if (!A.me || n <= 0 || rand() >= critChance(statOf(bodyOf(A), "luck"))) return { n, crit: false }; return { n: Math.round(n * CRIT_MULT), crit: true }; }
function applyCard(A, id) {
  const cb = state.combat, T = otherOf(A), card = CARDS[id], mA = getMods(bodyOf(A)), SA = sheet(A), ST = sheet(T), msg = [], extra = [];
  let gained = 0, tfDone = false, mentalHit = false;
  const tags = cardTags(id), bA = bodyOf(A), bT = bodyOf(T);
  // every non-conditional hit gets the stat bonus (uniform per-hit scaling) and tag bonuses (cardBonus_<Tag>, Cow scaling, Potion splash, Hypnosis)
  let tagBonus = tags.reduce((s, t) => s + (mA["cardBonus_" + t] || 0), 0), bonusKind = null;
  if (A.me) (bA.curses || []).forEach(id => { const M = CURSES[id] && CURSES[id].mods; if (M && tags.some(t => M["cardBonus_" + t])) feel(bA, id); });
  tags.forEach(t => { const R = TAGS[t] || {};
    if (R.scaleSp) tagBonus += Math.min(R.cap || 3, Math.floor((derive(bA).species[R.scaleSp] || 0) / (R.per || 1)));
    if (R.plusNoBlock && T.block <= 0) tagBonus += R.plusNoBlock;
    if (R.plusWillBelow && willOf(bT) < R.plusWillBelow[0]) tagBonus += R.plusWillBelow[1]; });
  const bonusFor = (kind, f, n) => { if (!tagBonus || f.if || f.vs) return n; if (!bonusKind) bonusKind = kind; return bonusKind === kind ? n + tagBonus : n; };
  const withStat = (kind, f, n) => { if (f.if || f.vs) return n; const b = statBonus(bA, id, kind); return n + (kind === "mental" ? Math.round(b / 2) : b); };   // Will numbers were halved in v0.29, so their stat bonus is halved too
  // resisted by the target's stat (Hex: Will; Mental: Will and mods.mentalResist), never below 1
  const resist = (kind, n) => { let r = 0; tags.forEach(t => { const R = TAGS[t] || {}; if (R.resist && (R.boosts || []).includes(kind)) r += Math.floor(statOf(bT, R.resist) / STAT_CARD_DIV); });
    if (kind === "mental") { r += getMods(bT).mentalResist || 0; r = Math.round(r / 2); } return r ? Math.max(1, n - r) : n; };
  card.fx.forEach(f => {
    if (f.chance != null && f.k !== "foeLust" && rand() >= f.chance) return;
    if (f.if && !checkCond(f.if, bodyOf(A))) return;
    if (f.vs && !vsOk(f.vs, T)) return;
    const scale = f.scale ? Math.min(SCALE_CAP, f.scale.n * (derive(bodyOf(A)).species[f.scale.sp] || 0)) : 0;
    switch (f.k) {
      case "dmg": {
        let n = resist("dmg", withStat("dmg", f, bonusFor("dmg", f, f.n + (f.if || f.vs ? 0 : (mA.attackBonus || 0)) + scale))); if (A.weak) n = Math.ceil(n / 2);
        n = exposeHit(T, "hp", n); const cr = critRoll(A, n); n = cr.n; const soak = f.pierce ? 0 : Math.min(T.block, n); T.block -= soak; ST.hp -= n - soak;
        msg.push((soak ? `${n - soak} damage (${soak} blocked)` : `${n} damage`) + (cr.crit ? " CRITICAL!" : "")); break; }
      case "block": { const n = withStat("block", f, f.n); A.block += n; msg.push(`${n} block`); break; }
      case "heal": if (A.me) healPlayer(f.n); else A.hp = Math.min(A.maxHp, A.hp + f.n); msg.push(`heal ${f.n}`); break;
      case "selfDmg": {   // n, or pct: a share of max HP (min 1). Never drops you below 1 HP.
        let n = f.pct != null ? Math.max(1, Math.round(maxHpOf(A) * f.pct)) : f.n; if (f.pct != null) n = Math.max(0, Math.min(n, SA.hp - 1));   // a pct cost never drops you below 1 HP; flat selfDmg is unchanged
        SA.hp -= n; msg.push(`lose ${n} HP`); break; }
      case "lust": case "foeLust": {
        if (f.k === "foeLust" && rand() >= f.chance) break;
        let n = exposeHit(T, "lust", lustInto(A, T, resist("lust", withStat("lust", f, bonusFor("lust", f, f.n + scale))), tags));
        const cr = critRoll(A, n); n = cr.n;
        if (n) { lustOnto(T, n); if (T.me) gained += n; msg.push(`${n} lust` + (cr.crit ? " CRITICAL!" : "")); if (f.text) extra.push("*" + f.text + "*"); } else msg.push(`no lust (${T.name} is unmoved)`); break; }
      case "selfLust": { const before = SA.lust; lustOnto(A, f.n); if (A.me) gained += Math.max(0, SA.lust - before); msg.push(`${f.n > 0 ? "+" : ""}${f.n} own lust`); break; }
      case "mental": { const n = erodeAmt(exposeHit(T, "mental", resist("mental", withStat("mental", f, bonusFor("mental", f, f.n + scale))))), got = -applyFightStat(T, "will", -n); mentalHit = true; msg.push(`${T.me ? "your" : T.name + "'s"} Will -${got}`); break; }
      case "selfMental": { const d = erodeAmt(Math.abs(f.n)), cur = (A.fightStats && A.fightStats.will) || 0;   // recovering only gives back what this fight took
        const got = f.n >= 0 ? applyFightStat(A, "will", Math.min(d, Math.max(0, -cur))) : applyFightStat(A, "will", -d); mentalHit = true; msg.push(got >= 0 ? `Will +${got}` : `Will ${got}`); break; }
      case "draw": drawCards(A, f.n); msg.push(`draw ${f.n}`); break;
      case "skip": { const X = f.self ? A : T; X.skip = 1; msg.push(`${X.me ? "you lose" : X.name + " loses"} the next move`); break; }   // { k: "skip", self? }: self = you lose your own next move (Rest)
      case "weaken": T.weak = 1; msg.push(`${T.me ? "your" : T.name + "'s"} next attack is halved`); break;
      case "expose": { const tr = weakTrack(T); T.expose = tr; if (!T.me) cb.enemy.seen = tr; msg.push(`weak spot: ${US.trackName[tr]}`); break; }
      case "pressure": if (A.me) {   // form: a species id, "foe" (what most of the opponent's body is) or "self" (what most of yours is); lustGte / corrGte add `bonus` pressure
        const pl = state.player; let form = f.form, n = f.n || 1;   // form is a species / form id; shapeshifter foe/self pressure comes later
        if (f.lustGte != null && pl.lust >= maxLust(pl) * f.lustGte / 100) n += f.bonus || 1; if (f.corrGte != null && pl.corruption >= f.corrGte) n += f.bonus || 1;
        if (!form || !FORMS[form] || form === "human") { msg.push("nothing to push toward"); break; }
        applyPressure(form, n * ((derive(pl).species[form] || 0) >= ATTUNE_PARTS ? 2 : 1)); msg.push(`${form} pressure`); tfDone = true; } break;
      case "corr": if (A.me) gainCorruption(f.n, "choice:" + id); else cb.body.corruption = clamp((cb.body.corruption || 0) + f.n, 0, 100); msg.push(`+${f.n} Corruption to ${A.me ? "you" : A.name}`); break;
      case "organ": { if (organFx(bodyOf(T), f, !T.me)) { tfDone = true; msg.push(`${T.me ? "your" : T.name + "'s"} body shifts`); } break; }
      case "tf": { const ch = f.goal ? runGoal(bodyOf(T), f.goal, { bonus: f.n || 0, quiet: !T.me }) : f.form === "random" ? randomForm(bodyOf(T), f.n, !T.me) : transformToward(bodyOf(T), f.form, f.n || 1); if (ch.length) { tfDone = true; msg.push(`${T.me ? "your" : T.name + "'s"} body shifts`); } break; }
      case "tfPart": { const b = bodyOf(T); if (b.parts[f.slot] !== f.id && !slotLocked(b, f.slot)) { transformPart(b, f.slot, f.id, T.me); tfDone = true; msg.push(`${T.me ? "your" : T.name + "'s"} ${f.slot} change`); } break; }
      case "cowgirl": { const b = bodyOf(T); cowgirlTf(b, f.n || 1, !T.me); tfDone = true; msg.push(`${T.me ? "you" : T.name} fill out, more cow`); break; }
      case "selfStat": if (A.me) { const p = state.player; p.bodyStats = p.bodyStats || {}; p.bodyStats[f.s] = (p.bodyStats[f.s] || 0) + f.n; msg.push(`${STAT_NAMES[f.s]} ${f.n > 0 ? "+" : ""}${f.n} for good`); } break;   // the body's own stats (bodyStats): permanent
      case "drain": {
        const applied = applyFightStat(T, f.s, -Math.abs(f.n));
        if (applied) {
          msg.push(`${applied} ${STAT_NAMES[f.s]}`);
          if (T.me) { cb.drains = cb.drains || []; cb.drains.push({ s: f.s, n: -applied, lasting: f.lasting || (ENEMIES[cb.enemyId] && ENEMIES[cb.enemyId].lasting) || null }); }
        } else msg.push(`${STAT_NAMES[f.s]} unchanged`);
        break; }
      case "buff": {
        const applied = applyFightStat(A, f.s, f.n);
        msg.push(applied ? `${applied > 0 ? "+" : ""}${applied} ${STAT_NAMES[f.s]}` : `${STAT_NAMES[f.s]} unchanged`);
        break; }
      case "randomTf": if (randomTf(bodyOf(T), f, !T.me)) { tfDone = true; msg.push(`${T.me ? "your" : T.name + "'s"} body shifts`); } break;
      case "stuck": { const F = f.self ? A : T, n = addStuck(F, f.card, f.n || 1); msg.push(n ? `${n} ${f.card} stuck in ${F.me ? "your" : F.name + "'s"} hand` : "nothing sticks"); break; }   // { k: "stuck", card, n, self? }
      case "unstick": { const n = unstick(f.self === false ? T : A, f.card, f.n); msg.push(n ? `${n} stuck card${n > 1 ? "s" : ""} shaken off` : "nothing to shake off"); break; }   // { k: "unstick", card?, n? } (all by default)
      case "grow": { const b = bodyOf(T), what = f.what === "auto" ? (derive(b).tags.has("cock") ? "cock" : "bust") : f.what; growBody(b, what, f.n, !T.me, f.which); tfDone = true; break; }
    }
  });
  if (A.weak && card.fx.some(f => f.k === "dmg")) A.weak = 0;
  if (card.clear && A.me) { cb.clearHead = true; msg.push("clear head"); }
  if (card.cd) A.cd[id] = card.cd + 1;
  if (card.next) A.next = card.next;   // next-hand overwrite (drawRound)
  log(`${A.me ? "You play" : A.name + " uses"} ${id}: ${msg.join(", ") || "nothing happens"}.`); extra.forEach(log);
  if (A.me && card.clear) revertTakeover(2);
  syncDeck(cb.me); syncDeck(cb.enemy);   // TF mutations and the Mental flips (Cold Logic, Intrusive Thought) show at once
  if (gained) lustGainHook(gained);
  updateTakeover(); flushTakeoverLog();
}
function compelledIn(F) { const cb = state.combat; if (cb.clearHead) return null; return F.hand.find(id => isCompelled(id) && playable(F, id)) || null; }
function playCard(index) {
  const cb = state.combat; if (state.mode !== "combat" || !cb) return false;
  const me = cb.me, id = me.hand[index], card = CARDS[id];
  if (!card) return false;
  if (card.unplayable) { log(`*${id} can't be played.*`); return false; }
  if (cdLeft(me, id)) { log(`*${id} is not ready yet (${cdLeft(me, id)} more turn${cdLeft(me, id) > 1 ? "s" : ""}).*`); return false; }
  const comp = compelledIn(me); if (comp && !isCompelled(id) && !card.clear) { log(`*You can't think past it. Play ${comp} (or clear your head with Focus).*`); return false; }
  me.hand.splice(index, 1); spendCard(me, id, card.exhaust);
  applyCard(me, id); leanTick(id);
  if (card.item && state.player.items[card.item] > 0) { state.player.items[card.item]--; log(`*${ITEMS[card.item].name} used up.*`); }
  checkCombatEnd(); if (!state.combat) return true;
  finishMyTurn(); return true;
}
function endTurn() {   // pass: no card, brace for a little block
  const cb = state.combat; if (state.mode !== "combat" || !cb) return false;
  const comp = compelledIn(cb.me); if (comp) { log(`*You can't think past it. Play ${comp} first (or clear your head with Focus).*`); return false; }
  cb.me.block += PASS_BLOCK; log(`*You hold back and brace (${PASS_BLOCK} block).*`);
  finishMyTurn(); return true;
}
function finishMyTurn() {
  const cb = state.combat, me = cb.me;
  me.hand.forEach(id => runTrig(id, "handEnd"));
  endHand(me);   // a fresh hand every turn (stuck cards stay; next-hand cards vanish) (the flood's dead cards go too, after their end-of-turn effect)
  checkCombatEnd(); if (!state.combat) return;
  enemyAct(); if (!state.combat) return;
  roundStart(false);
}
function enemyAct() {
  const cb = state.combat, F = cb.enemy; turnTick(F, false);
  const pl = F.plan || aiPlan(F); F.plan = null;
  if (F.skip) { F.skip = 0; log(`${F.name} is dazed and loses the move.`); }
  else if (pl.pass) log(`${F.name} hesitates.`);
  else if (pl.windup) { F.charge = pl.id; log(`*${F.name} winds up ${pl.id}. It lands next turn.*`); }
  else {
    if (pl.fire) F.charge = null; else { const i = F.hand.indexOf(pl.id); if (i >= 0) F.hand.splice(i, 1); spendCard(F, pl.id, CARDS[pl.id].exhaust); }   // a charged move already left the hand when it was wound up
    applyCard(F, pl.id);
  }
  endHand(F); drawRound(F, handSize(cb.body));   // the foe redraws too (its stuck cards stay)
  updateTakeover(); checkCombatEnd(); flushTakeoverLog();
}
function checkCombatEnd() {
  const cb = state.combat; if (!cb || state.mode === "end") return;
  const e = cb.enemy, me = cb.me, p = state.player;
  if (e.hp <= 0) return endCombat("win", "hp");
  if (e.lustMax > 0 && e.lust >= e.lustMax) return endCombat("win", "lust");
  if (willBroken(e)) return endCombat("win", "mental");
  if (p.hp <= 0) return endCombat("lose", "hp");
  if (p.lust >= maxLust(p)) return endCombat("lose", "lust");
  if (willBroken(me)) return endCombat("lose", "mental");
}
// Defeat and bad-end hooks: the loss scene is the same for every cause (state.lastEnd says which: "hp", "lust", "mental", "submit"; tags byHp / byLust / byMental / bySubmit).
// Hunting a stocks convict (a thief with an npc, e.g. Mudge): use their foe's own win_ / lose_ scene when it exists and has no choices of its own
// (so the swap-back offer can follow); otherwise the generic win_hunt / lose_hunt.
function huntScene(kind, id) { const th = state.thieves && state.thieves[state.thiefKey]; if (!th || !th.npc) return null;
  const sid = [kind + "_" + th.scenario, kind + "_" + id].find(x => { const S = SCENES[x]; return S && !(S.choices || []).length && !S.variants; });   // win_hunt_<scenario> (an NPC swap's own scene), else <kind>_<enemy id>
  return sid || null; }
// forceWin { foeSex, foeLustGte, cond, scene }: the worn body takes the choice away after a win (Trixie uses beaten men; Alyssa's paw urge)
function forcedWin(foeSex, foeLust) {
  const R = traitRule(state.player, "forceWin"); if (!R || !SCENES[R.scene]) return null;
  if (R.foeSex && foeSex !== R.foeSex) return null; if (R.foeLustGte != null && foeLust < R.foeLustGte) return null;
  return checkCond(R.cond) ? R.scene : null;
}
function carryFightDrain() {   // on a loss, some of the fight drain may stick: a few base points and/or a temporary cap cut (status)
  const cb = state.combat, me = cb && cb.me, p = state.player; if (!me) return;
  const foeRule = (ENEMIES[cb.enemyId] || {}).lasting, byStat = {};
  (cb.drains || []).forEach(d => {
    const rule = d.lasting || foeRule; if (!rule) return;
    byStat[d.s] = byStat[d.s] || { drained: 0, rule: foeRule };
    byStat[d.s].drained += Math.abs(d.n);
    if (d.lasting) byStat[d.s].rule = d.lasting;
  });
  Object.keys(me.fightStats || {}).forEach(s => {
    if ((me.fightStats[s] || 0) >= 0 || byStat[s] || !foeRule) return;
    byStat[s] = { drained: -me.fightStats[s], rule: foeRule };
  });
  Object.keys(byStat).forEach(s => {
    const { drained, rule } = byStat[s]; if (!rule || rand() >= (rule.chance == null ? 1 : rule.chance)) return;
    let base = rule.base; if (Array.isArray(base)) base = base[0] + randInt(base[1] - base[0] + 1);
    if (base > 0) {
      const n = addStat(s, -Math.min(base, drained, p.stats[s] || 0), true);
      if (n) log("*" + US.drainLingers(-n, STAT_NAMES[s]) + "*");
    }
    if (rule.capTemp) {
      const ct = typeof rule.capTemp === "number" ? { n: rule.capTemp, hours: DRAIN_STATUS_HOURS } : rule.capTemp;
      const id = "drain_" + s, hours = ct.hours || DRAIN_STATUS_HOURS, capN = ct.n;
      addStatus(id, { drain: true, hours, capMods: { [s]: capN }, name: (US.drainStatus && US.drainStatus[s]) || (STATUSES[id] && STATUSES[id].name) || "Drained",
        text: US.drainStatusText(STAT_NAMES[s], capN) });
    }
  });
}
function endCombat(result, cause) {
  flushTakeoverLog();
  const cb = state.combat, id = cb.enemyId, def = ENEMIES[id], hunt = cb.hunt, body = cb.body, foeLust = cb.enemy ? cb.enemy.lust || 0 : 0, foeSex = sexOf(body);
  if (result !== "win") carryFightDrain();
  leanAfterFight(cb);   // at most one lean mutation a fight (src/deck.js)
  body.hp = derive(body).maxHp; body.lust = 0;   // the foe's body is kept tidy (Look, swaps)
  state.lastEnd = cause; state.foe = { id, body }; state.combat = null; state.mode = "explore"; state.hand = null;
  state.banner = { win: result === "win", cause };
  if (result === "win") {
    gainXp(state.player, XP_WIN + XP_PER_FOE_LEVEL * (body.level || def.level || 1), "win:" + id);   // beating, overcoming or breaking a foe all count
    log(cause === "lust" ? `*${def.name} is overcome and can't go on: a lust victory.*` : cause === "mental" ? `*${def.name}'s mind gives out: a victory of will.*` : `*${def.name} is beaten.*`);
    if (!hunt && def.drops !== false) {
      const list = def.drops ? [].concat(def.drops) : (ITEMS["vial_" + def.species] ? [{ id: "vial_" + def.species, chance: FOE_DROP_CHANCE }] : []);
      list.forEach(d => { if (d && ITEMS[d.id] && rand() < (d.chance == null ? FOE_DROP_CHANCE : d.chance)) {
        state.player.items[d.id] = (state.player.items[d.id] || 0) + (d.n || 1);
        const isTrophy = d.id.startsWith("trophy_") || !!ITEMS[d.id].trophy;
        const knowsMaren = !!(state.flags.maren_met || (typeof knowsName === "function" && knowsName("centauress_hunter")));
        log("*" + (isTrophy ? US.trophyDrop(def.name, ITEMS[d.id].name, knowsMaren) : US.foeDrop(def.name, ITEMS[d.id].name)) + "*");
      } });
    }
    if (hunt && cb.thiefKey && state.thieves[cb.thiefKey] && state.thieves[cb.thiefKey].withShip) recoverShip("hunt");
    const fw = forcedWin(foeSex, foeLust), own = !fw && hunt && huntScene("win", id); runScene(fw || own || (cb.bounty ? bountyWinScene(cb.bounty) : hunt ? "win_hunt" : "win_" + id));
    if ((own || (fw && hunt)) && state.mode === "explore") runScene("hunt_offer", null, true);   // a convict's own win scene, then the usual take-your-body-back choice      // victories NEVER grant corruption; only a player's choice inside can
  } else {
    state.losses[id] = (state.losses[id] || 0) + 1; if (cb.bounty && bountyRec(cb.bounty)) bountyRec(cb.bounty).losses = (bountyRec(cb.bounty).losses || 0) + 1;   // a lost bounty fight takes the normal loss path; the contract stays active
    const p = state.player;
    p.hp = Math.max(1, Math.round(derive(p).maxHp * 0.5)); p.lust = Math.min(p.lust, 30);
    log(`*You lose to ${def.name}${cause === "lust" ? " (overwhelmed by lust)" : cause === "mental" ? " (your mind gives out)" : cause === "submit" ? " (you submit)" : ""}.*`);
    if (cause === "lust" && cb.takeLevel >= TAKEOVER_MAX - 1) log(prose(TAKEOVER_LOSS[randInt(TAKEOVER_LOSS.length)]));
    if (cause === "lust" || cause === "mental") deckBreak(p, cause);
    if (cause === "lust") onClimax(p, "loss");   // the threshold roll: every mutable card rolls MUT_BREAK
    if (cause === "mental") addStrain(WILL_LOSS_STRAIN, true);   // a broken will costs a little Will for real, never below WILL_BREAK
    runScene((hunt && huntScene("lose", id)) || (hunt ? "lose_hunt" : "lose_" + id), "loss");
    if (cause === "lust" && foeSex === "m") bodyBred(p);   // a breeder body (Trixie) taken by a male foe
    if (!hunt && def.corruptionOnLoss) gainCorruption(def.corruptionOnLoss, "loss:" + id);
    if (!hunt && def.lossTf && state.mode !== "end") transformToward(state.player, def.lossTf.goal || def.lossTf.form, def.lossTf.n);   // only clearly thematic losses transform you (see docs/COMBAT_AUDIT.md)
    if (!hunt && def.lossCurse && state.mode !== "end" && rand() < (def.lossCurseChance == null ? 1 : def.lossCurseChance)) addCurse(def.lossCurse);
    state.player.hp = Math.max(state.player.hp, Math.round(derive(state.player).maxHp * 0.5));
    checkEnds();
  }
}
// Flee: a contested roll, your Grace + Luck + d100 against the foe's. Success leaves the fight with no loss; failure loses the turn. Placeholder log lines.
const canFlee = () => state.mode === "combat" && !!state.combat && !ENEMIES[state.combat.enemyId].unfleeable && !state.combat.noFlee;
function flee() {
  if (!canFlee()) return false;
  const cb = state.combat, e = ENEMIES[cb.enemyId], p = state.player, fs = k => (e[k] == null ? FLEE_FOE_STAT : e[k]);
  const mine = randInt(CHECK_DIE) + 1 + statOf(p, "grace") + statOf(p, "luck"), theirs = randInt(CHECK_DIE) + 1 + fs("grace") + fs("luck");
  log(`*(placeholder: you try to get away. You ${mine}, ${e.name} ${theirs}.)*`);
  if (mine > theirs) { log("*(placeholder: you get clear of the fight)*"); cb.body.hp = derive(cb.body).maxHp; state.lastEnd = "flee"; state.combat = null; state.mode = "explore"; state.hand = null; state.noAmbush = true; advance(1); return true; }
  log("*(placeholder: they cut you off, and you lose the turn)*"); finishMyTurn(); return false;
}
function surrender() { if (state.mode === "combat") endCombat("lose", "hp"); }
// ---- status icons (UI): what is acting on a fighter right now. { g: glyph, t: short label, tip }
function statusIcons(F) {
  const cb = state.combat, out = [], p = state.player;
  if (F.charge) out.push({ g: "\u26A0", t: US.stCharge(F.charge), tip: CARDS[F.charge].text, cls: "warn" });
  if (F.skip) out.push({ g: "\u263E", t: US.stDazed, tip: US.stDazedTip });
  if (F.weak) out.push({ g: "\u2736", t: US.stWeak, tip: US.stWeakTip });
  if (F.expose) out.push({ g: "\u25CE", t: US.stExposed(US.trackName[F.expose]), tip: US.stExposedTip });
  if (!F.me && F.seen) out.push({ g: "\u2316", t: US.stWeakSpot(US.trackName[F.seen]), tip: US.stWeakSpotTip });
  Object.keys(F.fightStats || {}).forEach(s => { const n = F.fightStats[s]; if (!n) return;
    out.push({ g: n > 0 ? "+" : "\u2212", t: US.stFightStat(n, STAT_NAMES[s]), tip: n > 0 ? US.stFightBuffTip : US.stFightDrainTip, cls: n > 0 ? "" : "warn" }); });
  if (F.me) {
    (p.curses || []).forEach(id => { const C = CURSES[id]; if (!C || !(felt(p, id) || dbgView())) return; let t = C.brief || id;
      if (C.onLustGain && dbgView()) { const on = C.onLustGain.needs !== "attracted" || attractedTo(p, cb ? cb.body : null) === true; t = US.stOdds(Math.round((on ? C.onLustGain.chance : 0) * 100)); }
      if (C.compelLust != null) t += p.lust >= C.compelLust ? " (" + US.stOn + ")" : "";
      out.push({ g: C.icon || "\u2620", t: id + ": " + t, tip: dbgView() ? C.text : C.brief || id, curse: id, cls: "curse" }); });
    if (cb) kinksVs(p, cb.enemyId, cb.body).filter(k => !KINKS[k].orient).forEach(k => out.push({ g: "\u2665", t: KINKS[k].name, tip: dbgView() ? KINKS[k].text : kinkBrief(k), cls: "kink" }));
  }
  return out;
}
