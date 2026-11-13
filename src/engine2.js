
// ---------------------------------------------------------------- new game / save / migration
function newGame(opts) {
  opts = opts || {};
  const seed = (opts.seed != null ? opts.seed : (Date.now() ^ (Math.random() * 4294967296))) >>> 0;
  const sex = opts.sex || "m";
  state = { tfPressure: {}, saveVersion: SAVE_VERSION, gameVersion: GAME_VERSION, rng: seed, seed, player: null, loc: "ward", mode: "explore",
    combat: null, scene: null, flags: {}, losses: {}, thief: null, swapCount: 0, log: [], corrLog: [], lastEnd: null, endId: null, turnCount: 0 };
  state.player = makeCreature({ form: "human", sex, hpFrac: 1, mental: 70, scrip: 20 });
  log(`*Formshift v${GAME_VERSION}.* You step out of the foundry gate into the Foundry Ward, a good, ordinary citizen of a good, ordinary city, with a good, ordinary body that you have, lately, been noticing a little *more* than is strictly respectable. You have 20 scrip, a Ward permit, and a nagging, tingly feeling that the Seam, past the gate, knows something about you that the Ward doesn't, and would very much like to demonstrate.`);
  log(prose(LOCATIONS.ward.desc));
  return state;
}
const MIGRATIONS = {
  // v1 -> v2 example hook: add fields introduced in v2 (kept so future bumps follow the same shape)
  4: s => { [s.player].concat(s.thief ? [s.thief.rec] : []).forEach(c => { c.curses = (c.curses || []).map(id => (id === "Heat" ? "Needy" : id)); });
    return MIGRATIONS["4b"](s); },
  "4b": s => { [s.player].concat(s.thief ? [s.thief.rec] : []).forEach(c => { if (c.body) { delete c.body.cockGirth; delete c.body.ball; } }); return s; },
  3: s => { [s.player].concat(s.thief ? [s.thief.rec] : []).forEach(c => { if (!c.body) { const sp = PARTS.genitals[c.parts.genitals] ? PARTS.genitals[c.parts.genitals].species : "human", B = ENDOW_BASE[sp];
      c.body = { cockLen: B.cockLen, vagDepth: B.vagDepth, vagLoose: B.vagLoose, breasts: { flat: 0, modest: 3, full: 7 }[c.parts.chest] || 0, ass: c.parts.genitals.endsWith("_f") ? 5 : 3 }; } }); return s; },
  2: s => { s.tfPressure = s.tfPressure || {}; s.player.curses = s.player.curses || []; if (s.thief) s.thief.rec.curses = s.thief.rec.curses || []; return s; },
  1: s => { s.corrLog = s.corrLog || []; s.losses = s.losses || {}; s.swapCount = s.swapCount || 0; s.turnCount = s.turnCount || 0; return s; }
};
function migrate(s) {
  if (!s || typeof s !== "object") throw new Error("bad save");
  let v = s.saveVersion || 1;
  if (v > SAVE_VERSION) throw new Error("save is from a newer version");
  while (v < SAVE_VERSION) { const f = MIGRATIONS[v]; if (!f) throw new Error("no migration from v" + v); s = f(s); v++; s.saveVersion = v; }
  return validate(s);
}
function validate(s) {   // defaulting loader: repair unknown part ids / missing fields rather than crash
  const fixBody = c => { Object.keys(PARTS).forEach(slot => { if (slot !== "genitals" || true) { if (!PARTS[slot][c.parts[slot]]) c.parts[slot] = Object.keys(PARTS[slot])[0]; } }); c.items = c.items || {}; c.curses = (c.curses || []).filter(id => CARDS[id] && CARDS[id].curse);
    const B = ENDOW_BASE[(PARTS.genitals[c.parts.genitals] || { species: "human" }).species]; c.body = Object.assign({ cockLen: B.cockLen, vagDepth: B.vagDepth, vagLoose: B.vagLoose, breasts: 0, ass: 3 }, c.body || {}); delete c.body.cockGirth; delete c.body.ball; syncChest(c); };
  fixBody(s.player); if (s.thief) fixBody(s.thief.rec);
  s.tfPressure = s.tfPressure || {}; s.flags = s.flags || {}; s.losses = s.losses || {}; s.corrLog = s.corrLog || []; s.log = s.log || []; s.rng = s.rng >>> 0;
  s.player.corruption = clamp(s.player.corruption, 0, 100); s.player.mental = clamp(s.player.mental, 0, 100); s.player.lust = clamp(s.player.lust, 0, 100);
  return s;
}
function saveGame() {
  if (state.mode === "end") { log("*You can't save a finished run.*"); return false; }
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); log("*Game saved.*"); return true; } catch (e) { log("*Save failed: " + e.message + "*"); return false; }
}
function loadGame() {
  let raw; try { raw = localStorage.getItem(SAVE_KEY); } catch (e) {}
  if (!raw) { log("*No save found.*"); return false; }
  try { state = migrate(JSON.parse(raw)); log("*Game loaded.*"); return true; } catch (e) { log("*Could not load save: " + e.message + "*"); return false; }
}

// ---------------------------------------------------------------- deck
const isSexual = id => CARDS[id].fx.some(f => f.k === "lust");
// ---- card presentation data (UI reads these; tests cover them)
function cardType(id) { const c = CARDS[id]; return c.takeover ? "takeover" : c.curse ? "curse" : c.junk ? "junk" : c.tf ? "tf" : isSexual(id) ? "lust" : c.fx.some(f => f.k === "dmg") ? "attack" : "skill"; }
const TYPE_LABEL = { takeover: "Lust takeover", curse: "Curse", junk: "Junk", tf: "Transformation", lust: "Lust", attack: "Attack", skill: "Skill" };
const TYPE_GLYPH = { takeover: "\u2764", curse: "\u2620", junk: "\u2716", tf: "\u2742", lust: "\u2665", attack: "\u2694", skill: "\u25C8" };
function condLabel(k) {
  if (k.anyOf) return k.anyOf.map(condLabel).join(" or ");
  if (k.lustGte != null) return "Lust " + k.lustGte + "+"; if (k.corrGte != null) return "Corruption " + k.corrGte + "+";
  if (k.mentalGte != null) return "Mental " + k.mentalGte + "+"; if (k.mentalLt != null) return "Mental under " + k.mentalLt;
  if (k.spGte) return k.spGte[0] + " parts " + k.spGte[1] + "+"; if (k.hasCurse) return "carrying a curse"; return "body";
}
function cardSource(id, c) {
  c = c || (state && state.player); const card = CARDS[id];
  if (card.curse) return "Curse";
  if (card.takeover) return "Lust takeover";
  if (BASE_DECK.indexOf(id) >= 0) return "Base deck";
  const hit = [];
  if (c) Object.keys(c.parts).forEach(sl => { const pt = PARTS[sl] && PARTS[sl][c.parts[sl]]; if (pt && (pt.cards || []).indexOf(id) >= 0) hit.push(pt.name); });
  if (hit.length) return hit[0];
  const st = STAT_CARDS.find(s => s.card === id); if (st) return condLabel(st.cond);
  return "Special";
}
function buildDeck(c) {
  const list = BASE_DECK.slice();
  derive(c).cards.forEach(id => { if (list.indexOf(id) < 0) list.push(id); });
  STAT_CARDS.forEach(s => { if (checkCond(s.cond, c)) list.push(s.card); });
  // guard against lust-lock / all-sexual decks: sexual cards capped at SEX_CARD_CAP of the deck (latest-added dropped first)
  const sexCount = () => list.filter(isSexual).length;
  while (sexCount() / list.length > SEX_CARD_CAP) {
    let k = -1; for (let i = list.length - 1; i >= 0; i--) if (isSexual(list[i])) { k = i; break; }
    list.splice(k, 1);
  }
  (c.curses || []).forEach(id => list.push(id));   // permanent curses ride in the deck (outside the sexual cap)
  return list;
}
function handSize(c) {
  const m = getMods(c); let n = 6 + (m.handSize || 0);
  if (c.mental < 15) n -= 2; else if (c.mental < 30) n -= 1;
  return Math.max(2, n);
}
function drawCards(n) {
  const cb = state.combat;
  while (n-- > 0) {
    if (!cb.draw.length) { if (!cb.discard.length) return; cb.draw = shuffle(cb.discard); cb.discard = []; updateTakeover(); }
    const id = cb.draw.pop(); cb.hand.push(id); runTrig(id, "onDraw");
  }
}
function runTrig(id, when) {
  const cb = state.combat, p = state.player;
  (CARDS[id].trig || []).forEach(t => {
    if (t.when !== when) return;
    if (t.k === "selfLust") { addLust(p, t.n); log(`*${id}: +${t.n} lust.*`); }
    else if (t.k === "energy") { cb.energy = Math.max(0, cb.energy + t.n); log(`*${id}: ${t.n} energy.*`); }
    else if (t.k === "handMinus") { cb.handPenalty += t.n; log(`*${id}: next turn's hand is ${t.n} card smaller.*`); }
  });
}
// ---------------------------------------------------------------- LUST TAKEOVER (the deck reflects your state)
// Level = floor(Lust / TAKEOVER_STEP), 0..6. During a fight, level/6 of the ordinary cards in hand + draw pile are swapped
// for takeover cards (body-aware, mostly harmful or dead). Swaps are recorded so Focus-style "clear your head" can undo some;
// all of it lives in combat piles only, so it ends with the fight. At level 6 everything you draw is a takeover card.
function takeoverLevel(c) { return Math.min(TAKEOVER_MAX, Math.floor(c.lust / TAKEOVER_STEP)); }
function takeoverOk(id, c) { const k = CARDS[id]; return !!k.takeover && (!k.needTag || hasTag(c, k.needTag)) && (!k.notTag || !hasTag(c, k.notTag)); }
function takeoverPick(level, c) {
  const pool = Object.keys(CARDS).filter(id => takeoverOk(id, c) && CARDS[id].level <= level), w = id => CARDS[id].level * CARDS[id].level;
  let r = rand() * pool.reduce((s, id) => s + w(id), 0);
  for (const id of pool) { r -= w(id); if (r <= 0) return id; }
  return pool[pool.length - 1];
}
function takeoverStats(cb) {
  const ids = cb.hand.concat(cb.draw).filter(id => !CARDS[id].curse && !CARDS[id].junk);
  return { total: ids.length, swapped: ids.filter(id => CARDS[id].takeover).length, hand: cb.hand.filter(id => CARDS[id].takeover).length };
}
function updateTakeover() {
  const cb = state.combat; if (!cb) return; const p = state.player, level = takeoverLevel(p); cb.takeLevel = level; cb.swaps = cb.swaps || []; cb.flash = cb.flash || [];
  if (!level) return;
  const slots = []; cb.hand.forEach((id, i) => slots.push({ a: cb.hand, i, hand: true })); cb.draw.forEach((id, i) => slots.push({ a: cb.draw, i }));
  const counted = slots.filter(s => { const k = CARDS[s.a[s.i]]; return !k.curse && !k.junk; });
  const have = counted.filter(s => CARDS[s.a[s.i]].takeover).length;
  const want = level >= TAKEOVER_MAX ? counted.length : Math.ceil(counted.length * level / TAKEOVER_MAX);
  const elig = shuffle(counted.filter(s => !CARDS[s.a[s.i]].takeover));
  let n = 0;
  for (let k = 0; k < Math.max(0, want - have) && k < elig.length; k++) {
    const s = elig[k], repl = takeoverPick(level, p);
    cb.swaps.push({ repl, orig: s.a[s.i] }); s.a[s.i] = repl; n++; if (s.hand) cb.flash.push(s.i);
  }
  if (n) log(`*Lust ${Math.round(p.lust)}: takeover level ${level}. ${n} card${n > 1 ? "s" : ""} in your head turn into something else.*`);
}
function revertTakeover(n) {
  const cb = state.combat; let done = 0; cb.swaps = cb.swaps || []; cb.flash = cb.flash || [];
  for (let k = cb.swaps.length - 1; k >= 0 && done < n; k--) {
    const sw = cb.swaps[k]; let pile = null, at = -1;
    for (const a of [cb.hand, cb.draw, cb.discard]) { const i = a.indexOf(sw.repl); if (i >= 0) { pile = a; at = i; break; } }
    if (!pile) continue;
    pile[at] = sw.orig; cb.swaps.splice(k, 1); done++; if (pile === cb.hand) cb.flash.push(at);
  }
  if (done) log(`*Your head clears a little: ${done} card${done > 1 ? "s" : ""} turn back into what they were.*`);
  return done;
}
const isCompelled = id => state.player.mental < 15 && isSexual(id);

// ---------------------------------------------------------------- combat
function intentOf(cb) { const e = ENEMIES[cb.enemyId]; return e.pattern[cb.enemy.idx % e.pattern.length]; }
function intentText(it) {
  const t = [];
  if (it.dmg) t.push("Attack " + it.dmg); if (it.block) t.push("Guard " + it.block);
  if (it.lust) t.push("Lust " + it.lust); if (it.mental) t.push("Mental -" + it.mental);
  if (it.curse) t.push("Curse: " + it.curse.join("/"));
  return it.name + ": " + t.join(", ");
}
function enemyLustMult(e, c) {
  const L = e.lust; if (L.max <= 0) return 0;
  let m = 1 - L.resist;
  if (L.likes.some(t => hasTag(c, t))) m *= 1.25;
  if (L.dislikes.some(t => hasTag(c, t))) m *= 0.75;
  return m;
}
function startCombat(enemyId, opts) {
  opts = opts || {}; const e = ENEMIES[enemyId], p = state.player;
  state.combat = { enemyId, hunt: !!opts.hunt,
    enemy: { name: opts.hunt ? "Skin-thief (in your old body)" : e.name, hp: e.hp, maxHp: e.hp, block: 0, lust: 0, lustMax: e.lust.max, idx: 0 },
    draw: shuffle(buildDeck(p)), hand: [], discard: [], exhaust: [], block: 0, energy: 0, turn: 0, sexThisTurn: 0, clearHead: false, handPenalty: 0, takeLevel: 0, swaps: [], flash: [], log: [] };
  state.mode = "combat"; state.scene = null;
  log(prose(e.desc) + (e.lust.max <= 0 ? "\n*(Lust-immune.)*" : ""));
  updateTakeover();
  playerTurnStart(true);
}
function playerTurnStart(first) {
  const cb = state.combat, p = state.player, m = getMods(p);
  cb.turn++; cb.block = Math.max(0, (first ? (m.openBlock || 0) : 0) + (m.startBlock || 0));
  cb.energy = 3 + (m.energy || 0); cb.sexThisTurn = 0; cb.clearHead = false;
  if (m.hpRegen && p.hp > 0) healPlayer(m.hpRegen);
  const n = Math.max(first ? 1 : 0, handSize(p) - cb.handPenalty - cb.hand.length); cb.handPenalty = 0;
  updateTakeover();
  drawCards(n);
  if (p.mental < 15) log("*Your thoughts keep snagging on one thing. Sexual cards in your hand are compelled.*");
}
function applyCardFx(card, id) {
  const cb = state.combat, e = cb.enemy, p = state.player, m = getMods(p), def = ENEMIES[cb.enemyId];
  const sexual = isSexual(id); let sexMult = 1;
  if (sexual) { cb.sexThisTurn++; sexMult = Math.max(0.25, 1 - LUST_DIMINISH * (cb.sexThisTurn - 1)); }
  const msg = [];
  card.fx.forEach(f => {
    if (f.if && !checkCond(f.if, p)) return;
    switch (f.k) {
      case "selfDmg": p.hp -= f.n; msg.push(`lose ${f.n} HP`); break;
      case "dmg": {
        const n = f.n + (f.if ? 0 : (m.attackBonus || 0)) + (f.scale ? f.scale.n * (derive(p).species[f.scale.sp] || 0) : 0);
        const soak = Math.min(e.block, n); e.block -= soak; e.hp -= n - soak; msg.push(`${n} damage`); break; }
      case "block": cb.block += f.n; msg.push(`${f.n} block`); break;
      case "heal": healPlayer(f.n); msg.push(`heal ${f.n}`); break;
      case "pressure": applyPressure(f.form, f.n * ((derive(p).species[f.form] || 0) >= ATTUNE_PARTS ? 2 : 1)); msg.push(`${f.form} pressure`); break;
      case "exorcise": { const k = cb.hand.findIndex(h => CARDS[h].curse); if (k >= 0) { const gone = cb.hand.splice(k, 1)[0]; cb.exhaust.push(gone); msg.push(`exhaust ${gone}`); } else msg.push("no curse in hand"); break; }
      case "draw": drawCards(f.n); msg.push(`draw ${f.n}`); break;
      case "selfLust": addLust(p, f.n); msg.push(`${f.n > 0 ? "+" : ""}${f.n} own lust`); break;
      case "lust": {
        const mult = enemyLustMult(def, p) * sexMult * (1 + (m.lustDealtPct || 0) / 100);
        const base = f.n + (f.scale ? f.scale.n * (derive(p).species[f.scale.sp] || 0) : 0);
        const n = mult > 0 ? Math.max(1, Math.round(base * mult)) : 0;
        if (e.lustMax > 0) e.lust = Math.min(e.lustMax, e.lust + n);
        msg.push(n ? `${n} lust${sexMult < 1 ? " (diminished)" : ""}` : `no lust (${e.name} is unmoved)`); break; }
    }
  });
  if (card.clear) { cb.clearHead = true; msg.push("clear head"); }
  log(`You play ${id}: ${msg.join(", ")}.`);
  if (card.clear) revertTakeover(2);
  updateTakeover();
}
function playCard(index) {
  const cb = state.combat; if (state.mode !== "combat" || !cb) return false;
  const id = cb.hand[index], card = CARDS[id];
  if (!card) return false;
  if (card.unplayable) { log(`*${id} can't be played. It has to be removed outside combat.*`); return false; }
  if (cb.energy < card.cost) { log("*Not enough energy.*"); return false; }
  cb.energy -= card.cost; cb.hand.splice(index, 1);
  (card.exhaust ? cb.exhaust : cb.discard).push(id);
  applyCardFx(card, id);
  checkCombatEnd();
  return true;
}
function compelledBlocking() {
  const cb = state.combat; if (cb.clearHead) return null;
  return cb.hand.find(id => isCompelled(id) && CARDS[id].cost <= cb.energy) || null;
}
function endTurn() {
  const cb = state.combat; if (state.mode !== "combat" || !cb) return false;
  const blocker = compelledBlocking();
  if (blocker) { log(`*You can't think past it. Play ${blocker} first (or clear your head with Focus).*`); return false; }
  cb.hand.forEach(id => runTrig(id, "handEnd"));
  const keep = cb.hand.filter(id => CARDS[id].retain); cb.discard.push(...cb.hand.filter(id => !CARDS[id].retain)); cb.hand = keep;
  checkCombatEnd(); if (!state.combat) return true;
  enemyAct(); if (!state.combat) return true;
  playerTurnStart(false); return true;
}
function enemyAct() {
  const cb = state.combat, e = cb.enemy, p = state.player, m = getMods(p), it = intentOf(cb);
  e.block = 0; const msg = [];
  if (it.block) { e.block += it.block; msg.push(`guards (${it.block})`); }
  if (it.dmg) { const soak = Math.min(cb.block, it.dmg); cb.block -= soak; p.hp -= it.dmg - soak; msg.push(`${it.dmg} damage (${soak} blocked)`); }
  if (it.lust) {
    let n = Math.min(LUST_PER_TURN_CAP, it.lust) * (1 + (m.lustTakenPct || 0) / 100) * (p.lust >= 70 ? 0.75 : 1);
    n = Math.max(1, Math.round(n)); addLust(p, n); msg.push(`${n} lust`);
  }
  if (it.mental) { const lost = Math.min(it.mental, Math.max(0, p.mental - COMBAT_MENTAL_FLOOR)); addMental(-lost); msg.push(lost < it.mental ? `Mental -${lost} (you hold on)` : `Mental -${lost}`); }
  if (it.curse) { const ok = it.curse.filter(id => curseAllowed(id, p)); if (ok.length) { const id = ok[randInt(ok.length)]; cb.discard.push(id); msg.push(`shuffles ${id} (curse) into your deck for this fight`); } }
  log(`${e.name} uses ${it.name}: ${msg.join(", ")}.`);
  e.idx++;
  updateTakeover();
  checkCombatEnd();
}
function checkCombatEnd() {
  const cb = state.combat; if (!cb || state.mode === "end") return;
  const e = cb.enemy, p = state.player;
  if (e.hp <= 0) return endCombat("win", "hp");
  if (e.lustMax > 0 && e.lust >= e.lustMax) return endCombat("win", "lust");
  if (p.hp <= 0) return endCombat("lose", "hp");
  if (p.lust >= 100) return endCombat("lose", "lust");
}
function endCombat(result, cause) {
  const cb = state.combat, id = cb.enemyId, def = ENEMIES[id], hunt = cb.hunt;
  state.lastEnd = cause; state.combat = null; state.mode = "explore";
  if (result === "win") {
    log(cause === "lust" ? `*${def.name} is overcome and can't go on: a lust victory.*` : `*${def.name} is beaten.*`);
    runScene("win_" + id + (hunt ? "_hunt" : ""));      // victories NEVER grant corruption; only a player's choice inside can
  } else {
    state.losses[id] = (state.losses[id] || 0) + 1;
    const p = state.player;
    p.hp = Math.max(1, Math.round(derive(p).maxHp * 0.5)); p.lust = Math.min(p.lust, 30);
    log(`*You lose to ${def.name}${cause === "lust" ? " (overwhelmed by lust)" : ""}.*`);
    if (cause === "lust" && cb.takeLevel >= TAKEOVER_MAX - 1) log(prose(TAKEOVER_LOSS[randInt(TAKEOVER_LOSS.length)]));
    runScene("lose_" + id + (hunt ? "_hunt" : ""), "loss");
    if (!hunt && def.corruptionOnLoss) gainCorruption(def.corruptionOnLoss, "loss:" + id);
    if (!hunt && def.lossCurse && state.mode !== "end") addCurse(def.lossCurse);
    state.player.hp = Math.max(state.player.hp, Math.round(derive(state.player).maxHp * 0.5));
    checkEnds();
  }
}
function surrender() { if (state.mode === "combat") endCombat("lose", "hp"); }

// ---------------------------------------------------------------- scenes & effects
function sceneDef(id, v) {
  const base = SCENES[id]; let s = Object.assign({}, base);
  if (base.variants && v != null && v >= 0) Object.assign(s, base.variants[v]);
  return s;
}
function pickVariant(base) { if (!base.variants) return -1; for (let i = 0; i < base.variants.length; i++) if (checkCond(base.variants[i].cond)) return i; return -1; }
function runScene(id, src) {
  const base = SCENES[id]; if (!base) throw new Error("missing scene " + id);
  const v = pickVariant(base), s = sceneDef(id, v);
  if (s.text) log(prose(s.text));
  state.mode = "explore"; state.scene = null;
  applyFx(s.fx || [], src === "loss" ? "loss" : "auto");
  if (state.mode === "explore" && s.choices && s.choices.length) { state.mode = "scene"; state.scene = { id, v }; }
}
function sceneChoices() {
  if (!state.scene) return [];
  const s = sceneDef(state.scene.id, state.scene.v);
  return allChoices(s).map((c, i) => ({ i, text: c.text, ok: checkCond(c.cond), why: c.why || "Not available.", corr: (c.fx || []).filter(f => f.k === "corr").reduce((s, f) => s + f.n, 0) }));
}
function allChoices(s) {   // static choices + generated ones (gen: "curseRemoval" lists each curse you carry)
  const out = [];
  if (s.gen === "curseRemoval") state.player.curses.forEach(id => { const cost = CARDS[id].removeCost || 12;
    out.push({ text: `Lift ${id} (${cost} scrip)`, cond: { scripGte: cost }, why: `You need ${cost} scrip.`, fx: [{ k: "scrip", n: -cost }, { k: "uncurse", id }] }); });
  return out.concat(s.choices || []);
}
function chooseScene(i) {
  if (state.mode !== "scene" || !state.scene) return false;
  const s = sceneDef(state.scene.id, state.scene.v), ch = allChoices(s)[i];
  if (!ch || !checkCond(ch.cond)) return false;
  state.scene = null; state.mode = "explore";
  applyFx(ch.fx || [], "choice");
  if (ch.next && state.mode !== "combat" && state.mode !== "end") runScene(ch.next);
  return true;
}
function applyFx(list, src) {
  list.forEach(f => {
    if (state.mode === "end") return;
    const p = state.player;
    switch (f.k) {
      case "corr":
        if (src !== "choice") throw new Error("Corruption fx is only allowed inside a player choice (scene fx source: " + src + ")");
        gainCorruption(f.n, "choice"); break;
      case "cleanse": cleanse(f.n); break;
      case "mental": addMental(f.n); break;
      case "lust": addLust(p, f.n); break;
      case "hp": p.hp = clamp(p.hp + f.n, 1, derive(p).maxHp); break;
      case "healFull": p.hp = derive(p).maxHp; break;
      case "scrip": p.scrip = Math.max(0, p.scrip + f.n); break;
      case "item": p.items[f.id] = (p.items[f.id] || 0) + 1; log(`*Gained: ${ITEMS[f.id].name}.*`); break;
      case "grow": growBody(p, f.what, f.n); break;
      case "curse": addCurse(f.pool || f.id); break;
      case "uncurse": removeCurse(f.id); break;
      case "uncurseAll": state.player.curses.length = 0; log("*Every curse is lifted.*"); break;
      case "flag": state.flags[f.f] = true; break;
      case "unflag": delete state.flags[f.f]; break;
      case "tf": transformToward(p, f.form, f.n); break;
      case "tfPart": transformPart(p, f.slot, f.id); break;
      case "swap": doSwap(); break;
      case "swapBack": doSwapBack(); break;
      case "moveTo": moveTo(f.loc); break;
      case "combat": startCombat(f.enemy, { hunt: !!f.hunt }); break;
    }
  });
}

// ---------------------------------------------------------------- exploration & travel
function checkReqs(reqs) { for (const r of (reqs || [])) if (!checkCond(r.cond)) return r.why; return null; }
function locationActions() {
  const L = LOCATIONS[state.loc], out = [];
  L.actions.forEach((a, i) => {
    if (a.cond && !checkCond(a.cond)) return;
    out.push({ kind: "action", i, text: a.text, why: checkReqs(a.reqs) });
  });
  if (state.thief && state.thief.loc === state.loc) out.push({ kind: "hunt", text: "Confront the thief wearing your old body", why: null });
  return out;
}
function doAction(i) {
  if (state.mode !== "explore") return false;
  const a = LOCATIONS[state.loc].actions[i]; if (!a || checkReqs(a.reqs)) return false;
  state.turnCount++;
  if (a.explore) explore(); else runScene(a.scene);
  return true;
}
// ---------------------------------------------------------------- relieve (out-of-combat lust relief): lust only, never corruption
function relieveText(c) {
  c = c || state.player; const d = derive(c), b = c.body, R = RELIEVE, pick = a => a[randInt(a.length)];
  const sp = PARTS.genitals[c.parts.genitals].species, parts = [R.where[state.loc]];
  const hasCock = d.tags.has("cock"), hasPussy = d.tags.has("pussy");
  if (!hasCock && !hasPussy) parts.push(R.nothing);
  if (hasCock) { parts.push(pick(R.cock[sp])); if (b.cockLen >= 10) parts.push(R.extras.bigcock); else if (b.cockLen < 5) parts.push(R.extras.smallcock); if (ballOf(c) >= 3.5) parts.push(R.extras.bigballs); }
  if (hasPussy) { parts.push(pick(R.pussy[sp])); if (b.vagDepth >= 10) parts.push(R.extras.deeppussy); }
  if (d.tags.has("taur")) parts.push(hasCock ? R.extras.taur_cock : R.extras.taur_pussy);
  if (b.breasts >= 3) parts.push(R.extras.bust); else if (b.breasts === 0 && (hasCock || hasPussy)) parts.push(R.extras.flat);
  if (d.tags.has("tailed")) parts.push(R.extras.tail);
  if (d.tags.has("winged")) parts.push(R.extras.wings);
  if (hasCock) parts.push(R.climax.cock[sp]); if (hasPussy && !hasCock) parts.push(R.climax.pussy[sp]);
  if (hasCock && hasPussy) parts.push(R.climax.pussy[sp]);
  parts.push(pick(R.after));
  return prose(parts.join(" "), { c });
}
function doRelieve() {
  if (!state || state.mode !== "explore") return false;
  const p = state.player, before = p.lust, corr = p.corruption;
  log(relieveText(p));
  p.lust = before >= 15 ? Math.max(0, before - RELIEVE.RELIEF) : 0;
  addMental(2);
  state.turnCount++;
  log(`*Lust ${Math.round(before)} → ${Math.round(p.lust)}. Mental +2.*`);
  if (p.corruption !== corr) throw new Error("relieve must never change corruption");
  return true;
}
function doHunt() { if (state.mode === "explore" && state.thief && state.thief.loc === state.loc) startCombat("thief", { hunt: true }); }
function explore() {
  const L = LOCATIONS[state.loc];
  const table = L.encounters.filter(e => checkCond(e.cond) && !(e.theft && (settings.noTheft || state.thief)));
  const pick = weightedPick(table);
  if (pick.enemy) startCombat(pick.enemy); else runScene(pick.scene);
}
function travelOptions() {
  const L = LOCATIONS[state.loc];
  return Object.keys(L.travel).map(dest => ({ dest, name: LOCATIONS[dest].name, why: checkReqs(L.travel[dest].reqs) }));
}
function travel(dest) {
  if (state.mode !== "explore") return false;
  const t = LOCATIONS[state.loc].travel[dest]; if (!t || checkReqs(t.reqs)) return false;
  if (dest === "ward") runScene("ward_gate"); else moveTo(dest);
  return true;
}
function moveTo(dest) {
  state.loc = dest; state.turnCount++;
  log(prose(LOCATIONS[dest].arrive));
  if (state.thief) {
    if (rand() < 0.4) state.thief.loc = pickThiefLoc();
    if (state.thief.loc === dest) log("*Across the way, someone is wearing your old body, and doesn't seem to have noticed you yet.*");
  }
}
