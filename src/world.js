// ---------------------------------------------------------------- src/world.js: islands, areas, the event hand, the ship, travel, relief

// ---------------------------------------------------------------- islands, areas, time and the EVENT HAND
function checkReqs(reqs) { for (const r of (reqs || [])) if (!checkCond(r.cond)) return r.why; return null; }
// Why you cannot sail to an island (null = you can): its discovery lock, then range tier (core upgrades), travel mode, and extra access requirements. Fields: docs/FORMATS.md "Islands and zones".
const rangeNow = () => { let n = 0; while (n < RANGE_FLAGS.length && state.flags[RANGE_FLAGS[n]]) n++; return n; };
function islandLock(id) {
  const I = ISLANDS[id], L = I.lock; if (L && !checkCond(L.cond)) return L.why;
  if ((I.range || 0) > rangeNow()) return I.rangeWhy || RANGE_WHY;
  if (I.travel === "plane" && !state.flags.sea_plane) return PLANE_WHY;
  return checkReqs(I.access);
}
const RARITY_W = { common: 2, local: 3, timed: 4, unique: 3 };
const RARITY_LABEL = { common: "Common", local: "Local", timed: "Timed", unique: "Unique", fixed: "Daily", ambush: "Trouble" };
const EVENT_HAND_SIZE = 3;
// an event tied to an NPC (event field npc) is not dealt while that NPC is away (npcWhere "away": a schedule away entry, or fx npcAway)
const meetDone = e => !!(e.meets && (npcUnlocked(e.meets) || npcLost(e.meets)));   // a meet event (field meets: <npc>) stops once they are unlocked or lost
const atIsle = (e, loc) => [].concat(e.at).includes(loc);   // event `at` is an island id or a list of them
const atArea = (e, area) => !e.area || [].concat(e.area).includes(area);   // event `area` is a zone id or a list of them
const npcGone = e => !!(e.npc && npcDef(e.npc) && npcWhere(e.npc) === "away");
function eventEligible(id) {
  const e = EVENTS[id], sea = e.at === "sea"; if (e.at === "sentence") return false; if (meetDone(e)) return false;   // sentence cards are only dealt while you serve one (drawHand)
  if (sea !== !!state.voyage) return false;   // sea events (and only they) are dealt while you are sailing
  if ((e.r === "unique" || e.once) && state.flags["done_" + id]) return false;
  if (e.weather && ![].concat(e.weather).includes(weatherNow())) return false;
  if (sea) { if (e.route && !e.route.every(r => r === state.voyage.from || r === state.voyage.dest)) return false; }   // route: every island listed is an end of this voyage
  else if (e.r !== "common") { if (!atIsle(e, state.loc)) return false; if (!atArea(e, state.area)) return false; }
  if (e.time && e.time.indexOf(todNow()) < 0) return false;
  if (e.cooldown && state.dealt[id] != null && state.clock - state.dealt[id] < e.cooldown) return false;   // cooldown N: not dealt again within N hours of being dealt
  return !npcGone(e) && checkCond(e.cond);
}
// ---- ashore cards persist. Each area keeps its own random cards (state.areaCards["island:area"] = { cards: [{ id, until }], rolled }).
// Every in-game hour each area rolls its drawChance to add one card, up to its cap; a card stays EVENT_LASTS hours (event.lasts overrides).
// Areas roll lazily: when you look at one, the hours since its last roll are rolled one by one (at most CARD_CATCHUP of them).
// Fixed cards (r: "fixed", hours: { from, to }, optional days and cond) are simply there in that window every day; picking one hides it until the next day's window.
function eventEligibleAt(id, loc, area, hr, roll) {   // a random (non-fixed) ashore card at this place and hour; roll: also respect cooldowns
  const e = EVENTS[id]; if (e.at === "sentence" || e.r === "fixed" || meetDone(e)) return false;   // sentence cards (st_*, pr_*) are only dealt by drawHand while you serve one
  const seaLoc = !!(ISLANDS[loc] && ISLANDS[loc].sea);   // the open-sea zones deal ONLY at: "sea" events (cond { waters } picks the tier, area: <zone> a single zone; route events are voyage-only); everywhere else deals none
  if ((e.at === "sea") !== seaLoc || (seaLoc && e.route)) return false;
  if ((e.r === "unique" || e.once) && state.flags["done_" + id]) return false;   // once: true drops any event after it has been picked once (unique does the same for the rarity)
  if (e.weather && ![].concat(e.weather).includes(weatherAt(loc, hr))) return false;
  if (e.r !== "common") { if (!atIsle(e, loc)) return false; if (!atArea(e, area)) return false; }
  if (e.time && e.time.indexOf(todOf(((hr % 24) + 24) % 24)) < 0) return false;
  if (roll && e.cooldown && state.dealt[id] != null && hr - state.dealt[id] < e.cooldown) return false;
  return !npcGone(e) && checkCond(e.cond);
}
const eventW = id => { const e = EVENTS[id]; let w = e.w || RARITY_W[e.r]; (e.boost || []).forEach(b => { if (checkCond(b.cond)) w *= b.mult; }); return w; };   // boost: [{ cond, mult }] makes a card likelier (or, below 1, rarer) while its cond holds
const areaCfg = (loc, area) => { const A = ISLANDS[loc].areas[area] || {}; return { chance: Math.min(0.9, (A.drawChance == null ? DRAW_CHANCE : A.drawChance) * DRAW_MULT), cap: A.cap == null ? CARD_CAP : A.cap }; };
function rollArea(loc, area) {
  const key = loc + ":" + area, cfg = areaCfg(loc, area);
  const fresh = !state.areaCards[key], rec = state.areaCards[key] || (state.areaCards[key] = { cards: [], rolled: state.clock - EVENT_LASTS });   // a new place starts as if it had been rolling for a while
  for (let hr = Math.max(rec.rolled + 1, state.clock - CARD_CATCHUP + 1); hr <= state.clock; hr++) {
    rec.cards = rec.cards.filter(c => c.until > hr);
    if (rec.cards.length >= cfg.cap || !(rand() < (rec.cards.length ? cfg.chance : Math.min(0.9, cfg.chance * CARD_PITY)))) continue;
    const pool = Object.keys(EVENTS).filter(id => !rec.cards.some(c => c.id === id) && eventEligibleAt(id, loc, area, hr, true)).map(id => ({ id, w: eventW(id) }));
    if (!pool.length) continue;
    const x = weightedPick(pool); rec.cards.push({ id: x.id, until: hr + (EVENTS[x.id].lasts || EVENT_LASTS) }); if (EVENTS[x.id].cooldown) state.dealt[x.id] = hr;
  }
  rec.rolled = Math.max(rec.rolled, state.clock); rec.cards = rec.cards.filter(c => c.until > state.clock);
  if (fresh && !rec.cards.length) {   // a place you have never looked at opens with up to OPEN_CARDS cards (any that are eligible)
    for (let n = 0; n < OPEN_CARDS; n++) { const pool = Object.keys(EVENTS).filter(id => !rec.cards.some(c => c.id === id) && eventEligibleAt(id, loc, area, state.clock, true)).map(id => ({ id, w: eventW(id) }));
      if (!pool.length) break; const x = weightedPick(pool); rec.cards.push({ id: x.id, until: state.clock + (EVENTS[x.id].lasts || EVENT_LASTS) }); if (EVENTS[x.id].cooldown) state.dealt[x.id] = state.clock; } }
  return rec;
}
const weekdayOf = day => WEEKDAYS[(START_WEEKDAY + day - 1) % 7];
function fixedWindowDay(e) {   // the day whose window is open now (a window past midnight belongs to the day it opened), or null
  const h = hourNow(), { from, to } = e.hours, wrap = to <= from;
  const open = wrap ? (h >= from || h < to) : (h >= from && h < to); if (!open) return null;
  return wrap && h < to ? dayNow() - 1 : dayNow();
}
function fixedCards(loc, area) {
  return Object.keys(EVENTS).filter(id => { const e = EVENTS[id]; if (e.r !== "fixed" || e.at !== loc || !atArea(e, area) || meetDone(e)) return false;
    const d = fixedWindowDay(e); if (d == null || state.fixedTaken[id] === d) return false;
    if (e.days && e.days.indexOf(weekdayOf(d)) < 0) return false;
    if ((e.unique || e.once) && state.flags["done_" + id]) return false;
    if (e.weather && ![].concat(e.weather).includes(weatherNow())) return false;
    return !npcGone(e) && checkCond(e.cond); });
}
function liveHand() {   // what is on the table here now: fixed cards first, then the area's random cards still eligible
  const rec = rollArea(state.loc, state.area), fx = fixedCards(state.loc, state.area);
  const rnd = rec.cards.filter(c => eventEligibleAt(c.id, state.loc, state.area, state.clock, false));
  return { kind: "events", live: true, cards: fx.concat(rnd.map(c => c.id)), left: fx.map(id => null).concat(rnd.map(c => c.until - state.clock)) };
}
function makeAmbushBody(enemy, variantId) { return makeFoeBody(enemy, variantId); }
// draw: in an ambush spot the roll may replace the WHOLE hand with one red Fight card (plus an escape card only if you qualify)
function drawHand() {
  if (state.sentence) {   // serving a sentence: the hand comes from that sentence's cards (events with at: "sentence", sentence: <kind>), never an ambush
    const pool = Object.keys(EVENTS).filter(id => EVENTS[id].at === "sentence" && EVENTS[id].sentence === state.sentence.kind && checkCond(EVENTS[id].cond)), cards = [];
    while (cards.length < EVENT_HAND_SIZE && pool.length) cards.push(pool.splice(randInt(pool.length), 1)[0]);
    return dh({ kind: "events", cards });
  }
  { const pc = patrolChance(); if (pc && rand() < pc) return dh({ kind: "ambush", enemy: "crown_patrol", body: makeAmbushBody("crown_patrol"), escape: PATROL_ESCAPE }); }
  let area;
  if (state.voyage) area = SEA;
  else { const I = ISLANDS[state.loc]; if (!I.areas[state.area]) state.area = I.dock || Object.keys(I.areas)[0]; area = I.areas[state.area]; }
  const A = area.ambush;
  const ambushOk = x => checkCond(x.cond) && !(x.cooldown && state.ambushAt && state.ambushAt[x.enemy] != null && state.clock - state.ambushAt[x.enemy] < x.cooldown);   // cooldown: hours before this foe can roam in again
  // evenSafe: true on a list entry: while the place's own encounter chance is 0 (safe), only such entries can ambush, at EVEN_SAFE_CHANCE (their own cond still applies, e.g. night).
  const evenOnly = !!(A && ambushChance(area) <= 0 && (A.list || []).some(x => x.evenSafe && ambushOk(x)));
  if (A && !state.noAmbush && (evenOnly ? rand() < EVEN_SAFE_CHANCE : rand() < ambushChance(area))) {
    const list = A.list.filter(x => ambushOk(x) && (!evenOnly || x.evenSafe));
    if (list.length) {
      const pick = weightedPick(list); if (pick.cooldown) (state.ambushAt = state.ambushAt || {})[pick.enemy] = state.clock;
      return dh({ kind: "ambush", enemy: pick.enemy, body: makeAmbushBody(pick.enemy), escape: pick.escape && checkCond(pick.escape.cond) ? pick.escape : null });
    }
  }
  state.noAmbush = false;
  if (!state.voyage) return dh({ kind: "events", live: true });   // ashore: the cards themselves live in state.areaCards (liveHand)
  const pool = Object.keys(EVENTS).filter(eventEligible).map(id => ({ id, w: eventW(id) })), cards = [];
  while (cards.length < EVENT_HAND_SIZE && pool.length) { const x = weightedPick(pool); cards.push(x.id); pool.splice(pool.indexOf(x), 1); }
  if (cards.length < EVENT_HAND_SIZE) {   // thin deck: repeatable cards may appear twice in one hand (uniques never do)
    const rep = Object.keys(EVENTS).filter(id => eventEligible(id) && EVENTS[id].r !== "unique" && !EVENTS[id].cooldown);
    while (cards.length < EVENT_HAND_SIZE && rep.length) cards.push(rep[randInt(rep.length)]);
  }
  cards.forEach(id => { if (EVENTS[id].cooldown) state.dealt[id] = state.clock; });
  return dh({ kind: "events", cards });
}
function dh(h) { if (!(state.delveBack && h && h.kind === "ambush")) state.delveBack = false; return (state.hand = h);
}
// What you see: while sailing, a sea hand (or, once the event is over, you arrive); aboard at a dock, the ship screen; otherwise the island hand.
function curHand() {
  if (!state || state.mode !== "explore") return null;
  if (sentenceDone()) return curHand();
  if (state.pregDue && state.pregDue.length && firePregDue()) return curHand();   // a pregnancy ran its course (placeholder scene preg_birth / preg_lay)
  if (state.voyage) {
    if (state.voyage.stage >= 1) { finishVoyage(); return curHand(); }
    if (!state.hand) drawHand(); return state.hand;
  }
  if (!state.loc) return null;
  if (state.aboard) return { kind: "ship" };
  if (!state.hand) drawHand(); return state.hand.live ? liveHand() : state.hand;
}
const inAmbush = () => { const h = curHand(); return !!h && h.kind === "ambush"; };
const ashore = () => { const h = curHand(); return h && h.kind === "events" && !state.voyage && !state.sentence ? h : null; };   // serving a sentence: no walking, services, talks or boarding
function pickEvent(i) {
  const h = curHand(); if (!h || h.kind !== "events") return false;
  const id = h.cards[i]; if (!id) return false;
  if (h.live) { if (EVENTS[id].r === "fixed") state.fixedTaken[id] = fixedWindowDay(EVENTS[id]);   // picking removes the card (a fixed one until tomorrow)
    else { const rec = state.areaCards[state.loc + ":" + state.area]; rec.cards.splice(rec.cards.findIndex(c => c.id === id), 1); } }
  state.hand = null; state.turnCount++; advance(EVENTS[id].h || 1);
  if (state.voyage) state.voyage.stage = 1;
  if (EVENTS[id].r === "unique" || EVENTS[id].unique || EVENTS[id].once) state.flags["done_" + id] = true;
  delveMark(id);   // delve zones: the event counts as a step once it is fully over
  state.flags["seen_" + id] = true;   // every picked event leaves seen_<id> (cond flag, or boost / cond on what you have seen)
  const ac = accostOf(); if (ac && EVENTS[id].r === "common" && SCENES[ac.scene] && rand() < ac.chance) { runScene(ac.scene); return true; }   // accost hook: a generic explore card here may turn into this scene
  runScene("ev_" + id); return true;
}
const accostOf = () => { const A = state.loc && ISLANDS[state.loc].areas[state.area], x = A && A.accost; return x && (!x.cond || checkCond(x.cond)) ? x : null; };   // area.accost: { chance, scene, cond? }
function fightAmbush() {
  const h = curHand(); if (!h || h.kind !== "ambush") return false;
  state.hand = null; state.noAmbush = true; state.turnCount++; advance(1); if (state.voyage) state.voyage.stage = 1; if (!state.delveBack) delveMark(null); startCombat(h.enemy, { body: h.body }); return true;
}
function escapeAmbush() {
  const h = curHand(); if (!h || h.kind !== "ambush" || !h.escape) return false;
  const esc = h.escape; state.hand = null; state.noAmbush = true; state.turnCount++; advance(esc.h || 1); if (state.voyage) state.voyage.stage = 1;
  if (esc.check && !rollCheck(esc.check.stat, esc.check.dc).pass) { log("*" + prose(esc.fail || "[placeholder: they were quicker than you.]") + "*"); startCombat(h.enemy, { body: h.body }); return true; }   // failed: the fight starts
  if (!state.delveBack) delveMark(null); runScene("escape"); applyFx(esc.fx || [], "choice"); return true;
}
function rest() {   // wait: costs hours and heals a little; the hours roll new cards like any others (not at sea, not aboard)
  if (!ashore()) return false;
  state.hand = null; state.turnCount++; advance(REST_HOURS); runScene("rest"); quietLine(); return true;
}
const REST_HOURS = 2;
function waitHour() {   // the card view's corner button: let an hour pass (new cards may turn up); no healing, no scene
  const h0 = curHand(); if (!(h0 && h0.kind === "events" && !state.voyage)) return false;
  state.hand = null; state.turnCount++; advance(1); logSys("*You wait an hour.*"); quietLine(); return true;
}
// ---------------------------------------------------------------- delve: zone depth (zone field delve: { max, labels, retreat, lockExit, noAdvance, deeperText, shallowerText, retreatText })
// state.depth: 0 = entrance .. delve.max = deepest. state.delveStep: an explore step (event card or ambush) still under way: { loc, area, ev, moved }.
// A step is settled by delveSettle() (called by render before drawing) once you are back in free explore: if you are still in the same delve zone, depth rises by 1.
const curArea = () => (state && state.loc && ISLANDS[state.loc] && ISLANDS[state.loc].areas[state.area]) || null;
const delveHere = () => { const A = curArea(); return A && A.delve && !state.voyage && !state.aboard ? A.delve : null; };
const delveLabel = (D, d) => (D.labels && D.labels[d]) || (d === 0 ? "Entrance" : "Depth " + d);
function delveText() {   // the depth tag for the location headers, e.g. "Deep Bog (2/3)"; "" outside a delve
  const D = delveHere(); if (!D) return ""; const d = Math.min(state.depth || 0, D.max); return delveLabel(D, d) + " (" + d + "/" + D.max + ")";
}
const delveInterior = (loc, id) => { const A = ISLANDS[loc] && ISLANDS[loc].areas[id]; return A && A.inDelve ? [].concat(A.inDelve) : null; };   // inDelve: "<delve zone>" | [..]: a place inside that delve (Ren's House in the swamp)
function delveMove(loc, from, toLoc, to) {   // walking between zones: depth survives only between a delve and its interiors
  const fi = delveInterior(loc, from) || [], ti = delveInterior(loc, to) || [];
  const keep = loc === toLoc && (ti.includes(from) || fi.includes(to) || fi.some(z => ti.includes(z)));
  if (!keep) state.depth = 0; state.delveStep = null; state.delveBack = false;
}
function delveMark(ev) {   // an event card (ev id) or an ambush fight / escape (null) begins
  const D = delveHere(); state.delveBack = false; if (!D) { state.delveStep = null; return; }
  if (ev && [].concat(D.noAdvance || []).includes(ev)) return;   // noAdvance: [event ids] that are not a step (a card you can sit on, a shop)
  state.delveStep = { loc: state.loc, area: state.area, ev: ev || null };
}
function delveSettle() {
  if (!state) return;
  const A0 = curArea();   // depth only means something inside a delve or one of its interiors
  if (state.depth && !(A0 && (A0.delve || A0.inDelve))) state.depth = 0;
  const S = state.delveStep; if (!S) return;
  if (state.mode === "end") { state.delveStep = null; return; }
  if (state.mode !== "explore" || state.scene || state.combat || state.talk || state.sentence) return;   // still in the event, the fight or its aftermath
  state.delveStep = null;
  const D = delveHere(); if (!D || state.loc !== S.loc || state.area !== S.area) return;   // carried off, or moved on: nothing to log
  if (S.moved) return;   // the event moved depth itself
  if ((state.depth || 0) >= D.max) return;
  state.depth = (state.depth || 0) + 1;
  log("*" + prose(D.deeperText || ("You find yourself having wandered deeper into the " + curArea().name.toLowerCase() + ".")) + "*");
}
const delveHeld = () => { const D = delveHere(); return !!D && (state.depth || 0) > 0 && !!(D.retreat || D.lockExit); };
function delveHeldOptions() {   // deep in: the interiors of this delve stay reachable; with retreat, one step back
  const D = delveHere(), I = ISLANDS[state.loc], out = [];
  if (D.retreat) out.push({ back: true, name: delveLabel(D, state.depth - 1), text: D.retreatText || (state.depth - 1 === 0 ? "Head back toward the entrance" : "Head back toward the " + delveLabel(D, state.depth - 1).toLowerCase()), h: 1 });
  Object.keys(I.areas).forEach(a => { const inside = delveInterior(state.loc, a); if (inside && inside.includes(state.area) && isFound(state.loc, a) && !(I.areas[a].lock && I.areas[a].lock.hidden && areaLock(a))) out.push({ id: a, name: I.areas[a].name, h: moveHours(null), why: areaLock(a), danger: dangerText(I.areas[a]) }); });
  return out;
}
function delveBack() {   // one step toward the entrance: 1h, then the zone rolls its ambush as usual (that ambush does not push you deeper again)
  if (!ashore() || !delveHeld()) return false; const D = delveHere(); if (!D.retreat) return false;
  state.hand = null; state.turnCount++; advance(1); state.noAmbush = false;
  state.depth = Math.max(0, (state.depth || 0) - 1);
  log("*" + prose(D.shallowerText || (state.depth === 0 ? "You work your way back to the entrance." : "You work your way back toward the " + delveLabel(D, state.depth).toLowerCase() + ".")) + "*");
  state.delveBack = true; return true;
}
function markFirstVisit(loc, area) { if (!loc || !area) return; state.firstVisitAt = state.firstVisitAt || {}; const k = loc + ":" + area; if (state.firstVisitAt[k] == null) state.firstVisitAt[k] = state.clock; }
function goArea(id) {
  if (!ashore()) return false;
  const I = ISLANDS[state.loc]; if (!I.areas[id] || id === state.area) return false;
  const opt = areaOptions().find(o => o.id === id); if (!opt || opt.why) return false;
  const fee = opt.air ? airFee(id) : 0; if (fee) { state.player.coin -= fee; log(`*You pay the pilot ${fee} coin.*`); }
  delveMove(state.loc, state.area, state.loc, id); state.area = id; state.hand = null; state.turnCount++; if (opt.h) advance(opt.h);
  if (opt.trek) { applyFx([{ k: "hp", n: -TREK.hp }], "auto"); logSys("*" + prose(TREK.text) + "*"); }   // trek hook (placeholder): a drain; later fewer choices
  const A = I.areas[id], key = state.loc + ":" + id, first = !(state.visited || {})[key];
  log(prose(first || !A.brief ? A.desc : A.brief, { id: "area:" + state.loc + ":" + id }));   // sub-areas: desc on the first visit (and Look around), brief after
  if (I.subAreas) { state.visited = state.visited || {}; state.visited[key] = true; }
  markFirstVisit(state.loc, id);
  firstXp(key, A.landmark ? "landmark" : "area"); bountyProgress();
  return true;
}
// Walking: an island with sub-areas follows each area's links (hours per link, locks with a reason); an old-style island reaches every area in 1 hour.
function areaOptions() {
  const I = ISLANDS[state.loc]; if (state.sentence) return [];
  if (delveHeld()) return delveHeldOptions();   // deep in a delve with retreat: only the way back (and interior links) until you reach depth 0
  if (!I.subAreas) return Object.keys(I.areas).filter(a => a !== state.area && isFound(state.loc, a)).map(a => ({ id: a, name: I.areas[a].name, h: moveHours(null), danger: dangerText(I.areas[a]) }));
  const cur = I.areas[state.area], L = cur.links || {}, M = cur.linkMeta || {}, hid = a => !!(I.areas[a].lock && I.areas[a].lock.hidden && areaLock(a));
  const own = Object.keys(L).filter(a => I.areas[a] && isFound(state.loc, a) && !hid(a)).map(a => { const trek = !!M[a];
    return { id: a, name: I.areas[a].name, h: trek ? trekHours(L[a]) : moveHours(L[a]), why: areaLock(a) || climbWhy(M[a]), danger: dangerText(I.areas[a]), trek }; });
  return own.concat(directTargets().filter(t => !own.some(o => o.id === t.id) && !hid(t.id)).map(t => { const fee = t.air ? airFee(t.id) : 0;
    return { id: t.id, name: I.areas[t.id].name, h: t.h, why: areaLock(t.id) || (fee > state.player.coin ? `You need ${fee} coin.` : null), danger: dangerText(I.areas[t.id]), direct: true, air: !!t.air, trek: !!t.trek }; }));   // links, then found landmarks (from a landmark: the dock and hubs), then air routes
}
// Local moves cost nothing unless the link sets hours; a "slow" body (heavy taur, or a part tagged slow) takes the link's hours or 1.
const moveHours = set => (set != null ? set : hasTag(state.player, "slow") ? 1 : 0);
const trekHours = set => { let h = set != null ? set : TREK.h; if (hasPlanFlag(state.player, "quadruped") && !hasTag(state.player, "slow")) h = Math.max(1, h - 1); return h; };   // a quadruped that is not slow covers a trek a little faster
const climbWhy = meta => (meta && meta.climb && hasPlanFlag(state.player, "noClimb") ? prose(US.noClimb) : null);
const areaLock = a => { const A = ISLANDS[state.loc].areas[a], L = A && A.lock; return L && !checkCond(L.cond) ? prose(L.why || "You cannot go there yet.") : null; };
// Only places where random encounters can actually happen are marked (an ambush list with a chance above 0); safe and rough get no label.
// danger: a level word ("safe" | "rough" | "dangerous") or { base, when: [{ cond, level }] } (the last matching `when` wins): the level sets the encounter chance unless the ambush gives its own.
const dangerLevel = A => { const d = A && A.danger; if (!d) return "safe"; if (typeof d === "string") return d; let lv = d.base || "safe"; (d.when || []).forEach(x => { if (checkCond(x.cond)) lv = x.level; }); return lv; };
const ambushChance = A => { if (!A || !A.ambush) return 0; let ch = A.ambush.chance != null ? A.ambush.chance : (DANGER[dangerLevel(A)] || DANGER.safe).chance; (A.ambush.chanceWhen || []).forEach(x => { if (checkCond(x.cond)) ch = x.chance; }); return ch; };   // chanceWhen: [{ cond, chance }]: the last matching entry replaces the chance (e.g. night rates)
const hasEncounters = A => !!(A && A.ambush && ambushChance(A) > 0 && (A.ambush.list || []).some(x => checkCond(x.cond)));
const dangerText = A => (hasEncounters(A) ? prose(A.dangerLabel || (dangerLevel(A) === "rough" ? DANGER.rough : DANGER.dangerous).label) : "");
const airFee = a => { const x = ISLANDS[state.loc].areas[a].air; return x && x.cost && !checkCond(x.free) ? x.cost : 0; };   // area.air: { h, cost, free: cond, cond }: a sea-plane / paid pilot route from anywhere on the island
const convName = cv => { const s = String(cv).replace(/_/g, " "); return s.charAt(0).toUpperCase() + s.slice(1); };   // a conversation with no label shows its key
function lookAround() {   // the area's full desc again, no time (any island)
  if (!ashore()) return false;
  log(prose(ISLANDS[state.loc].areas[state.area].desc)); return true;
}
const curServices = () => {   // Here: this area's list, plus island services marked everywhere (or pinned to this area)
  if (!state.loc) return [];
  const I = ISLANDS[state.loc], A = I && I.areas[state.area];
  const local = (A && A.services) || [], island = (I && I.services) || [];
  return local.concat(island.filter(s => s.everywhere || s.area === state.area));
};
function serviceActions() {
  if (!state.loc || state.sentence) return [];
  const I = ISLANDS[state.loc], out = [];
  curServices().forEach((s, i) => (s.area && s.area !== state.area) || (s.cond && !checkCond(s.cond)) ? null : out.push({ kind: "service", i, text: s.text, h: s.h || 1, why: checkReqs(s.reqs) }));
  npcsHere().forEach(n => talksWith(n).forEach(cv => { const C = DIALOGUE[n][cv]; out.push({ kind: "talk", npc: n, conv: cv, text: C.label ? prose(C.label, {}) : convName(cv), h: C.h == null ? TALK_HOURS : C.h, why: null }); }));
  if (exploreCandidates().length) out.push({ kind: "explore", text: US.explore, h: EXPLORE_HOURS, why: null });
  if (state.area === I.dock || I.sea) { if (!I.sea) out.push({ kind: "board", text: "Board your ship", h: 0, why: state.flags.ship_stolen ? US.shipStolen : null });   // open water: you are on your boat; sail from any zone
    if (!state.flags.ship_stolen) seaOptions().forEach(t => out.push({ kind: "voy", dest: t.dest, text: US.sailDirect(t.name, t.h), h: 0, why: t.why }));   // one click: cast off straight from the dock
    if (!I.sea && (state.flags.ship_stolen || leaveLock())) charterOptions().forEach(t => out.push({ kind: "charter", dest: t.dest, text: US.charterTo(t.name, t.cost), h: t.h, why: t.why })); }
  bountyAt().forEach(id => out.push({ kind: "hunt", key: "bounty:" + id, text: US.bountyConfront(bountyTitle(id)), h: 1, why: null }));   // a bounty target here (src/bounty.js): the same Confront list
  thiefAt(state.loc).forEach(th => out.push({ kind: "hunt", key: th.scenario, text: th.label ? (th.named ? `Confront ${th.wearsName}, ${th.label} in your old body` : `Confront ${th.label}, wearing your old body`) : th.named ? `Confront ${th.wearsName}, the ${ENEMIES[th.by].name} wearing your old body` : `Confront the ${ENEMIES[th.by].name} wearing your old body`, h: 1, why: null }));
  return out;
}
function doService(i) {
  if (!ashore()) return false;
  const s = curServices()[i]; if (!s || checkReqs(s.reqs) || (s.area && s.area !== state.area) || (s.cond && !checkCond(s.cond))) return false;
  state.hand = null; state.turnCount++; advance(s.h || 1); runScene(s.scene); return true;
}
function doHunt(key) {   // key: the scenario of the thief to confront (default: the first one on this island); "bounty:<id>": a bounty target
  if (key && String(key).startsWith("bounty:")) return ashore() ? confrontBounty(key.slice(7)) : false;
  const th = ashore() ? (key ? state.thieves[key] : thiefAt(state.loc)[0]) : null;
  if (!th || th.loc !== state.loc) return false;
  state.hand = null; advance(1); startCombat(th.by, { hunt: true, thiefKey: th.scenario }); return true;
}
// ---------------------------------------------------------------- the ship (a location: sleep, look at yourself, sail, future content)
function boardShip() {
  if (state.flags.ship_stolen) { log("*" + US.shipStolen + "*"); return false; }
  if (!ashore() || ISLANDS[state.loc].sea || state.area !== ISLANDS[state.loc].dock) return false;   // (open water: you are already on the boat)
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
// ---- open ocean (docs/WORLD.md "Open ocean"; WATERS in constants.js): the sea island's zones are the waters tiers. Boat only: a harbour sails out to its tier's zone, a zone sails to islands of its tier.
const tierOf = id => WATERS_ORDER.find(t => Array.isArray(WATERS[t].islands) && WATERS[t].islands.includes(id)) || WATERS_ORDER.find(t => WATERS[t].islands === "*") || null;
const zoneTier = zone => WATERS_ORDER.find(t => WATERS[t].zone === zone) || null;
const voyageWaters = (a, b, zoneT) => WATERS_ORDER.slice().reverse().find(t => [a, b].some(x => t === ((ISLANDS[x] && ISLANDS[x].sea) ? zoneT : tierOf(x)))) || null;   // the higher tier of the two ends
function watersNow() {   // the tier of the water you are on: a voyage's, or your sea zone's; null ashore
  if (!state) return null; if (state.voyage) return state.voyage.waters || voyageWaters(state.voyage.from, state.voyage.dest, null);
  const I = state.loc && ISLANDS[state.loc]; return I && I.sea ? zoneTier(state.area) : null;
}
const seaZoneLock = zone => { const L = ISLANDS.sea && ISLANDS.sea.areas[zone] && ISLANDS.sea.areas[zone].lock; return L && !checkCond(L.cond) ? prose(L.why || US.seaUpgradeWhy) : null; };
function sailOut() {   // a harbour to its waters tier's zone: a short trip, no voyage hand (the zone deals its own)
  const W = WATERS[tierOf(state.loc)], Z = W && ISLANDS.sea && ISLANDS.sea.areas[W.zone]; if (!Z || seaZoneLock(W.zone)) return false;
  log(prose(SHIP.cast).replace("[from]", ISLANDS[state.loc].name).replace("[to]", Z.name));
  advance(SEA_ENTER_H); state.turnCount++; moveTo("sea", false, W.zone); return true;
}
function seaOptions() {
  const here = ISLANDS[state.loc], vis = d => !(ISLANDS[d].lock && ISLANDS[d].lock.hidden && islandLock(d));
  if (here && here.sea) { const t = zoneTier(state.area);   // open water: the islands of this zone's tier
    return Object.keys(ISLANDS).filter(d => !ISLANDS[d].sea && tierOf(d) === t && vis(d)).map(d => ({ dest: d, name: ISLANDS[d].name, h: seaHours("sea", d), why: leaveLock() || islandLock(d) })); }
  const out = Object.keys(ISLANDS).filter(d => d !== state.loc && !ISLANDS[d].sea && vis(d)).map(d => ({ dest: d, name: ISLANDS[d].name, h: seaHours(state.loc, d), why: leaveLock() || islandLock(d) }));
  const Wt = WATERS[tierOf(state.loc)]; if (Wt && ISLANDS.sea && ISLANDS.sea.areas[Wt.zone]) out.push({ dest: "sea", name: US.seaOut(ISLANDS.sea.areas[Wt.zone].name), h: SEA_ENTER_H, why: leaveLock() || seaZoneLock(Wt.zone) });   // out to the open water of your harbour's tier
  return out;
}
// Sailing is a voyage in two legs. Most voyages (TRAVEL.eventChance) deal a sea hand between them; you arrive once it is resolved.
// A curse with noLeave: "<island>" (Herd-Bound) keeps you from sailing away from that island.
function leaveLock() { if (state.flags.ship_impounded) return US.impounded; return curseLeaveLock(); }
function curseLeaveLock() { const p = state.player, id = (p.curses || []).find(k => CURSES[k] && CURSES[k].noLeave && CURSES[k].noLeave === state.loc); if (id) feel(p, id); return id ? CURSES[id].noLeaveWhy || "Something keeps you here." : null; }
function sail(dest) {
  if (!state.aboard || state.voyage || state.mode !== "explore" || !state.loc || !ISLANDS[dest] || dest === state.loc || leaveLock() || state.flags.ship_stolen) return false;
  if (ISLANDS[dest].sea) return sailOut();   // dest "sea": out to your harbour's waters
  if (islandLock(dest) || (ISLANDS[state.loc].sea && tierOf(dest) !== zoneTier(state.area))) return false;   // from open water only to islands of that tier
  log(prose(SHIP.cast).replace("[from]", ISLANDS[state.loc].name).replace("[to]", ISLANDS[dest].name));
  return startVoyage(dest, false);
}
// ---- chartering: passage on someone else's boat from any dock, ship or no ship (stolen, impounded). Pay, wait CHARTER_WAIT_H, then a normal voyage;
// you arrive on the dock, not aboard.
const charterCost = dest => CHARTER_BASE + CHARTER_PER_H * seaHours(state.loc, dest);
function charterOptions() {
  if (!state.loc || ISLANDS[state.loc].sea) return [];
  return Object.keys(ISLANDS).filter(d => d !== state.loc && !ISLANDS[d].sea && !ISLANDS[d].noCharter && !(ISLANDS[d].lock && ISLANDS[d].lock.hidden && islandLock(d))).map(d => { const cost = charterCost(d);
    return { dest: d, name: ISLANDS[d].name, cost, h: CHARTER_WAIT_H + seaHours(state.loc, d), why: islandLock(d) || curseLeaveLock() || (state.player.coin < cost ? US.charterPoor : null) }; });
}
function charter(dest) {
  if (!ashore() || state.area !== ISLANDS[state.loc].dock || !ISLANDS[dest] || dest === state.loc) return false;
  const t = charterOptions().find(x => x.dest === dest); if (!t || t.why) return false;
  state.player.coin -= t.cost; log("*" + US.charterBooked(t.name) + "*");
  advance(CHARTER_WAIT_H); return startVoyage(dest, true);
}
function startVoyage(dest, chartered) {
  const total = seaHours(state.loc, dest), first = Math.max(1, Math.floor(total / 2)), wt = voyageWaters(state.loc, dest, zoneTier(state.area));
  advance(first); state.turnCount++;
  state.voyage = { from: state.loc, dest, rest: total - first, stage: 0, charter: !!chartered, waters: wt }; state.loc = null; state.hand = null; state.noAmbush = false; state.aboard = false;
  if (rand() >= TRAVEL.eventChance) state.voyage.stage = 1;
  curHand();   // settles an uneventful voyage straight away
  return true;
}
function finishVoyage() {
  const v = state.voyage; if (!v) return;
  advance(v.rest); state.voyage = null; state.hand = null; moveTo(v.dest, !v.charter && !AUTO_LAND);
}
function quickSail(dest) {   // sail from the dock without boarding first
  if (!ashore() || (state.area !== ISLANDS[state.loc].dock && !ISLANDS[state.loc].sea) || state.flags.ship_stolen) return false;   // open water: sail from any zone
  state.aboard = true; if (sail(dest)) return true; state.aboard = false; return false;
}
function moveTo(dest, aboard, area) {   // area: a zone to land in (open water), else the island's dock
  state.depth = 0; state.delveStep = null;   // a new island (or arrival) starts at the entrance
  state.loc = dest; state.area = (area && ISLANDS[dest].areas[area] ? area : null) || ISLANDS[dest].dock || Object.keys(ISLANDS[dest].areas)[0]; state.aboard = !!aboard; state.hand = null; state.turnCount++; state.noAmbush = false;
  markFirstVisit(dest, state.area);
  log(prose(ISLANDS[dest].arrive, { id: "arrive:" + dest })); firstXp(dest, "island");
  Object.keys(state.thieves || {}).forEach(k => {
    const th = state.thieves[k];
    if (ISLANDS[dest].sea) return;   // open water: nobody to meet
    if (rand() < 0.4) th.loc = pickThiefLoc();
    if (th.loc === dest) { th.seen++; state.thiefKey = k; log("*Across the way, someone is wearing your old body, and doesn't seem to have noticed you yet.*"); }
  });
  bountyProgress();   // a bounty lead may be right here
}
function islandNotes() { return Object.keys(NOTES).filter(f => state.flags[f] && NOTES[f].at === state.loc).map(f => NOTES[f].text); }
function eventBadges(id) {   // what a card promises, read off its data (shown on the card face)
  const e = EVENTS[id], out = [], s = JSON.stringify([e.choices || [], e.fx || []]);
  const checks = []; (e.choices || []).forEach(c => { if (c.check && checks.indexOf(c.check.stat) < 0) checks.push(c.check.stat); });
  checks.forEach(st => out.push(STAT_NAMES[st] + " check"));
  if (/"k":"combat"/.test(s)) out.push("Fight");
  if (dbgView()) { if (/"k":"(tf|pressure)"/.test(s)) out.push("Transformation"); if (/"k":"corr"/.test(s)) out.push("Corruption"); }   // content tags: Debug view only (heavy content shows as the warn colour)
  return out;
}

// ---------------------------------------------------------------- relieve (out-of-combat lust relief): lust only, never corruption
function relieveText(c) {
  c = c || state.player; const d = derive(c), R = RELIEVE, pick = a => a[randInt(a.length)], k = cockOf(c), P = pussyOf(c);
  // Flavour comes from the DOMINANT species (mainSpecies, by species score) when it has relieve lines, else from the organ's own species, else human. The lines must name body parts only through tags.
  const ms = mainSpecies(c), spOf = (kind, t) => { const s = (organDef(kind, t) || {}).species; return R[kind][ms] ? ms : R[kind][s] ? s : "human"; };
  const sp = k ? spOf("cock", k.type) : P ? spOf("pussy", P.type) : "human", psp = P ? spOf("pussy", P.type) : sp, parts = [(!state.aboard && R.where[state.loc]) || R.where.sea];
  const hasCock = d.tags.has("cock"), hasPussy = d.tags.has("pussy");
  if (!hasCock && !hasPussy) parts.push(R.nothing);
  if (hasCock) { parts.push(pick(R.cock[sp])); if (k.len >= 10) parts.push(R.extras.bigcock); else if (k.len < 5) parts.push(R.extras.smallcock); if (ballOf(c) >= 3.5) parts.push(R.extras.bigballs); }
  if (hasPussy) { parts.push(pick(R.pussy[psp])); if (P.depth >= 10) parts.push(R.extras.deeppussy); }
  if (d.tags.has("taur")) parts.push(hasCock ? R.extras.taur_cock : R.extras.taur_pussy);
  if (bustSize(c) >= 3) parts.push(R.extras.bust); else if (bustSize(c) === 0 && (hasCock || hasPussy)) parts.push(R.extras.flat);
  if (d.tags.has("tailed")) parts.push(R.extras.tail);
  if (d.tags.has("winged")) parts.push(R.extras.wings);
  if (hasCock) parts.push(R.climax.cock[sp] || R.climaxDefault.cock); if (hasPussy) parts.push(R.climax.pussy[psp] || R.climaxDefault.pussy);
  parts.push(pick(R.after));
  return prose(parts.join(" "), { c });
}
function relieveWhy(c) {   // why you cannot masturbate right now (null if you can): needs MASTURBATE_MIN_PCT of max Lust
  if (planOf(c) === "taur") return US.noRelieveTaur;   // a taur body cannot reach back there
  if (state.sentence) return US.noRelieveLocked;   // locked in the stocks or a cell: hands are not free
  { const bb = blockedBy(c, "relieve"); if (bb) return US.noRelieveWorn(bb); }   // a chastity device or curse (src/wear.js)
  if (c.reliefLockUntil && state.clock < c.reliefLockUntil) return US.noRelieveBody;   // a body trait (reliefLock) shut it off for a while
  const need = Math.ceil(maxLust(c) * MASTURBATE_MIN_PCT); if (c.lust >= need) return null;
  const g = cockOf(c) ? organName("cock", cockOf(c).type) : pussyOf(c) ? organName("pussy", pussyOf(c).type) : "";
  return US.noRelieveLust(g, Math.round(c.lust), maxLust(c), need);
}
function doRelieve() {
  if (!state || state.mode !== "explore" || ((state.loc || state.voyage) && inAmbush()) || relieveWhy(state.player)) return false;
  const p = state.player, before = p.lust, corr = p.corruption;
  log(relieveText(p));
  let drop = before >= 15 ? RELIEVE.RELIEF : before;
  const R = traitRule(p, "relief");   // a body trait may cap relief (Trixie: at most `max`, sometimes nothing, sometimes locked for `lockHours`)
  if (R) { const r = rand(); if (r < R.lock) { p.reliefLockUntil = state.clock + R.lockHours; drop = 0; log("*" + prose(R.lockText || US.reliefLocked) + "*"); }
    else if (r < R.lock + R.zero) { drop = 0; log("*" + prose(R.zeroText || US.reliefNothing) + "*"); } else drop = Math.min(drop, R.max); }
  p.lust = Math.max(0, before - drop);
  addMental(2);
  state.turnCount++; advance(1); state.hand = null;
  log(`*Lust ${Math.round(before)} → ${Math.round(p.lust)}. Will steadies.*`);
  onClimax(p, "relief");
  if (p.corruption !== corr) throw new Error("relieve must never change corruption");
  return true;
}

// engine init: runs once, after every engine file has loaded (world.js is the last one in the build)

// ---------------------------------------------------------------- BOUNTY (constants.js BOUNTY): per faction, on the body (c.bounty / c.wantedAs travel with it in a swap)
const bountyOf = (f, c) => (((c || state.player).bounty || {})[f || "crown"]) || 0;
// n adds coin, x multiplies (an escape doubles it). Every rise puts your CURRENT form on the poster.
function addBounty(f, n, x) {
  const p = state.player; f = f || "crown"; p.bounty = p.bounty || {}; p.wantedAs = p.wantedAs || {};
  const v = Math.max(0, Math.round(bountyOf(f) * (x || 1) + (n || 0)));
  if (!v) return clearBounty(f);
  if (v > bountyOf(f)) p.wantedAs[f] = raceLabel(p);
  p.bounty[f] = v;
}
function clearBounty(f) { const p = state.player; p.bounty = p.bounty || {}; p.wantedAs = p.wantedAs || {}; (f ? [f] : Object.keys(p.bounty)).forEach(k => { delete p.bounty[k]; delete p.wantedAs[k]; }); }
// Wanted: a bounty on this body, and you still look like the poster (a big enough TF and they walk right past you).
const isWanted = (f, c) => { c = c || state.player; f = f || "crown"; return bountyOf(f, c) > 0 && !!c.wantedAs && c.wantedAs[f] === raceLabel(c); };
const notorietyWord = n => (n >= 1000 ? US.notoriety[3] : n >= 500 ? US.notoriety[2] : n >= 200 ? US.notoriety[1] : US.notoriety[0]);
function patrolChance() {
  if (state.sentence || state.aboard && !state.voyage || !isWanted("crown")) return 0;
  if (!state.voyage && !(CROWN_PORTS.includes(state.loc) && hereUrban())) return 0;   // ashore: only in a town zone of a Crown port (the wilds get the bounty hunter instead)
  const b = bountyOf("crown"); return b < BOUNTY_PATROL.from ? 0 : Math.min(BOUNTY_PATROL.max, b * BOUNTY_PATROL.per) * (state.voyage ? BOUNTY_PATROL.sea : 1);
}
// escape.check { stat, dc }: always offered, rolled when taken; a failed roll logs escape.fail and starts the fight (an escape with no check is cond-gated and always works)
const PATROL_ESCAPE = { text: "[placeholder: keep your head down]", check: { stat: "grace", dc: 70 }, fail: "[placeholder: a marine spots you slinking off and shouts. He's on you before you reach the corner.]", h: 1, fx: [] };
// ---- sentences: a locked stretch of hours (prison, the Crown stocks). state.sentence = { kind, until, release, clear }: no walking, services, talks or sailing;
// the hand is that kind's cards; when the clock passes `until` the release scene runs (scene <kind>_release unless set).
function startSentence(kind, h, opts) {
  state.sentence = Object.assign({ kind, until: state.clock + h }, opts || {}); state.hand = null; state.aboard = false;
}
function sentenceDone() {
  const S = state.sentence; if (!S || state.clock < S.until || state.mode !== "explore") return false;
  state.hand = null; runScene(S.release || S.kind + "_release"); state.sentence = null; return true;   // the release text still sees the sentence (its convict)
}
function escapeSentence() {   // breaking out: the sentence ends now and the bounty on this body is multiplied
  const S = state.sentence; if (!S) return; state.sentence = null; state.hand = null; addBounty("crown", 0, ESCAPE_BOUNTY_X);
}
// Prison: you are taken to the Crown's cells in Port Perryn (wherever you lost). A big bounty also impounds your ship.
function goToPrison() {
  if (bountyOf("crown") >= BOUNTY_IMPOUND) state.flags.ship_impounded = true;
  state.voyage = null; state.loc = CROWN_PORTS[0]; state.area = ISLANDS[state.loc].dock; state.flags.been_in_prison = true;
  if (ISLANDS[EXILE.island] && bountyOf("crown") >= EXILE.bounty) { state.loc = EXILE.island; state.area = ISLANDS[EXILE.island].areas[EXILE.area] ? EXILE.area : ISLANDS[EXILE.island].dock; state.flags.exiled_glacea = true; state.flags.found_glacea = true; }   // a huge bounty: Glacea, not the stocks
  startSentence("prison", PRISON_HOURS);
}
// ---- the Crown stocks: two named convicts take turns in them (a different one each day), unless one has already walked off in your body.
const STOCKS_CONVICTS = ["convict_goblin", "convict_fennec", "convict_gnoll"];
// The stocks prisoner prose talks about: the one whose time you are serving, else today's.
const stocksCur = () => (state.sentence && state.sentence.convict) || stocksPrisoner() || (state.stocks && state.stocks.convict) || null;   // the scene right after you report or leave them still knows who it was
// Stints: from day STOCKS_FROM_DAY a random free convict is put in the stocks for STOCKS_STINT_H hours, then a random gap of STOCKS_GAP_DAYS days
// (seeded RNG, rolled as time passes: stocksTick from advance). state.stocks = { convict, until, done, nextAt }. done: you declined, reported or swapped this stint.
const stocksFree = () => STOCKS_CONVICTS.filter(id => !state.flags["stocks_swapped_" + id]);
function stocksTick() {
  if (!state || (state.sentence && state.sentence.kind === "stocks")) return;
  const S = state.stocks || (state.stocks = { convict: null, until: 0, done: false, nextAt: 0 });
  if (S.convict && state.clock >= S.until) { S.convict = null; S.done = false; S.nextAt = state.clock + 24 * (STOCKS_GAP_DAYS[0] + randInt(STOCKS_GAP_DAYS[1] - STOCKS_GAP_DAYS[0] + 1)); }
  if (!S.convict && dayNow() >= STOCKS_FROM_DAY && state.clock >= S.nextAt) { const free = stocksFree(); if (free.length) { S.convict = free[randInt(free.length)]; S.until = state.clock + STOCKS_STINT_H; S.done = false; } }
}
function stocksPrisoner() {
  const S = state && state.stocks; if (!S || !S.convict || S.done || state.clock >= S.until || state.flags["stocks_swapped_" + S.convict]) return null;
  return S.convict;
}
const stocksEndStint = () => { if (state.stocks) state.stocks.done = true; };   // leave / report / swap: this convict's card is gone for the rest of the stint
// Touch the sigil: a full body swap with the convict (scenario "stocks_<npc>"): you wear their body, carry their bounty and serve the rest of the sentence;
// they walk off in your body (with your bounty) as a thief you can hunt later. Hook flags: stocks_swapped_<npc>, <npc>_has_your_body.
function stocksSwap() {
  const id = stocksPrisoner(), D = id && NPCS[id]; if (!D) return false;
  const rec = npcBodyRec(id);   // her body is the convict's own (npc field body: form, numbers, torso, traits), with the enemy's moves and deck, and her name on it (bodyName) for the posters
  const key = "stocks_" + id; doSwap(D.enemy, { scenario: key, rec, about: id }); if (!state.thieves[key]) return false;   // swaps are off in the content settings
  // she leaves NOW, in your body (doSwap already sent her to another open island; none open yet: she is at sea, loc null, until moveTo re-rolls it)
  const th = state.thieves[key]; if (!th.loc) th.loc = null; th.leftAt = state.clock;
  state.thieves[key].npc = id; state.flags["stocks_swapped_" + id] = true; stocksEndStint(); state.flags[id + "_has_your_body"] = true;
  const p = state.player; p.bounty = { crown: STOCKS_BOUNTY }; p.wantedAs = { crown: raceLabel(p) }; p.bodyName = D.name;
  if (!state.flags.ship_stolen && rand() < SHIP_STEAL_CHANCE) { state.flags.ship_stolen = true; th.withShip = true; th.loc = null; log("*" + prose(US.shipTaken) + "*"); }   // off in your ship: at sea for now
  startSentence("stocks", STOCKS_HOURS, { convict: id }); return true;
}
// The ship comes back: you beat whoever took it (how "hunt"), or the Crown brings it in after a report (how "office").
function recoverShip(how) {
  if (!state.flags.ship_stolen) return false; delete state.flags.ship_stolen; state.shipRecoverAt = null;
  Object.values(state.thieves || {}).forEach(t => { if (t.withShip) { t.withShip = false; if (!t.loc) t.loc = pickThiefLoc(); } });
  log("*" + prose(how === "hunt" ? US.shipBackHunt : US.shipBackOffice) + "*"); return true;
}
