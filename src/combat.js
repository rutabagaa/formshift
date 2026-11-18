// ---------------------------------------------------------------- src/combat.js: decks, lust takeover, kink cards, body-changing fx, combat

// ---------------------------------------------------------------- deck
// Item cards (see ITEM_CARD_CHANCE): the cards to shuffle into the deck for the items you carry. #dev=itemcards forces every roll.
function itemCards(c) {
  const out = [];
  Object.keys(c.items || {}).forEach(id => {
    const it = ITEMS[id]; if (!it || !it.card) return;
    for (let k = 0; k < Math.min(c.items[id], ITEM_CARD_MAX); k++) if (state.devItemCards || rand() < (it.cardChance == null ? ITEM_CARD_CHANCE : it.cardChance)) out.push(it.cardId);
  });
  return out;
}
// Using an item from the pack (outside combat only): applies its `use` effects and uses one up.
const itemUsable = id => !!(ITEMS[id] && ITEMS[id].use);
function useItem(id) {
  const p = state.player, it = ITEMS[id];
  if (state.mode !== "explore" || !itemUsable(id) || !(p.items[id] > 0)) return false;
  p.items[id]--; log(`*You use the ${it.name}.*`); applyFx(it.use, "choice"); return true;
}
const isSexual = id => CARDS[id].fx.some(f => f.k === "lust");
// ---- card presentation data (UI reads these; tests cover them)
function cardType(id) { const c = CARDS[id]; return c.takeover ? "takeover" : c.item ? "item" : c.junk ? "junk" : c.tf ? "tf" : isSexual(id) ? "lust" : c.fx.some(f => f.k === "dmg") ? "attack" : "skill"; }
const TYPE_LABEL = { item: "Item", takeover: "Lust takeover", junk: "Junk", tf: "Transformation", lust: "Lust", attack: "Attack", skill: "Skill" };
const TYPE_GLYPH = { item: "\u25C6", takeover: "\u2764", junk: "\u2716", tf: "\u2742", lust: "\u2665", attack: "\u2694", skill: "\u25C8" };
function condLabel(k) {
  if (k.anyOf) return k.anyOf.map(condLabel).join(" or ");
  if (k.lustGte != null) return "Lust " + k.lustGte + "+"; if (k.corrGte != null) return "Corruption " + k.corrGte + "+";
  if (k.mentalGte != null) return "Mental " + k.mentalGte + "+"; if (k.mentalLt != null) return "Mental under " + k.mentalLt;
  if (k.spGte) return k.spGte[0] + " parts " + k.spGte[1] + "+"; return "body";
}
function cardSource(id, c) {
  c = c || (state && state.player); const card = CARDS[id];
  if (card.kink) return "Kink: " + KINKS[card.kink].name;
  if (card.takeover) return "Lust takeover";
  if (card.item) return "Item";
  if (card.foeMove) return "Taken from " + ENEMIES[card.foeMove].name;
  if (BASE_DECK.indexOf(id) >= 0) return "Base deck";
  const hit = [];
  if (c) Object.keys(c.parts).forEach(sl => { const pt = PARTS[sl] && PARTS[sl][c.parts[sl]]; if (pt && (pt.cards || []).indexOf(id) >= 0) hit.push(pt.name); });
  if (hit.length) return hit[0];
  const st = STAT_CARDS.find(s => s.card === id); if (st) return condLabel(st.cond);
  return "Special";
}
// ---- enemy decks as player cards (body swaps): each move of the foe's pattern becomes a card (dmg, block, lust; a move with none of those blocks 5).
// Built once at load. The card is named "<move> (<foe>)"; same-named moves with different numbers get a 2, 3...
const ENEMY_DECKS = {};
function buildEnemyDecks() {
  Object.keys(ENEMIES).forEach(eid => { const def = ENEMIES[eid];
    ENEMY_DECKS[eid] = (def.pattern || []).map(mv => {
      const fx = [], tx = []; if (mv.dmg) { fx.push({ k: "dmg", n: mv.dmg }); tx.push(`Deal ${mv.dmg} damage.`); } if (mv.block) { fx.push({ k: "block", n: mv.block }); tx.push(`Gain ${mv.block} block.`); }
      if (mv.lust) { fx.push({ k: "lust", n: mv.lust }); tx.push(`Apply ${mv.lust} lust.`); } if (!fx.length) { fx.push({ k: "block", n: 5 }); tx.push("Gain 5 block."); }
      const text = tx.join(" "), same = id => CARDS[id] && CARDS[id].text === text;
      let id = mv.name + " (" + def.name + ")"; for (let k = 2; CARDS[id] && !same(id); k++) id = mv.name + " (" + def.name + " " + k + ")";
      if (!CARDS[id]) Object.defineProperty(CARDS, id, { value: { cost: 1, fx, text, foeMove: eid }, enumerable: false, writable: true, configurable: true }); return id; }); });   // not enumerable: these are not part of the content card list
}
const enemyDeck = eid => (ENEMY_DECKS[eid] || []).slice();
function buildDeck(c) {
  if (c.deck && c.deck.length) return c.deck.slice();   // a swapped-in body brings its own deck (see swapBodies)
  const list = BASE_DECK.slice();
  derive(c).cards.forEach(id => { if (list.indexOf(id) < 0) list.push(id); });
  STAT_CARDS.forEach(s => { if (checkCond(s.cond, c)) list.push(s.card); });
  // guard against lust-lock / all-sexual decks: sexual cards capped at SEX_CARD_CAP of the deck (latest-added dropped first)
  const sexCount = () => list.filter(isSexual).length;
  while (sexCount() / list.length > SEX_CARD_CAP) {
    let k = -1; for (let i = list.length - 1; i >= 0; i--) if (isSexual(list[i])) { k = i; break; }
    list.splice(k, 1);
  }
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
    if (t.k === "selfLust") { addLust(p, t.n); log(CARDS[id].kink ? `*${id}: ${cardFlavor(id)} +${t.n} lust.*` : `*${id}: +${t.n} lust.*`); if (when !== "onDraw") lustGainHook(t.n); }
    else if (t.k === "energy") { cb.energy = Math.max(0, cb.energy + t.n); log(`*${id}: ${t.n} energy.*`); }
  });
}
// ---------------------------------------------------------------- LUST TAKEOVER (the deck reflects your state)
// Level = floor(Lust / TAKEOVER_STEP), 0..6. During a fight, level/6 of the ordinary cards in hand + draw pile are swapped
// for takeover cards (body-aware, mostly harmful or dead). Swaps are recorded so Focus-style "clear your head" can undo some;
// all of it lives in combat piles only, so it ends with the fight. At level 6 everything you draw is a takeover card.
function takeoverLevel(c) {   // a curse can shift the level up (only once Lust is 5+, so a calm fight stays calm)
  const shift = c.lust >= 5 ? (c.curses || []).reduce((s, id) => s + ((CURSES[id] && CURSES[id].mods && CURSES[id].mods.takeoverShift) || 0), 0) : 0;
  return Math.min(TAKEOVER_MAX, Math.floor(c.lust / TAKEOVER_STEP) + shift);
}
function takeoverOk(id, c) { const k = CARDS[id]; return !!k.takeover && !k.kink && (!k.needTag || hasTag(c, k.needTag)) && (!k.needAny || k.needAny.some(t => hasTag(c, t))) && (!k.notTag || !hasTag(c, k.notTag)); }
function takeoverPick(level, c) {
  const pool = Object.keys(CARDS).filter(id => takeoverOk(id, c) && CARDS[id].level <= level), w = id => CARDS[id].level * CARDS[id].level;
  let r = rand() * pool.reduce((s, id) => s + w(id), 0);
  for (const id of pool) { r -= w(id); if (r <= 0) return id; }
  return pool[pool.length - 1];
}
function takeoverStats(cb) {
  const ids = cb.hand.concat(cb.draw).filter(id => !CARDS[id].junk);
  return { total: ids.length, swapped: ids.filter(id => CARDS[id].takeover && !CARDS[id].kink).length, hand: cb.hand.filter(id => CARDS[id].takeover && !CARDS[id].kink).length, kink: ids.filter(id => CARDS[id].kink).length };
}
// ---------------------------------------------------------------- KINK cards (v0.7)
// Kinks are imposed conditions. "Fantasize" blocked cards of each kind you carry enter your hand and draw pile more often as Lust climbs.
function kinkLine(kinkId, def, body) {   // the line for this kink against this foe, or "" when the foe has nothing that fits (then no card appears)
  const K = KINKS[kinkId]; if (!K) return ""; const p = state.player; let line = null;
  if (K.orient) { const fs = body ? sexOf(body) : (def && def.sex); if (fs && attractedTo(p, fs) && K.lines[fs]) line = K.lines[fs]; }
  else for (const tg of K.tags) if (def && kinkTagsOf(def, body).includes(tg) && K.lines[tg]) { line = K.lines[tg]; break; }
  return line ? prose(line, { c: body || p }) : "";
}
const kinksVs = (c, enemyId, body) => (c.kinks || []).filter(k => kinkLine(k, ENEMIES[enemyId], body));   // the kinks this foe actually triggers
function cardFlavor(id) {   // the generated line for a kink card against the current foe ("" for any other card or out of combat)
  const k = CARDS[id] && CARDS[id].kink, cb = state.combat; if (!k || !cb) return "";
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
// Size thief: a cock over 3" is cut to 1"; a cock of 3" or less is taken whole and you are left with a pussy. The inches go in state.flags.stolen_inches (the big orc who took them recurs in other events; flag met_size_orc).
function sizeThief() {
  const p = state.player, b = p.body; if (!derive(p).tags.has("cock") || p.hex) return;
  if (b.cockLen < 3) {
    const sp = PARTS.genitals[p.parts.genitals].species || "human", f = PARTS.genitals[sp + "_f"] ? sp + "_f" : "human_f";
    state.stolen = { genitals: p.parts.genitals, cockLen: b.cockLen }; state.flags.stolen_inches = b.cockLen; setPart(p, "genitals", f);
    log(`*Your cock is gone, and you have a pussy where it was. (${state.stolen.cockLen} inches stolen.)*`);
  } else {
    const lost = Math.round((b.cockLen - 1) * 10) / 10; b.cockLen = 1; state.flags.stolen_inches = Math.round(((state.flags.stolen_inches || 0) + lost) * 10) / 10;
    log(`*Your cock is now 1 inch long. (${lost} inches stolen.)*`);
  }
}
function returnInches() {
  const p = state.player, n = state.flags.stolen_inches; if (!n) return;
  if (state.stolen && !derive(p).tags.has("cock") && !p.hex) { setPart(p, "genitals", state.stolen.genitals); p.body.cockLen = clampEndow("cockLen", state.stolen.cockLen); }
  else if (derive(p).tags.has("cock")) p.body.cockLen = clampEndow("cockLen", p.body.cockLen + n);
  else return;
  delete state.stolen; delete state.flags.stolen_inches; log(`*Your cock is back, with the ${n} stolen inches.*`);
}
// Canine / equine: the whole genitals set of the species (sheath and knot or flare, with balls). `sex` ("m" cock set, "f" pussy set) forces which one; without it the set matches you. A hex blocks it.
function setGenitalsSet(set, sex) {
  const p = state.player, id = set + "_" + (sex || sexOf(p)); if (p.hex || !PARTS.genitals[id]) return;
  setPart(p, "genitals", id); log("*" + prose(PARTS.genitals[id].tf, { c: p }) + "*");
}
// The pig hex: a dedicated genitals part, the curse and an imposed orientation kink, all pinned until dispelHex. Your previous genitals and numbers are stored on c.hex (it travels with the body).
function hexGenitals(f) {
  const p = state.player, b = p.body; if (p.hex) return;
  const replaced = p.kinks.filter(k => KINKS[k] && KINKS[k].orient && k !== f.kink);
  p.hex = { id: f.id || "hex", part: f.part, prev: { genitals: p.parts.genitals, cockLen: b.cockLen, vagDepth: b.vagDepth, vagLoose: b.vagLoose, ballMult: b.ballMult }, replaced, kinkLocked: null };
  p.parts.genitals = f.part; if (f.cockLen) b.cockLen = f.cockLen; if (f.ballMult) b.ballMult = f.ballMult;
  if (f.curse && CURSES[f.curse] && !p.curses.includes(f.curse)) p.curses.push(f.curse);
  if (f.kink) { p.kinks = p.kinks.filter(k => !(KINKS[k] && KINKS[k].orient)); if (!p.kinks.includes(f.kink)) { p.kinks.push(f.kink); p.hex.kinkLocked = f.kink; } }
  state.flags.pig_hexed = true; syncChest(p);
  log(`*Curse gained: ${f.curse}. Your genitals are now ${PARTS.genitals[f.part].name}, and they will not change back until the hex is broken.*`);
}
function dispelHex(curse) {
  const p = state.player, h = p.hex, b = p.body; if (curse) removeCurse(curse, true);
  if (!h) return;
  p.parts.genitals = h.prev.genitals; b.cockLen = h.prev.cockLen; b.vagDepth = h.prev.vagDepth; b.vagLoose = h.prev.vagLoose; if (h.prev.ballMult == null) delete b.ballMult; else b.ballMult = h.prev.ballMult;
  if (h.kinkLocked) p.kinks = p.kinks.filter(k => k !== h.kinkLocked);
  (h.replaced || []).forEach(k => { if (!p.kinks.includes(k)) p.kinks.push(k); });
  delete p.hex; syncChest(p); log("*The hex breaks. Your own body comes back.*");
}
// Hair Trigger and its kind (curse field onLustGain: { chance, needs: "attracted", text }): when Lust rises in a fight, and the foe is one your orientation applies to,
// the chance may put you straight to 100 Lust, and the normal lust-defeat flow takes it from there. Called only where a combat-end check follows.
function lustGainHook(n) {
  const cb = state.combat, p = state.player; if (!cb || !(n > 0) || p.lust >= 100) return;
  const fs = cb.body ? sexOf(cb.body) : ENEMIES[cb.enemyId].sex;
  (p.curses || []).forEach(id => {
    const T = CURSES[id] && CURSES[id].onLustGain; if (!T || p.lust >= 100) return;
    if (T.needs === "attracted" && attractedTo(p, fs) !== true) return;
    if (rand() < T.chance) { p.lust = 100; log(`*${T.text}*`); }
  });
}
function randomKink() { const own = state.player.kinks, pool = Object.keys(KINKS).filter(k => !own.includes(k)); return pool.length ? pool[randInt(pool.length)] : null; }
function kinkShare(c, nSlots, nk) {   // how many of your cards turn into kink cards: scales with Lust and with how many of your kinks this foe triggers
  nk = nk == null ? (c.kinks || []).length : nk; return nk ? Math.round(nSlots * Math.min(0.4, (c.lust / 100) * 0.25 * nk)) : 0;
}
function updateTakeover() {
  const cb = state.combat; if (!cb) return; const p = state.player, level = takeoverLevel(p); cb.takeLevel = level; cb.swaps = cb.swaps || []; cb.flash = cb.flash || [];
  const slots = []; cb.hand.forEach((id, i) => slots.push({ a: cb.hand, i, hand: true })); cb.draw.forEach((id, i) => slots.push({ a: cb.draw, i }));
  const counted = slots.filter(s => { const k = CARDS[s.a[s.i]]; return !k.junk; });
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
  if (n) log(`*Lust ${Math.round(p.lust)}: takeover level ${level}. ${n} card${n > 1 ? "s" : ""} in your head turn into something else.*`);
  if (nk) log(`*Your kinks surface: ${nk} card${nk > 1 ? "s" : ""} in your head turn into fantasies.*`);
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
// sexual cards are compelled at very low Mental, or by a curse (Rut) while Lust is high enough
function compelOn(c) { return c.mental < 15 || (c.curses || []).some(id => CURSES[id] && CURSES[id].compelLust != null && c.lust >= CURSES[id].compelLust); }
const isCompelled = id => compelOn(state.player) && isSexual(id);

// ---------------------------------------------------------------- combat
function intentOf(cb) { const e = ENEMIES[cb.enemyId]; return e.pattern[cb.enemy.idx % e.pattern.length]; }
function intentText(it) {
  const t = [];
  if (it.dmg) t.push("Attack " + it.dmg); if (it.block) t.push("Guard " + it.block);
  if (it.lust) t.push("Lust " + it.lust); if (it.mental) t.push("Mental -" + it.mental);
    return it.name + ": " + t.join(", ");
}
function enemyLustMult(e, c) {
  const L = e.lust; if (L.max <= 0) return 0;
  let m = 1 - L.resist;
  if (L.likes.some(t => hasTag(c, t))) m *= 1.25;
  if (L.dislikes.some(t => hasTag(c, t))) m *= 0.75;
  return m;
}
// A foe's body is rolled when it is drawn. def.heightRange [lo, hi] (cm) is the final standing height; def.variants is a list of
// { id, label, desc, parts, numbers, kinkTags }: one is rolled (or chosen with variantId) and stored on the body as c.variant, so Look shows it and a body swap uses it.
function makeFoeBody(id, variantId) {   // a real creature in the same part model as the player
  const def = ENEMIES[id]; if (!def.body) return null;
  const spec = Object.assign({}, def.body, { name: def.name }), vs = def.variants || [];
  const v = vs.length ? (variantId ? vs.find(x => x.id === variantId) : vs[randInt(vs.length)]) : null;
  if (variantId && vs.length && !v) throw new Error(`${id} has no variant "${variantId}" (${vs.map(x => x.id).join(", ")})`);
  if (v && v.numbers) spec.numbers = Object.assign({}, spec.numbers, v.numbers);
  const c = makeCreature(spec);
  if (v) { Object.assign(c.parts, v.parts || {}); c.variant = v.id; }
  if (def.heightRange) { const r = def.heightRange; c.height = r[0] + randInt(r[1] - r[0] + 1); c.height -= derive(c).heightCm - c.height; }   // final height, part modifiers included
  c.hp = derive(c).maxHp; return c;
}
const kinkTagsOf = (def, body) => { const v = body && body.variant && ((def && def.variants) || []).find(x => x.id === body.variant); return ((def && def.kinkTags) || []).concat(v && v.kinkTags || []); };
// opts: {hunt: fight the foe wearing your old body, body: a body drawn earlier, lead: keep the text of the event that started this fight}
// ---------------------------------------------------------------- the Look panel for a foe (third person; the same part model as yours)
function foeLook(id, body) {
  const def = ENEMIES[id], c = body || makeFoeBody(id), d = derive(c), race = raceLabel(c);
  const P = slot => PARTS[slot][c.parts[slot]], build = P("torso").name.replace(" build", "");
  const partRows = [["Head", "head"], ["Covering", "covering"], ["Arms", "arms"], ["Legs", "lowerBody"], ["Tail", "tail"], ["Wings", "wings"], ["Horns", "horns"], ["Sex", "genitals"]]
    .filter(r => P(r[1]).species !== null || r[1] === "genitals").map(r => [r[0], P(r[1]).name]);
  const rows = measurements(c).filter(r => !settings.hideExplicit || ["Height", "Weight", "Build"].includes(r[0]));
  const flags = kinkTagsOf(def, c).slice(), vr = c.variant && (def.variants || []).find(x => x.id === c.variant);
  return { id, name: def.name, species: SPECIES_LABEL[def.species] || def.species, archetype: def.archetype, sex: sexOf(c) === "f" ? "female" : "male", reason: def.reason,
    paras: [prose(def.desc, { c }), `${artOf(race)} (${build} build), ${heightText(c)} tall, about ${weightLb(c)} lb.`.replace(/^./, m => m.toUpperCase())].concat(vr ? [prose(vr.desc, { c })] : []),
    parts: partRows, rows, flags, tags: Array.from(d.tags) };
}
function startCombat(enemyId, opts) {
  opts = opts || {}; const e = ENEMIES[enemyId], p = state.player;
  const hunted = opts.hunt ? state.thieves[opts.thiefKey || state.thiefKey] : null, body = hunted ? hunted.rec : (opts.body || makeFoeBody(enemyId));
  if (hunted) { state.thiefKey = hunted.scenario; hunted.met++; }
  state.combat = { enemyId, noFlee: !!opts.noFlee, hunt: !!opts.hunt, thiefKey: hunted ? hunted.scenario : null, body,
    enemy: { name: hunted ? (hunted.named ? `${hunted.wearsName} (${e.name}, in your old body)` : e.name + " (in your old body)") : e.name, hp: e.hp, maxHp: e.hp, block: 0, lust: 0, lustMax: e.lust.max, idx: 0 },
    draw: shuffle(buildDeck(p).concat(itemCards(p))), hand: [], discard: [], exhaust: [], block: 0, energy: 0, turn: 0, sexThisTurn: 0, clearHead: false, handPenalty: 0, takeLevel: 0, swaps: [], flash: [], log: [] };
  if (state.devItemCards) state.combat.draw.sort((x, y) => !!CARDS[x].item - !!CARDS[y].item);   // dev: item cards come off the top, so they are in the opening hand
  state.mode = "combat"; state.scene = null; state.hand = null;
  // entering a fight flushes the text log so the fight reads on a clean page, but the lead-in (the event that started it) is kept
  state.log = opts.lead && state.leadFrom != null ? state.log.slice(state.leadFrom) : []; state.leadFrom = null;
  const open = getMods(p).openLust || 0; if (open) { addLust(p, Math.max(0, Math.min(open, 99 - p.lust))); log(`*Your curse acts up: you start this fight with ${Math.round(p.lust)} lust.*`); }
  log(prose(e.desc, { c: body }) + (e.lust.max <= 0 ? "\n*(Lust-immune.)*" : ""));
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
  if (compelOn(p)) log("*Your thoughts keep snagging on one thing. Sexual cards in your hand are compelled.*");
}
function applyCardFx(card, id) {
  const cb = state.combat, e = cb.enemy, p = state.player, m = getMods(p), def = ENEMIES[cb.enemyId];
  const sexual = isSexual(id); let sexMult = 1;
  if (sexual) { cb.sexThisTurn++; sexMult = Math.max(0.25, 1 - LUST_DIMINISH * (cb.sexThisTurn - 1)); }
  const msg = [], extra = []; let gained = 0;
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
      case "draw": drawCards(f.n); msg.push(`draw ${f.n}`); break;
      case "selfLust": addLust(p, f.n); gained += Math.max(0, f.n); msg.push(`${f.n > 0 ? "+" : ""}${f.n} own lust`); break;
      case "foeLust": if (rand() < f.chance) {   // a chance to also raise the foe's lust (Beg); logs its own line
        const mult = enemyLustMult(def, p) * orientMult(p, def), n = mult > 0 && e.lustMax > 0 ? Math.max(1, Math.round(f.n * mult)) : 0;
        if (n) { e.lust = Math.min(e.lustMax, e.lust + n); msg.push(`${n} lust to ${e.name}`); extra.push("*" + f.text + "*"); } } break;
      case "lust": {
        const mult = enemyLustMult(def, p) * sexMult * (1 + (m.lustDealtPct || 0) / 100) * orientMult(p, def);
        const base = f.n + (f.scale ? f.scale.n * (derive(p).species[f.scale.sp] || 0) : 0);
        const n = mult > 0 ? Math.max(1, Math.round(base * mult)) : 0;
        if (e.lustMax > 0) e.lust = Math.min(e.lustMax, e.lust + n);
        msg.push(n ? `${n} lust${sexMult < 1 ? " (diminished)" : ""}` : `no lust (${e.name} is unmoved)`); break; }
    }
  });
  if (card.clear) { cb.clearHead = true; msg.push("clear head"); }
  log(`You play ${id}: ${msg.join(", ")}.`); extra.forEach(log); lustGainHook(gained);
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
  if (card.item && state.player.items[card.item] > 0) { state.player.items[card.item]--; log(`*${ITEMS[card.item].name} used up.*`); }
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
  e.block = 0; const msg = []; let lustIn = 0;
  if (it.block) { e.block += it.block; msg.push(`guards (${it.block})`); }
  if (it.dmg) { const soak = Math.min(cb.block, it.dmg); cb.block -= soak; p.hp -= it.dmg - soak; msg.push(`${it.dmg} damage (${soak} blocked)`); }
  if (it.lust) {
    let n = Math.min(LUST_PER_TURN_CAP, it.lust) * (1 + (m.lustTakenPct || 0) / 100) * (p.lust >= 70 ? 0.75 : 1) * orientMult(p, ENEMIES[cb.enemyId]);
    n = Math.max(1, Math.round(n)); addLust(p, n); lustIn = n; msg.push(`${n} lust`);
  }
  if (it.mental) { const lost = Math.min(it.mental, Math.max(0, p.mental - COMBAT_MENTAL_FLOOR)); addMental(-lost); msg.push(lost < it.mental ? `Mental -${lost} (you hold on)` : `Mental -${lost}`); }
  log(`${e.name} uses ${it.name}: ${msg.join(", ")}.`); lustGainHook(lustIn);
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
  state.lastEnd = cause; state.foe = { id, body: cb.body }; state.combat = null; state.mode = "explore"; state.hand = null;
  if (result === "win") {
    log(cause === "lust" ? `*${def.name} is overcome and can't go on: a lust victory.*` : `*${def.name} is beaten.*`);
    runScene(hunt ? "win_hunt" : "win_" + id);      // victories NEVER grant corruption; only a player's choice inside can
  } else {
    state.losses[id] = (state.losses[id] || 0) + 1;
    const p = state.player;
    p.hp = Math.max(1, Math.round(derive(p).maxHp * 0.5)); p.lust = Math.min(p.lust, 30);
    log(`*You lose to ${def.name}${cause === "lust" ? " (overwhelmed by lust)" : ""}.*`);
    if (cause === "lust" && cb.takeLevel >= TAKEOVER_MAX - 1) log(prose(TAKEOVER_LOSS[randInt(TAKEOVER_LOSS.length)]));
    runScene(hunt ? "lose_hunt" : "lose_" + id, "loss");
    if (!hunt && def.corruptionOnLoss) gainCorruption(def.corruptionOnLoss, "loss:" + id);
    if (!hunt && def.lossTf && state.mode !== "end") transformToward(state.player, def.lossTf.form, def.lossTf.n);   // only clearly thematic losses transform you (see docs/COMBAT_AUDIT.md)
    if (!hunt && def.lossCurse && state.mode !== "end" && rand() < (def.lossCurseChance == null ? 1 : def.lossCurseChance)) addCurse(def.lossCurse);
    state.player.hp = Math.max(state.player.hp, Math.round(derive(state.player).maxHp * 0.5));
    checkEnds();
  }
}
// Flee: a contested roll, your Grace + Luck + d10 against the foe's. Success leaves the fight with no loss; failure loses the turn. Placeholder log lines.
const canFlee = () => state.mode === "combat" && !!state.combat && !ENEMIES[state.combat.enemyId].unfleeable && !state.combat.noFlee;
function flee() {
  if (!canFlee()) return false;
  const cb = state.combat, e = ENEMIES[cb.enemyId], p = state.player, fs = k => (e[k] == null ? FLEE_FOE_STAT : e[k]);
  const mine = randInt(10) + 1 + statOf(p, "grace") + statOf(p, "luck"), theirs = randInt(10) + 1 + fs("grace") + fs("luck");
  log(`*(placeholder: you try to get away. You ${mine}, ${e.name} ${theirs}.)*`);
  if (mine > theirs) { log("*(placeholder: you get clear of the fight)*"); state.lastEnd = "flee"; state.combat = null; state.mode = "explore"; state.hand = null; state.noAmbush = true; advance(1); return true; }
  log("*(placeholder: they cut you off, and you lose the turn)*"); endTurn(); return false;
}
function surrender() { if (state.mode === "combat") endCombat("lose", "hp"); }
