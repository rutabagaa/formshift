// Phase D: landmarks and exploring, weather, ambient flavour lines, who is around, the notice board (rumours) and the island map. Data lives in content/: area fields
// (landmark, discover, found, travelH, hub, flavour), island fields (weather, flavour), content/rumours/. Format: docs/FORMATS.md "Places, weather, rumours".
const hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };   // a stable 0..1 from a string (no RNG use)
// ---- weather: a pure function of place and time (a new weather every WEATHER_BLOCK_H hours), so it needs no save data. Island field weather: { rain: 4, ... } overrides WEATHER_DEFAULT weights.
function weatherAt(loc, clock) {
  const w = Object.assign({}, WEATHER_DEFAULT, (loc && ISLANDS[loc] && ISLANDS[loc].weather) || {}), ids = Object.keys(w);
  let r = hashStr((loc || "sea") + ":" + Math.floor(clock / WEATHER_BLOCK_H)) * ids.reduce((a, id) => a + w[id], 0);
  for (const id of ids) { r -= w[id]; if (r < 0) return id; } return "clear";
}
const weatherNow = () => weatherAt(state.loc || (state.voyage && state.voyage.from) || null, state.clock);
// ---- landmarks: an area with landmark: true is hidden until found (explore, an fx discover, a rumour) or visited; once found you can walk to it directly from anywhere on the island.
const foundKey = (loc, a) => loc + ":" + a;
const isFound = (loc, a) => { const A = ISLANDS[loc] && ISLANDS[loc].areas[a]; return !!A && (!A.landmark || !!(state.found && state.found[foundKey(loc, a)])); };
function discover(a, loc) {
  loc = loc || state.loc; const A = ISLANDS[loc] && ISLANDS[loc].areas[a]; if (!A || isFound(loc, a)) return false;
  (state.found = state.found || {})[foundKey(loc, a)] = true; if (A.found) log("*" + prose(A.found) + "*"); log("*" + US.foundPlace(A.name) + "*"); firstXp(foundKey(loc, a), "found"); return true;
}
function exploreCandidates() {
  if (!state.loc) return []; const I = ISLANDS[state.loc];
  return Object.keys(I.areas).filter(a => { const A = I.areas[a], D = A.landmark && A.discover; return D && !isFound(state.loc, a) && (!D.from || D.from.includes(state.area)) && checkCond(D.cond); });
}
function explore() {   // costs EXPLORE_HOURS; EXPLORE_FIND chance to find one (a sure find after EXPLORE_PITY misses in the same place); a miss gives an ambient line
  if (!ashore()) return false; const c = exploreCandidates(); if (!c.length) return false;
  state.hand = null; state.turnCount++; advance(EXPLORE_HOURS);
  const key = state.loc + ":" + state.area, ex = (state.explored = state.explored || {}), miss = ex[key] || 0;
  if (rand() < EXPLORE_FIND || miss >= EXPLORE_PITY) { ex[key] = 0; discover(weightedPick(c.map(a => ({ id: a, w: ISLANDS[state.loc].areas[a].discover.w || 1 }))).id); }
  else { ex[key] = miss + 1; const f = flavourLine(); logSys("*" + (US.exploreNothing + (f ? " " + f : "")) + "*"); }
  return true;
}
// Extra places you can walk to besides the links: every found landmark, and (from a landmark) the dock and every hub area. Hours: the landmark's travelH, else LANDMARK_TRAVEL_H.
function directTargets() {
  const I = ISLANDS[state.loc], cur = I.areas[state.area], out = [];
  Object.keys(I.areas).forEach(a => { const A = I.areas[a]; if (a === state.area) return;
    if ((A.landmark && isFound(state.loc, a)) || (cur && cur.landmark && (a === I.dock || A.hub))) out.push({ id: a, h: A.travelH != null ? A.travelH : I.travel === "trek" ? TREK.h : LANDMARK_TRAVEL_H, direct: true, trek: I.travel === "trek" });
    else if (A.air && checkCond(A.air.cond)) out.push({ id: a, h: A.air.h != null ? A.air.h : 1, direct: true, air: true }); });   // air: a sea-plane / paid pilot route to this zone from anywhere
  return out;
}
// ---- ambient flavour: short lines for a quiet moment (waiting, resting, an empty table, a failed explore). Area field flavour, then the island's. Entry: "text" or { text, tod, weather, cond }.
// Templates may use {gull|cormorant|kite} (one word is picked), plus {tod} and {weather}.
function flavourFill(s, stable, salt) {
  let n = 0;
  s = String(s).replace(/\{([^{}|]+(?:\|[^{}|]+)+)\}/g, (_, inner) => {
    const parts = inner.split("|"), k = stable ? Math.floor(hashStr((salt || "") + ":" + n++) * parts.length) % parts.length : randInt(parts.length);
    return parts[k];
  });
  return s.replace(/\{tod\}/g, todNow()).replace(/\{weather\}/g, (WEATHER[weatherNow()] || weatherNow()));
}
function flavourLine(stable) {
  if (!state.loc || state.voyage) return ""; const I = ISLANDS[state.loc], A = I.areas[state.area] || {};
  const L = [].concat(A.flavour || [], I.flavour || []).filter(e => typeof e === "string" || ((!e.tod || e.tod.includes(todNow())) && (!e.weather || [].concat(e.weather).includes(weatherNow())) && checkCond(e.cond)));
  if (!L.length) return ""; let i = stable ? Math.floor(hashStr(state.loc + state.area + state.clock) * L.length) : randInt(L.length);
  if (!stable && L.length > 1 && L[i] === state.lastFlavour) i = (i + 1) % L.length;
  const e = L[i]; if (!stable) state.lastFlavour = e;
  const raw = typeof e === "string" ? e : e.text, salt = state.loc + ":" + state.area + ":" + state.clock + ":" + i;
  return prose(flavourFill(raw, !!stable, salt));
}
const quietLine = () => { if (rand() < FLAVOUR_CHANCE) { const f = flavourLine(); if (f) logSys("*" + f + "*"); } };
// ---- who is around: NPCs with a schedule that are on this island now (and, for the ones you have met, where)
function npcAround() {
  if (!state.loc || state.voyage) return [];
  return Object.keys(NPCS).map(id => { const w = npcWhere(id); if (!w || w === "away") return null; const [loc, area] = w.split(":"); if (loc !== state.loc || !ISLANDS[loc].areas[area]) return null;
    return { id, name: npcName(id), area, areaName: ISLANDS[loc].areas[area].name, here: area === state.area }; }).filter(x => x && (x.here || npcRec(x.id).met > 0));
}
// ---- the notice board: rumours (content/rumours/, FS.rumour). Up to BOARD_MAX unread, eligible ones are posted each day (a stable pick by day). Reading one logs it, runs its fx and may leave a lead.
const rumourOk = (id, loc) => { const R = RUMOURS[id]; return !(state.rumours || {})[id] && (!R.at || R.at === loc) && checkCond(R.cond); };
function boardRumours() {
  if (!state.loc) return [];
  return Object.keys(RUMOURS).filter(id => rumourOk(id, state.loc)).sort((a, b) => hashStr(a + dayNow()) - hashStr(b + dayNow())).slice(0, BOARD_MAX);
}
function posterText() {
  const b = bountyOf("crown"); if (!b) return "";
  return US.posterLine(b, isWanted("crown"));
}
function readRumour(id) {
  const R = RUMOURS[id]; if (!R) return; (state.rumours = state.rumours || {})[id] = dayNow();
  log(prose(R.text)); firstXp(id, "rumour"); applyFx(R.fx || [], "choice");
}
function leads() { return Object.keys(state.rumours || {}).filter(id => RUMOURS[id] && RUMOURS[id].lead && !(RUMOURS[id].until && checkCond(RUMOURS[id].until))).map(id => prose(RUMOURS[id].lead)); }
// ---- the map: this island's places you know, where people are, how to get there, what is left to find, and your leads
function mapData() {
  const I = ISLANDS[state.loc], opts = areaOptions(), around = npcAround();
  const rows = Object.keys(I.areas).filter(a => isFound(state.loc, a)).map(a => { const A = I.areas[a], o = opts.find(x => x.id === a);
    return { id: a, name: A.name, here: a === state.area, danger: dangerText(A), landmark: !!A.landmark, h: o ? o.h : null, go: !!o && !o.why, why: o && o.why, people: around.filter(n => n.area === a).map(n => n.name) }; });
  const hidden = Object.keys(I.areas).filter(a => I.areas[a].landmark && !isFound(state.loc, a)).length;
  return { island: I.name, weather: WEATHER[weatherNow()], rows, hidden, leads: leads() };
}
