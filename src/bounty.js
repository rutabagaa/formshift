// ---------------------------------------------------------------- src/bounty.js: bounties (FS.bounty, content/bounties/). They wrap the thief hunt, no tracking system of their own.
// A contract (BOUNTIES[id], or a rolled one from FS.bountyPool): { target (npc or enemy id), targetName?, reward, issuer (faction id), side? (the target's faction), title?, poster, accept?, here?,
// leads: [ "island" | "island:zone" | { at, cond, hint, found } ], confront: "fight" (default) | "talk",
// outcomes: { turnin | bribe | release: { coin?, issuerRep?, sideRep?, text?, fx? } or false to take it off the list }, cond? }.
// State: state.bounties[id] = { state: "active" | "turnin" | "bribe" | "release" | "open" (dropped), lead (leads reached), losses, def? (a rolled contract, frozen on accept) }. No record = "open" (on the board).
// Leads: reaching lead i (you are at its place and its cond holds) logs its `found` and points you at the next one (`hint`); the LAST lead is where the target is. At that place a
// "Confront" option shows in the same list as a thief hunt (doHunt "bounty:<id>"): a fight (startCombat, a normal fight: a loss takes the normal loss / TF path) or a talk (scene bounty_talk).
// A win runs scene bounty_win_<id> if it exists, else bounty_win. Both offer the outcomes with fx bountyComplete. The generic scenes live in content/scenes/bounty.js.
// Random contracts (FS.bountyPool, content/bounties/): the board rolls a few open slots per pool every `refresh` days (defaults: BOUNTY_POOL_OPEN, BOUNTY_POOL_DAYS). Accepting one freezes the rolled
// def on state.bounties[id].def; the board then replaces the unaccepted slots on the next refresh. Same leads, confront, outcomes and tags as a hand-made contract.
const BOUNTY_DONE = ["turnin", "bribe", "release"];
const bountyDef = id => {   // a hand-made BOUNTIES[id], a rolled def frozen on the record, or a current board slot
  if (!id) return null;
  if (BOUNTIES[id]) return BOUNTIES[id];
  const r = ((state && state.bounties) || {})[id]; if (r && r.def) return r.def;
  const rolls = (state && state.bountyRolls) || {};
  for (const p of Object.keys(rolls)) { const s = (rolls[p].slots || []).find(x => x.id === id); if (s) return s.def; }
  return null;
};
const bountyRec = id => ((state && state.bounties) || {})[id] || null;
const bountyState = id => { const r = bountyRec(id); return r ? r.state : "open"; };
const bountyIs = (id, st) => bountyDef(id) && [].concat(st).some(x => x === bountyState(id) || (x === "done" && BOUNTY_DONE.includes(bountyState(id))));   // cond { bounty: { id, state } }: open | active | done | turnin | bribe | release
const bountyCur = () => (state && state.bountyCur && bountyDef(state.bountyCur) ? state.bountyCur : null);
const bountyLeads = B => (B.leads || []).map(L => (typeof L === "string" ? { at: L } : L));
const bountyTargetName = B => B.targetName || (NPCS[B.target] ? npcName(B.target) : (ENEMIES[B.target] || {}).name || B.target);
const bountyTitle = id => { const B = bountyDef(id); return B ? (B.title || bountyTargetName(B)) : ""; };
const placeOf = at => { const [loc, area] = String(at || "").split(":"); return { loc, area: area || null }; };
const bountyPlace = id => { const B = bountyDef(id), L = B ? bountyLeads(B) : [], x = L.length ? L[L.length - 1] : null; return x && x.at ? placeOf(x.at) : null; };   // where the target is: the last lead's place
const bountyOnBoard = id => !!BOUNTIES[id] || Object.keys((state && state.bountyRolls) || {}).some(p => ((state.bountyRolls[p].slots) || []).some(s => s.id === id));
const bountyListed = id => { const B = bountyDef(id); return !!(B && bountyState(id) === "open" && bountyOnBoard(id) && (!B.cond || checkCond(B.cond))); };
const bountyActive = () => Object.keys((state && state.bounties) || {}).filter(id => bountyDef(id) && state.bounties[id].state === "active");
const leadHere = L => { if (L.cond && !checkCond(L.cond)) return false; if (!L.at) return true; const p = placeOf(L.at); return state.loc === p.loc && !state.voyage && (!p.area || state.area === p.area); };
const bountyHint = id => { const r = bountyRec(id), B = bountyDef(id), L = B ? bountyLeads(B) : []; if (!r || r.state !== "active" || !B) return ""; return prose(r.lead < L.length ? (L[r.lead].hint || US.bountyLeadDefault) : (B.here || US.bountyHere)); };
function bountyProgress() {   // after you move or time passes: reach leads in order (several at once if they are the same place)
  if (!state || !state.bounties || state.voyage || !state.loc) return;
  bountyActive().forEach(id => { const r = state.bounties[id], B = bountyDef(id), L = bountyLeads(B);
    while (r.lead < L.length && leadHere(L[r.lead])) { const x = L[r.lead]; r.lead++; log("*" + prose(x.found || US.bountyLead(bountyTitle(id))) + (r.lead < L.length ? " " + bountyHint(id) : "") + "*"); } });
}
function bountyAccept(id) {
  id = id || bountyCur(); const B = bountyDef(id); if (!B || !bountyListed(id)) return false;
  if (bountyActive().length >= BOUNTY_MAX_ACTIVE) { log("*" + US.bountyFull + "*"); return false; }
  state.bounties = state.bounties || {}; const old = state.bounties[id];
  const rec = { state: "active", lead: 0, losses: old ? old.losses : 0, since: state.clock };
  if (!BOUNTIES[id]) rec.def = JSON.parse(JSON.stringify((old && old.def) || B));   // a rolled contract: freeze the rolled values
  state.bounties[id] = rec;
  log("*" + prose(B.accept || US.bountyAccepted(bountyTitle(id))) + " " + bountyHint(id) + "*");
  state.flags["bounty_" + id + "_accepted"] = true; bountyProgress(); return true;
}
function bountyAbandon(id) {
  id = id || bountyCur(); const r = bountyRec(id); if (!r || r.state !== "active") return false;
  const rec = { state: "open", lead: 0, losses: r.losses || 0 }; if (r.def) rec.def = r.def;
  state.bounties[id] = rec; log("*" + US.bountyAbandoned(bountyTitle(id)) + "*"); return true;
}
function bountyOutcomeDef(id, o) { const B = bountyDef(id); if (!B || !BOUNTY_OUTCOMES[o] || (B.outcomes && B.outcomes[o] === false)) return null; return Object.assign({}, BOUNTY_OUTCOMES[o], (B.outcomes && B.outcomes[o]) || {}); }
function bountyComplete(o, id) {   // fx { k: "bountyComplete", outcome: "turnin" | "bribe" | "release", id? }: pay out, move the reputation, close the contract
  id = id || bountyCur(); const B = bountyDef(id), r = bountyRec(id), D = bountyOutcomeDef(id, o); if (!B || !r || r.state !== "active" || !D) return false;
  const coin = D.coin != null ? D.coin : o === "turnin" ? B.reward || 0 : Math.round((B.reward || 0) * (D.coinPct || 0));
  if (coin) { state.player.coin += coin; log(US.bountyCoin(coin)); }
  const rep = (f, n) => { if (!f || !n) return; applyFx([{ k: "rep", f, n }], "auto"); log(US.bountyRepLine(FACTIONS[f] || f, n)); };
  rep(B.issuer, D.issuerRep); rep(B.side, D.sideRep);
  r.state = o; r.done = state.clock; state.flags["bounty_" + id + "_" + o] = true; state.flags["bounty_" + id + "_done"] = true;
  log("*" + prose(D.text || US.bountyDone[o]) + "*"); if (D.fx) applyFx(D.fx, "auto");
  return true;
}
// ---- the confrontation: the same list and the same doHunt as a thief; a fight is a normal fight against the target's own enemy and body.
const bountyAt = () => bountyActive().filter(id => { const r = state.bounties[id], B = bountyDef(id), p = bountyPlace(id); return B && p && r.lead >= bountyLeads(B).length && p.loc === state.loc && (!p.area || p.area === state.area); });
function bountyBody(B) { const n = NPCS[B.target]; return n ? npcBodyRec(B.target) : makeFoeBody(B.target); }
const bountyEnemy = B => (NPCS[B.target] ? NPCS[B.target].enemy : null) || (ENEMIES[B.target] ? B.target : "imp");
function bountyFight(id) {
  id = id || bountyCur(); const B = bountyDef(id); if (!B) return false;
  state.bountyCur = id; state.hand = null; startCombat(bountyEnemy(B), { body: bountyBody(B), bounty: id, lead: true }); return true;
}
function confrontBounty(id) {
  const B = bountyDef(id); if (!B || !bountyAt().includes(id)) return false;
  state.bountyCur = id; state.hand = null; state.turnCount++; advance(1);
  if (B.confront === "talk") { runScene(SCENES["bounty_talk_" + id] ? "bounty_talk_" + id : "bounty_talk"); return true; }
  return bountyFight(id);
}
const bountyWinScene = id => (SCENES["bounty_win_" + id] ? "bounty_win_" + id : "bounty_win");

// ---- random contracts (FS.bountyPool). The board (bountyBoardIds) refreshes each pool when its `until` day is reached.
const bountyPick = a => (!a ? "" : Array.isArray(a) ? (a.length ? a[randInt(a.length)] : "") : a);
const bountyFill = (s, ctx) => String(s || "").replace(/\{(place|name|title|reward|issuer)\}/g, (_, k) => (ctx[k] != null ? String(ctx[k]) : ""));
function bountyPlaceLabel(at) {
  const p = placeOf(at), I = ISLANDS[p.loc]; if (!I) return at || "";
  if (!p.area) return I.name; const A = I.areas[p.area]; return A ? (I.sea ? A.name : A.name + ", " + I.name) : I.name;
}
function bountyPlaceDanger(at) {
  const p = placeOf(at), A = p.area && ISLANDS[p.loc] && ISLANDS[p.loc].areas[p.area];
  return A ? dangerLevel(A) : "rough";
}
function bountyIslandsOf(tier) {
  const W = WATERS[tier]; if (!W) return [];
  if (W.islands !== "*") return W.islands.slice();
  return Object.keys(ISLANDS).filter(i => !ISLANDS[i].sea && !WATERS_ORDER.some(t => t !== tier && Array.isArray(WATERS[t].islands) && WATERS[t].islands.includes(i)));
}
function bountyZonesOf(isl, spec) {
  const I = ISLANDS[isl]; if (!I || I.sea || (typeof islandLock === "function" && islandLock(isl))) return [];
  return Object.keys(I.areas).filter(a => { const A = I.areas[a];
    if (spec && spec.kind && A.kind !== spec.kind) return false;
    if (typeof isFound === "function" && !isFound(isl, a)) return false;   // skip hidden landmarks and unfound places
    if (A.lock && A.lock.hidden) return false;
    return true; }).map(a => isl + ":" + a);
}
function bountyExpandZone(spec) {   // "island" | "island:zone" | { tier, kind? } | { island, kind? }
  if (typeof spec === "string") { const [loc, area] = spec.split(":"); return ISLANDS[loc] && (!area || ISLANDS[loc].areas[area]) ? [spec] : []; }
  const out = [];
  if (spec.tier && WATERS[spec.tier]) {
    const z = WATERS[spec.tier].zone; if (ISLANDS.sea && z && ISLANDS.sea.areas[z] && !seaZoneLock(z)) out.push("sea:" + z);
    bountyIslandsOf(spec.tier).forEach(isl => { bountyZonesOf(isl, spec).forEach(x => out.push(x)); });
  } else if (spec.island) bountyZonesOf(spec.island, spec).forEach(x => out.push(x));
  return out;
}
function bountyResolveTarget(t) {   // "orc" | { id | enemy | npc, names? } | { species, names, enemy? }
  if (typeof t === "string") return (NPCS[t] || ENEMIES[t]) ? { id: t, name: null } : null;
  const id = t.id || t.enemy || t.npc || (t.species && Object.keys(ENEMIES).find(e => ENEMIES[e].species === t.species)) || null;
  if (!id || !(NPCS[id] || ENEMIES[id])) return null;
  const names = t.names || t.namePool; const name = names && names.length ? names[randInt(names.length)] : null;
  return { id, name };
}
function bountyRollOne(poolId, used) {
  const P = BOUNTY_POOLS[poolId]; if (!P) return null;
  const opts = (P.targets || []).map(bountyResolveTarget).filter(t => t && !used.has(t.id));
  if (!opts.length) return null;
  const t = opts[randInt(opts.length)], name = t.name || (NPCS[t.id] ? NPCS[t.id].name : (ENEMIES[t.id] || {}).name || t.id);
  const zones = []; (P.leadZones || []).forEach(s => bountyExpandZone(s).forEach(z => { if (!zones.includes(z)) zones.push(z); }));
  if (!zones.length) return null;
  const nLead = Math.max(1, Math.min(zones.length, (P.leads && P.leads.max) || (P.leads && P.leads.min) || 2));
  const nMin = Math.max(1, Math.min(nLead, (P.leads && P.leads.min) || 1));
  const n = nMin + randInt(nLead - nMin + 1);
  const picked = []; const bag = zones.slice();
  while (picked.length < n && bag.length) picked.push(bag.splice(randInt(bag.length), 1)[0]);
  const last = picked[picked.length - 1], scale = (BOUNTY_DANGER_REWARD[bountyPlaceDanger(last)] || 1);
  const lo = (P.rewards && P.rewards.min) || 10, hi = (P.rewards && P.rewards.max) || lo;
  const reward = Math.max(1, Math.round((lo + randInt(Math.max(0, hi - lo) + 1)) * scale));
  const issuer = bountyPick(P.issuers) || "crown", side = P.side ? bountyPick([].concat(P.side)) : null;
  const title = bountyFill(bountyPick(P.title) || name, { name, reward, issuer: FACTIONS[issuer] || issuer, title: name, place: "" });
  const ctx = { name, title, reward, issuer: FACTIONS[issuer] || issuer, place: "" };
  const leads = picked.map(at => { const c = Object.assign({}, ctx, { place: bountyPlaceLabel(at) });
    return { at, hint: bountyFill(bountyPick(P.hint) || US.bountyLeadDefault, c), found: bountyFill(bountyPick(P.found) || US.bountyLead(title), c) }; });
  ctx.place = bountyPlaceLabel(last);
  const def = { target: t.id, targetName: t.name || null, title, reward, issuer, poster: bountyFill(bountyPick(P.poster) || "", ctx), accept: bountyFill(bountyPick(P.accept) || "", ctx), here: bountyFill(bountyPick(P.here) || US.bountyHere, ctx), leads, confront: P.confront || "fight", pool: poolId };
  if (side) def.side = side; if (P.outcomes) def.outcomes = P.outcomes; if (t.name) def.targetName = t.name;
  return def;
}
function bountyRefresh(poolId) {
  const P = BOUNTY_POOLS[poolId], day = dayNow(); if (!P || !state) return;
  state.bountyRolls = state.bountyRolls || {};
  const rec = state.bountyRolls[poolId], days = P.refresh || BOUNTY_POOL_DAYS;
  if (rec && rec.until > day) return;
  const used = new Set(bountyActive().map(id => (bountyDef(id) || {}).target).filter(Boolean));
  Object.keys(BOUNTIES).forEach(id => { if (bountyListed(id)) used.add(BOUNTIES[id].target); });   // don't roll a target a hand-made poster already offers
  const slots = [], n = P.open || BOUNTY_POOL_OPEN;
  for (let i = 0; i < n; i++) { const def = bountyRollOne(poolId, used); if (!def) break; used.add(def.target);
    state.bountySeq = (state.bountySeq || 0) + 1; slots.push({ id: "rnd_" + poolId + "_" + state.bountySeq, def }); }
  state.bountyRolls[poolId] = { until: day + days, slots };
}
function bountyBoardIds() {   // hand-made open contracts, then this board's rolled ones (refreshes pools first)
  Object.keys(BOUNTY_POOLS).forEach(bountyRefresh);
  const ids = Object.keys(BOUNTIES).filter(bountyListed);
  Object.keys(state.bountyRolls || {}).forEach(p => ((state.bountyRolls[p].slots) || []).forEach(s => { if (bountyListed(s.id) && !ids.includes(s.id)) ids.push(s.id); }));
  return ids;
}
// ---------------------------------------------------------------- bounty hunters (docs/WORLD.md "Bounties"): while you are wanted, a generated hunter may come for you
// in remote zones (event bounty_hunter, content/events/common/bounty_hunter.js). Enemy bounty_hunter: a random species from its `variants` (form), random sex,
// HP scaled by your Crown bounty (hpScale). fx { k: "hunter", act }: meet (roll the hunter: state.hunter), fight, pay (HUNTER.fee of your bounty, the bounty stays), gone.
const HUNTER = { fee: 0.4, feeMin: 20 }, URBAN_KINDS = ["town", "interior", "prison"];
const hereZone = () => (!state.voyage && state.loc && ISLANDS[state.loc] && ISLANDS[state.loc].areas[state.area]) || null;
const hereUrban = () => { const Z = hereZone(); return !!Z && (Z.urban != null ? !!Z.urban : URBAN_KINDS.includes(Z.kind)); };   // zone field urban wins, else its kind
const hereRemote = () => !!hereZone() && !hereUrban();
const hunterFee = () => Math.max(HUNTER.feeMin, Math.round(bountyOf("crown") * HUNTER.fee));
function hunterFx(f) {
  const D = ENEMIES.bounty_hunter;
  if (f.act === "meet") { const body = makeFoeBody("bounty_hunter"); state.hunter = { body }; if (D.meet) log(prose(D.meet, { c: body })); return; }
  const H = state.hunter; if (!H) return;
  if (f.act === "fight") { state.hunter = null; startCombat("bounty_hunter", { body: H.body, lead: true }); return; }
  if (f.act === "pay") { const n = hunterFee(); state.player.coin = Math.max(0, state.player.coin - n); log(`*You pay ${n} coin.*`); }
  state.hunter = null;   // pay / gone
}
