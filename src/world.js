// ---------------------------------------------------------------- src/world.js: islands, areas, the event hand, the ship, travel, relief

// ---------------------------------------------------------------- islands, areas, time and the EVENT HAND
function checkReqs(reqs) { for (const r of (reqs || [])) if (!checkCond(r.cond)) return r.why; return null; }
function islandLock(id) { const L = ISLANDS[id].lock; return L && !checkCond(L.cond) ? L.why : null; }
const RARITY_W = { common: 2, local: 3, timed: 4, unique: 3 };
const RARITY_LABEL = { common: "Common", local: "Local", timed: "Timed", unique: "Unique", ambush: "Trouble" };
const EVENT_HAND_SIZE = 3;
function eventEligible(id) {
  const e = EVENTS[id], sea = e.at === "sea";
  if (sea !== !!state.voyage) return false;   // sea events (and only they) are dealt while you are sailing
  if (e.r === "unique" && state.flags["done_" + id]) return false;
  if (sea) { if (e.route && !e.route.every(r => r === state.voyage.from || r === state.voyage.dest)) return false; }   // route: every island listed is an end of this voyage
  else if (e.r !== "common") { if (e.at !== state.loc) return false; if (e.area && e.area !== state.area) return false; }
  if (e.time && e.time.indexOf(todNow()) < 0) return false;
  if (e.cooldown && state.dealt[id] != null && state.clock - state.dealt[id] < e.cooldown) return false;   // cooldown N: not dealt again within N hours of being dealt
  return checkCond(e.cond);
}
function makeAmbushBody(enemy, variantId) { return makeFoeBody(enemy, variantId); }
// draw: in an ambush spot the roll may replace the WHOLE hand with one red Fight card (plus an escape card only if you qualify)
function drawHand() {
  let area;
  if (state.voyage) area = SEA;
  else { const I = ISLANDS[state.loc]; if (!I.areas[state.area]) state.area = I.dock || Object.keys(I.areas)[0]; area = I.areas[state.area]; }
  const A = area.ambush;
  if (A && !state.noAmbush && rand() < A.chance) {
    const list = A.list.filter(x => checkCond(x.cond));
    if (list.length) {
      const pick = weightedPick(list);
      return (state.hand = { kind: "ambush", enemy: pick.enemy, body: makeAmbushBody(pick.enemy), escape: pick.escape && checkCond(pick.escape.cond) ? pick.escape : null });
    }
  }
  state.noAmbush = false;
  const pool = Object.keys(EVENTS).filter(eventEligible).map(id => ({ id, w: EVENTS[id].w || RARITY_W[EVENTS[id].r] })), cards = [];
  while (cards.length < EVENT_HAND_SIZE && pool.length) { const x = weightedPick(pool); cards.push(x.id); pool.splice(pool.indexOf(x), 1); }
  if (cards.length < EVENT_HAND_SIZE) {   // thin deck: repeatable cards may appear twice in one hand (uniques never do)
    const rep = Object.keys(EVENTS).filter(id => eventEligible(id) && EVENTS[id].r !== "unique" && !EVENTS[id].cooldown);
    while (cards.length < EVENT_HAND_SIZE && rep.length) cards.push(rep[randInt(rep.length)]);
  }
  cards.forEach(id => { if (EVENTS[id].cooldown) state.dealt[id] = state.clock; });
  return (state.hand = { kind: "events", cards });
}
// What you see: while sailing, a sea hand (or, once the event is over, you arrive); aboard at a dock, the ship screen; otherwise the island hand.
function curHand() {
  if (!state || state.mode !== "explore") return null;
  if (state.voyage) {
    if (state.voyage.stage >= 1) { finishVoyage(); return curHand(); }
    if (!state.hand) drawHand(); return state.hand;
  }
  if (!state.loc) return null;
  if (state.aboard) return { kind: "ship" };
  if (!state.hand) drawHand(); return state.hand;
}
const inAmbush = () => { const h = curHand(); return !!h && h.kind === "ambush"; };
const ashore = () => { const h = curHand(); return h && h.kind === "events" && !state.voyage ? h : null; };
function pickEvent(i) {
  const h = curHand(); if (!h || h.kind !== "events") return false;
  const id = h.cards[i]; if (!id) return false;
  state.hand = null; state.turnCount++; advance(EVENTS[id].h || 1);
  if (state.voyage) state.voyage.stage = 1;
  if (EVENTS[id].r === "unique") state.flags["done_" + id] = true;
  runScene("ev_" + id); return true;
}
function fightAmbush() {
  const h = curHand(); if (!h || h.kind !== "ambush") return false;
  state.hand = null; state.noAmbush = true; state.turnCount++; advance(1); if (state.voyage) state.voyage.stage = 1; startCombat(h.enemy, { body: h.body }); return true;
}
function escapeAmbush() {
  const h = curHand(); if (!h || h.kind !== "ambush" || !h.escape) return false;
  const esc = h.escape; state.hand = null; state.noAmbush = true; state.turnCount++; advance(esc.h || 1); if (state.voyage) state.voyage.stage = 1;
  runScene("escape"); applyFx(esc.fx || [], "choice"); return true;
}
function rest() {   // wait: costs hours, heals a little, redraws the hand (not at sea, not aboard)
  if (!ashore()) return false;
  state.hand = null; state.turnCount++; advance(REST_HOURS); runScene("rest"); return true;
}
const REST_HOURS = 2;
function goArea(id) {
  if (!ashore()) return false;
  const I = ISLANDS[state.loc]; if (!I.areas[id] || id === state.area) return false;
  const opt = areaOptions().find(o => o.id === id); if (!opt || opt.why) return false;
  state.area = id; state.hand = null; state.turnCount++; advance(opt.h);
  const A = I.areas[id], key = state.loc + ":" + id, first = !(state.visited || {})[key];
  log(prose(first || !A.brief ? A.desc : A.brief, { id: "area:" + state.loc + ":" + id }));   // sub-areas: desc on the first visit (and Look around), brief after
  if (I.subAreas) { state.visited = state.visited || {}; state.visited[key] = true; }
  return true;
}
// Walking: an island with sub-areas follows each area's links (hours per link, locks with a reason); an old-style island reaches every area in 1 hour.
function areaOptions() {
  const I = ISLANDS[state.loc];
  if (!I.subAreas) return Object.keys(I.areas).filter(a => a !== state.area).map(a => ({ id: a, name: I.areas[a].name, h: 1 }));
  const L = I.areas[state.area].links || {};
  return Object.keys(L).filter(a => I.areas[a] && !(I.areas[a].lock && I.areas[a].lock.hidden && areaLock(a))).map(a => ({ id: a, name: I.areas[a].name, h: L[a], why: areaLock(a), danger: dangerText(I.areas[a]) }));
}
const areaLock = a => { const A = ISLANDS[state.loc].areas[a], L = A && A.lock; return L && !checkCond(L.cond) ? prose(L.why || "You cannot go there yet.") : null; };
// Only places where random encounters can actually happen are marked (an ambush list with a chance above 0); safe and rough get no label.
const hasEncounters = A => !!(A && A.ambush && A.ambush.chance > 0 && (A.ambush.list || []).length);
const dangerText = A => (hasEncounters(A) ? prose(A.dangerLabel || DANGER.dangerous.label) : "");
const convName = cv => { const s = String(cv).replace(/_/g, " "); return s.charAt(0).toUpperCase() + s.slice(1); };   // a conversation with no label shows its key
function lookAround() {   // sub-areas only: the full desc again, no time
  if (!ashore() || !ISLANDS[state.loc].subAreas) return false;
  log(prose(ISLANDS[state.loc].areas[state.area].desc)); return true;
}
const curServices = () => { const I = ISLANDS[state.loc], A = I && I.areas[state.area]; return (A && A.services) || (I ? I.services : []); };   // a sub-area's own services, else the island's
function serviceActions() {
  if (!state.loc) return [];
  const I = ISLANDS[state.loc], out = [];
  curServices().forEach((s, i) => out.push({ kind: "service", i, text: s.text, h: s.h || 1, why: checkReqs(s.reqs) }));
  npcsHere().forEach(n => talksWith(n).forEach(cv => { const C = DIALOGUE[n][cv]; out.push({ kind: "talk", npc: n, conv: cv, text: C.label ? prose(C.label, {}) : convName(cv), h: C.h == null ? TALK_HOURS : C.h, why: null }); }));
  if (state.area === I.dock) out.push({ kind: "board", text: "Board your ship", h: 0, why: null });
  thiefAt(state.loc).forEach(th => out.push({ kind: "hunt", key: th.scenario, text: th.named ? `Confront ${th.wearsName}, the ${ENEMIES[th.by].name} wearing your old body` : `Confront the ${ENEMIES[th.by].name} wearing your old body`, h: 1, why: null }));
  return out;
}
function doService(i) {
  if (!ashore()) return false;
  const s = curServices()[i]; if (!s || checkReqs(s.reqs)) return false;
  state.hand = null; state.turnCount++; advance(s.h || 1); runScene(s.scene); return true;
}
function doHunt(key) {   // key: the scenario of the thief to confront (default: the first one on this island)
  const th = ashore() ? (key ? state.thieves[key] : thiefAt(state.loc)[0]) : null;
  if (!th || th.loc !== state.loc) return false;
  state.hand = null; advance(1); startCombat(th.by, { hunt: true, thiefKey: th.scenario }); return true;
}
// ---------------------------------------------------------------- the ship (a location: sleep, look at yourself, sail, future content)
function boardShip() {
  if (!ashore() || state.area !== ISLANDS[state.loc].dock) return false;
  state.aboard = true; state.hand = null; state.turnCount++; log(prose(SHIP.board)); return true;
}
function disembark() {
  if (!state.aboard || state.voyage || state.mode !== "explore") return false;
  state.aboard = false; state.hand = null; state.area = ISLANDS[state.loc].dock; state.turnCount++; log(prose(SHIP.leave)); return true;
}
function shipSleep() {
  if (!state.aboard || state.voyage || state.mode !== "explore") return false;
  state.turnCount++; advance(SHIP.sleepHours); runScene("svc_ship"); return true;
}
function seaOptions() {
  return Object.keys(ISLANDS).filter(d => d !== state.loc && !(ISLANDS[d].lock && ISLANDS[d].lock.hidden && islandLock(d))).map(d => ({ dest: d, name: ISLANDS[d].name, h: seaHours(state.loc, d), why: islandLock(d) }));
}
// Sailing is a voyage in two legs. Most voyages (TRAVEL.eventChance) deal a sea hand between them; you arrive once it is resolved.
function sail(dest) {
  if (!state.aboard || state.voyage || state.mode !== "explore" || !state.loc || !ISLANDS[dest] || dest === state.loc || islandLock(dest)) return false;
  const total = seaHours(state.loc, dest), first = Math.max(1, Math.floor(total / 2));
  log(prose(SHIP.cast).replace("[from]", ISLANDS[state.loc].name).replace("[to]", ISLANDS[dest].name));
  advance(first); state.turnCount++;
  state.voyage = { from: state.loc, dest, rest: total - first, stage: 0 }; state.loc = null; state.hand = null; state.noAmbush = false;
  if (rand() >= TRAVEL.eventChance) state.voyage.stage = 1;
  curHand();   // settles an uneventful voyage straight away
  return true;
}
function finishVoyage() {
  const v = state.voyage; if (!v) return;
  advance(v.rest); state.voyage = null; state.hand = null; moveTo(v.dest, true);
}
function moveTo(dest, aboard) {
  state.loc = dest; state.area = ISLANDS[dest].dock || Object.keys(ISLANDS[dest].areas)[0]; state.aboard = !!aboard; state.hand = null; state.turnCount++; state.noAmbush = false;
  log(prose(ISLANDS[dest].arrive, { id: "arrive:" + dest }));
  Object.keys(state.thieves || {}).forEach(k => {
    const th = state.thieves[k];
    if (rand() < 0.4) th.loc = pickThiefLoc();
    if (th.loc === dest) { th.seen++; state.thiefKey = k; log("*Across the way, someone is wearing your old body, and doesn't seem to have noticed you yet.*"); }
  });
}
function islandNotes() { return Object.keys(NOTES).filter(f => state.flags[f] && NOTES[f].at === state.loc).map(f => NOTES[f].text); }
function eventBadges(id) {   // what a card promises, read off its data (shown on the card face)
  const e = EVENTS[id], out = [], s = JSON.stringify([e.choices || [], e.fx || []]);
  const checks = []; (e.choices || []).forEach(c => { if (c.check && checks.indexOf(c.check.stat) < 0) checks.push(c.check.stat); });
  checks.forEach(st => out.push(STAT_NAMES[st] + " check"));
  if (/"k":"combat"/.test(s)) out.push("Fight"); if (/"k":"(tf|pressure)"/.test(s)) out.push("Transformation"); if (/"k":"corr"/.test(s)) out.push("Corruption");
  return out;
}

// ---------------------------------------------------------------- relieve (out-of-combat lust relief): lust only, never corruption
function relieveText(c) {
  c = c || state.player; const d = derive(c), b = c.body, R = RELIEVE, pick = a => a[randInt(a.length)];
  const sp = PARTS.genitals[c.parts.genitals].species, parts = [(!state.aboard && R.where[state.loc]) || R.where.sea];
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
function relieveWhy(c) {   // why you cannot masturbate right now (null if you can): needs MASTURBATE_MIN_PCT of max Lust
  const need = Math.ceil(maxLust(c) * MASTURBATE_MIN_PCT); if (c.lust >= need) return null;
  const g = PARTS.genitals[c.parts.genitals];
  return `(placeholder: your ${g ? g.name : "body"} is not interested yet. Lust ${Math.round(c.lust)} of ${maxLust(c)}, you need ${need}.)`;
}
function doRelieve() {
  if (!state || state.mode !== "explore" || ((state.loc || state.voyage) && inAmbush()) || relieveWhy(state.player)) return false;
  const p = state.player, before = p.lust, corr = p.corruption;
  log(relieveText(p));
  p.lust = before >= 15 ? before - RELIEVE.RELIEF : 0;
  addMental(2);
  state.turnCount++; advance(1); state.hand = null;
  log(`*Lust ${Math.round(before)} → ${Math.round(p.lust)}. Mental +2.*`);
  if (p.corruption !== corr) throw new Error("relieve must never change corruption");
  return true;
}

// engine init: runs once, after every engine file has loaded (world.js is the last one in the build)
buildEnemyDecks();
