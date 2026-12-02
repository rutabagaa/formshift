// ---------------------------------------------------------------- src/npc.js: scene scope, NPC fit and prejudice, branch lists

// ---------------------------------------------------------------- scene scope, NPC fit and prejudice
// The SCOPE is "who this scene is about": { npc (an NPCS or ENEMIES id), scenario (a thief slot) }. It comes from, in order: the fight you are in (the enemy id; a hunt uses that thief's slot),
// the current scene (`npc` / `scenario` on the scene or event; win_<enemy> / lose_<enemy> scenes use that enemy), else nothing. Unscoped thief tags then fall back to state.thiefKey.
let SCOPE = null;   // set while a scene or choice runs, so the prose in its follow-ups and fx still knows the NPC
function sceneScope(id) {
  const s = SCENES[id]; if (!s) return null;
  let npc = s.npc || null; const m = /^(?:ev_)?(?:win|lose)_(.+)$/.exec(id);
  if (!npc && m && ENEMIES[m[1]]) npc = m[1];
  const sc = s.scenario || npc; return npc || sc ? { npc, scenario: sc } : null;
}
function curScope() {
  if (!state) return {};
  if (state.talk) return { npc: state.talk.npc, scenario: state.talk.npc };   // a conversation is about its NPC
  if (state.mode === "combat" && state.combat) { const cb = state.combat; return { npc: cb.enemyId, scenario: cb.hunt ? cb.thiefKey : cb.enemyId }; }
  if (state.scene) { const x = sceneScope(state.scene.id); if (x) return x; }
  return SCOPE || {};
}
const npcDef = id => (id && (NPCS[id] || ENEMIES[id])) || null;
// The name shown: unknownName (or name, when trueName + knownFlag) until the name is learned; then name, or trueName.
// Learning: fx { k: "learnName", npc } sets rec.named, or the NPC's knownFlag (Rughar). Talking is not enough.
const nameKnown = id => { const d = npcDef(id); if (!d) return false;
  if (d.knownFlag) return !!(state && state.flags[d.knownFlag]);
  if (state && state.npcs && state.npcs[id] && state.npcs[id].named) return true;
  return !d.unknownName; };
const npcName = id => { const d = npcDef(id); if (!d) return "someone";
  if (d.trueName && d.knownFlag) return nameKnown(id) ? d.trueName : d.name;
  return d.unknownName && !nameKnown(id) ? d.unknownName : d.name; };
function learnNpcName(id) {
  const d = npcDef(id); if (!d) return;
  if (d.knownFlag) { state.flags = state.flags || {}; state.flags[d.knownFlag] = true; }
  else if (NPCS[id]) npcRec(id).named = true;
}
// Being called by your body's name (see [name]): correcting an NPC sets rec.nameFix = { as: the body name you corrected, ok }. ok is false for a stubbornName NPC.
const npcKnowsYou = id => { if (!id || !NPCS[id] || !state.npcs[id]) return false; const f = state.npcs[id].nameFix; return !!(f && f.ok && f.as === perceivedName(state.player)); };
const misnamed = () => { const a = perceivedName(state.player), b = trueName(); return !!(a && b && a !== b); };
function thiefFor(scenario) {   // explicit scenario: that slot only. Otherwise the scoped scenario's thief, else the current one (state.thiefKey)
  const T = (state && state.thieves) || {};
  if (scenario) return T[scenario] || Object.values(T).find(t => t.npc === scenario) || null;   // a slot id, or the NPC id that wears it ([thief:merrin])
  const sc = curScope().scenario, nid = curScope().npc;   // a scene with only npc: "merrin" (no scenario) finds that NPC's thief
  return (sc && T[sc]) || (nid && Object.values(T).find(t => t.npc === nid)) || curThief();
}
// Fit (CoC Edryn style). Your cock AREA is length x girth in inches. NPC data: fit {min, max} (what they can take; below min is too small, above max too big), prefer {min, max} (a soft window).
// Orifice versions: fitVag / preferVag and fitAss / preferAss (same area measure, for that hole). No cock: every fit cond is false. No data for that key: only "ok" is true.
const cockArea = c => (c && c.organs && hasCock(c) ? Math.round(cockOf(c).len * girthOf(c) * 10) / 10 : 0);   // the primary cock
const FIT_KEYS = { fit: ["fit", "prefer"], fitvag: ["fitVag", "preferVag"], fitass: ["fitAss", "preferAss"] };
function fitState(kind, npcId, c, want) {   // want: small | big | ok | prefer
  c = c || state.player; const d = npcDef(npcId), keys = FIT_KEYS[kind.toLowerCase()]; if (!d || !keys || !derive(c).tags.has("cock")) return false;
  const a = cockArea(c), f = d[keys[0]], p = d[keys[1]];
  if (want === "prefer") return !!p && a >= (p.min == null ? 0 : p.min) && a <= (p.max == null ? Infinity : p.max);
  const small = !!f && f.min != null && a < f.min, big = !!f && f.max != null && a > f.max;
  return want === "small" ? small : want === "big" ? big : want === "ok" ? !small && !big : false;
}
// Prejudice: NPC data prejudice { <derived tag or species>: <reaction> }. The first entry (in the order written) whose tag you carry is the match: { tag, reaction }, else null.
function prejudiceOf(npcId, c) {
  c = c || state.player; const d = npcDef(npcId); if (!d || !d.prejudice) return null;
  const k = Object.keys(d.prejudice).find(t => hasTag(c, t) || !!derive(c).species[t]); return k ? { tag: k, reaction: d.prejudice[k] } : null;
}
const prejIs = (npcId, c, r) => { const m = prejudiceOf(npcId, c); return !!m && (r == null || r === true || r === "any" || m.reaction === r); };
// `next` may be a branch list: [{ cond, scene }, ..., "fallback"]: the first entry whose cond holds wins, a plain string (or an entry with no cond) always holds.
function nextScene(n) {
  if (!Array.isArray(n)) return n || null;
  for (const e of n) { if (typeof e === "string") return e; if (!e.cond || checkCond(e.cond)) return e.scene; }
  return null;
}

// ---------------------------------------------------------------- NPC runtime (docs/FORMATS.md, NPC file): two tracks, stages, flags, pronouns, likes, form memory, schedule
// state.npcs[id] holds what the game remembers about an NPC (made on first use). Thieves keep their own records (state.thieves).
// ---- Tam's fund (TAM_FUND_GOAL): fx { k: "tamFund", n } gives n coin (n: "rest" = whatever is left), never more than you have or than the goal needs.
// Filling it sets flag tam_funded.
const tamFund = () => (state && state.npcs && state.npcs.otter_deckhand && state.npcs.otter_deckhand.fund) || 0;
function giveTamFund(n) {
  const r = npcRec("otter_deckhand"), p = state.player, need = TAM_FUND_GOAL - (r.fund || 0);
  const give = Math.min(n === "rest" ? need : n, need, p.coin); if (!(give > 0)) return 0;
  p.coin -= give; r.fund = (r.fund || 0) + give; log(`*${US.tamGave(give, r.fund, TAM_FUND_GOAL)}*`);
  if (r.fund >= TAM_FUND_GOAL) state.flags.tam_funded = true;
  return give;
}
// NPC preference (npc field attracted: a cond on YOUR body, e.g. { presents: "masc" } or { hasCock: true }): when it fails, the NPC's affection
// and lust never rise from what you do (losses still land). Cond npcWants: "<npc>" and prose [if wants] / [if wants:<npc>] read it.
// Also `prefers` (a lean word masc / fem / andro / men / women / both, or a range { gte, lte }): scored against YOUR femininity (femOf); both must hold when both are given.
const npcWants = (id, c) => { const d = npcDef(id); c = c || state.player; return !d || ((!d.attracted || checkCond(d.attracted, c)) && (!d.prefers || checkCond({ prefers: d.prefers }, c))); };
function npcRec(id) {
  state.npcs = state.npcs || {};
  if (!state.npcs[id]) { const d = npcDef(id) || {};
    state.npcs[id] = { affection: trackCfg(id, "affection").start, lust: trackCfg(id, "lust").start, flags: {}, pro: null, sticky: {}, form: null, formChanged: false, reacted: false, prejFirst: false, met: 0, seen: {}, used: {}, checks: {}, awayUntil: null }; }
  return state.npcs[id];
}
const trackCfg = (id, track) => Object.assign({}, NPC_TRACKS[track], (npcDef(id) || {})[track] || {});
const npcOf = x => (x === true || x == null ? curScope().npc : x) || null;   // fx / cond `npc`: true or missing = the scene's NPC
// Stages: [{ id, at, cond, sticky }], one list per track (stages = affection, lustStages = lust). The first stage usually has no `at` (always reached).
// Writer's default (STAGE_RATCHET): a stage at or above 0 is kept once reached (it never drops), and the highest kept one is current.
// Dropping is opt-in: a stage with a NEGATIVE `at` (cold at -20) takes over while the value is at or below it (the lowest such wins), unless a kept stage is sticky.
function stageOf(id, track) {
  const d = npcDef(id); const list = d && (track === "lust" ? d.lustStages : d.stages); if (!list || !list.length) return null;
  const r = npcRec(id), v = r[track], at = s => (s.at == null ? -Infinity : s.at), key = s => track + ":" + s.id;
  r.sticky = r.sticky || {};
  list.filter(s => at(s) < 0 && s.at != null ? false : v >= at(s) && checkCond(s.cond)).forEach(s => { r.sticky[key(s)] = true; });   // r.sticky: positive stages reached so far
  const pos = list.filter(s => !(s.at != null && s.at < 0) && (STAGE_RATCHET ? r.sticky[key(s)] : (v >= at(s) && checkCond(s.cond)) || (s.sticky && r.sticky[key(s)])));
  const neg = list.filter(s => s.at != null && s.at < 0 && v <= s.at && checkCond(s.cond));
  if (neg.length && !pos.some(s => s.sticky)) return neg.sort((a, b) => a.at - b.at)[0];
  return pos.sort((a, b) => at(b) - at(a))[0] || null;
}
// [if stage:friendly] / { stage: "friendly" }: that stage or higher; for a stage with a negative `at` (cold at -20) it means that stage or lower
function stageIs(id, track, name) {
  const d = npcDef(id), list = d && (track === "lust" ? d.lustStages : d.stages), want = list && list.find(s => s.id === name), cur = id && stageOf(id, track);
  if (!want || !cur) return false; const at = s => (s.at == null ? -Infinity : s.at);
  return at(want) < 0 ? at(cur) <= at(want) : at(cur) >= at(want);
}
// likes / dislikes { tag: n }: every affection GAIN is adjusted by the sum for the tags you carry (likes add, dislikes subtract); [liketag] / [disliketag] name the first match
const tagsMatch = (o, c) => Object.keys(o || {}).filter(t => hasTag(c || state.player, t) || !!derive(c || state.player).species[t]);
function npcChange(id, track, n) {
  if (!id || !npcDef(id)) return; const r = npcRec(id), cfg = trackCfg(id, track), d = npcDef(id);
  if (n > 0 && !npcWants(id)) n = 0;   // not into you: nothing you do warms them up
  if (track === "affection" && n > 0) n = Math.max(0, n + tagsMatch(d.likes).reduce((s, t) => s + d.likes[t], 0) + tagsMatch(d.dislikes).reduce((s, t) => s + d.dislikes[t], 0));
  const seen0 = Object.keys(r.sticky || {}).length; r[track] = clamp(r[track] + n, cfg.min, cfg.max); stageOf(id, track);
  if (Object.keys(r.sticky || {}).length > seen0 && n > 0) gainXp(state.player, XP_NPC_STAGE, "npc:" + id);   // a new relationship stage reached
}
// Pronouns: an fx-set override, else the NPC's `pro`; pro: "auto" (or no pro but a body) reads the body's presentation (src/swap.js)
const NPC_BODY = {};   // built once per load from the NPC's `body` spec (not saved)
function npcBody(id) {
  const d = npcDef(id); if (!d) return null;
  if (state.combat && state.combat.enemyId === id && state.combat.body) return state.combat.body;
  if (!NPC_BODY[id]) NPC_BODY[id] = d.body ? makeCreature(Object.assign({}, d.body, { name: d.name })) : null;   // every NPC / foe def has a body spec (variant or form + overrides)
  return NPC_BODY[id];
}
function npcPro(id) {
  const d = npcDef(id); if (!d) return "they"; const r = npcRec(id);
  if (r.pro) return r.pro;
  if (d.pro && d.pro !== "auto") return d.pro;
  const b = (d.pro === "auto" || NPCS[id]) ? npcBody(id) : null;
  if (b) return presentedPro(b);
  return (d.body && d.body.pro) || "they";
}
// Form memory: on meeting the player (a scene or talk that is about this NPC starts) the NPC compares your form with the one it last reacted to.
// formChanged: it differs (and they had seen you before). The prejudice reaction resets with a new form: [if prejfirst] is true once per form.
function meetNpc(id) {
  if (!id || !npcDef(id)) return; const r = npcRec(id), f = raceLabel(state.player) + "|" + (prejudiceOf(id) || { tag: "" }).tag;
  r.formChanged = r.form != null && r.form !== f; if (r.form !== f) { r.form = f; r.reacted = false; }
  r.prejFirst = !r.reacted && !!prejudiceOf(id); if (r.prejFirst) r.reacted = true; r.met++;
}
// Schedule: [{ at: "island:area", tod: [...], cond }, { away: true, cond }]: the first entry whose tod and cond match says where they are ("away" = off the island).
// Fx npcAway { days } sends them away for that many days. No schedule: never met by walking up (events and scenes still use them).
// Event unlocks: an NPC with field `unlock` (a meet event id, or a flag) stays off the sidebar until unlocked (fx unlockNpc, or that flag set).
// fx loseNpc: gone for the run, unlock or not. state.npcGate[id] = "unlocked" | "lost".
const npcLost = id => !!(state && state.npcGate && state.npcGate[id] === "lost");
const npcUnlocked = id => { const d = NPCS[id]; if (!d || npcLost(id)) return false; if (!d.unlock) return true; return (state.npcGate || {})[id] === "unlocked" || !!state.flags[d.unlock]; };
function unlockNpc(id) { if (!NPCS[id] || npcLost(id)) return false; state.npcGate = state.npcGate || {}; const was = npcUnlocked(id); state.npcGate[id] = "unlocked"; if (!was) log("*" + US.npcUnlocked(npcName(id)) + "*"); return true; }
function loseNpc(id) { if (!NPCS[id]) return false; state.npcGate = state.npcGate || {}; state.npcGate[id] = "lost"; return true; }
function npcWhere(id) {
  const d = npcDef(id); if (!d || !d.schedule) return null; const r = npcRec(id);
  if (NPCS[id] && (npcLost(id) || (d.unlock && !npcUnlocked(id)))) return null;   // not met yet (or lost): not on the sidebar
  if (r.awayUntil != null && state.clock < r.awayUntil) return "away";
  for (const e of d.schedule) { if (e.tod && !e.tod.includes(todNow())) continue; if (e.cond && !checkCond(e.cond)) continue; return e.away ? "away" : e.at; }
  return null;
}
const npcsHere = () => (state.loc && !state.voyage ? Object.keys(NPCS).filter(id => npcWhere(id) === state.loc + ":" + state.area) : []);
// prose token values for an NPC: [npcname] [npche] [npchim] [npchis] [npchers] [npchimself] [liketag] [disliketag]
function npcVals(id) {
  const d = npcDef(id), p = PRONOUNS[id && d ? npcPro(id) : "they"] || PRONOUNS.they, o = { npcname: npcName(id) };
  ["he", "him", "his", "hers", "himself"].forEach(k => { o["npc" + k] = p[k]; });
  o.liketag = d ? tagsMatch(d.likes)[0] || "" : ""; o.disliketag = d ? tagsMatch(d.dislikes)[0] || "" : "";
  return o;
}
