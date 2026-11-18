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
  if (state.mode === "combat" && state.combat) { const cb = state.combat; return { npc: cb.enemyId, scenario: cb.hunt ? cb.thiefKey : cb.enemyId }; }
  if (state.scene) { const x = sceneScope(state.scene.id); if (x) return x; }
  return SCOPE || {};
}
const npcDef = id => (id && (NPCS[id] || ENEMIES[id])) || null;
function thiefFor(scenario) {   // explicit scenario: that slot only. Otherwise the scoped scenario's thief, else the current one (state.thiefKey)
  const T = (state && state.thieves) || {};
  if (scenario) return T[scenario] || null;
  const sc = curScope().scenario; return (sc && T[sc]) || curThief();
}
// Fit (CoC Edryn style). Your cock AREA is length x girth in inches. NPC data: fit {min, max} (what they can take; below min is too small, above max too big), prefer {min, max} (a soft window).
// Orifice versions: fitVag / preferVag and fitAss / preferAss (same area measure, for that hole). No cock: every fit cond is false. No data for that key: only "ok" is true.
const cockArea = c => (c && c.body && derive(c).tags.has("cock") ? Math.round(c.body.cockLen * girthOf(c) * 10) / 10 : 0);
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
