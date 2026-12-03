// ---------------------------------------------------------------- src/tfrandom.js: random transformations (docs/BODY_SYSTEM.md §19)
// Pools: FS.tfPool(id, { cond?, entries: [{ w, cond?, fx: [..] } | { w, gen: "parts" | "organs" | "grow" | "forms" } | { w, pool: "<other pool>" }] }) (content/parts/_random_tf.js).
// gen entries are built at use time from the live PARTS / ORGANS / FORMS tables (a part, organ or form with noTf: true is never rolled; that is how NPC-only bodies stay out).
// fx { k: "randomTf", pool?: id | [ids] (default TF_POOL_DEFAULT), count?: n (default 1) }: n rolls; each roll retries (TF_ROLL_TRIES) until the body really changes.
// fx { k: "tf", form: "random", n }: n changes toward one random obtainable form. Both work in scenes and on cards (the card's target).
const TF_POOL_DEFAULT = "wild", TF_ROLL_TRIES = 6;
const TF_GROW_STEPS = [["cock", 2], ["cock", -2], ["girth", 2], ["balls", 2], ["bust", 2], ["bust", -2], ["belly", 2], ["ass", 2], ["hips", 2], ["pussy", 2], ["weight", 2], ["height", 2], ["height", -2]];
const tfOk = (slot, id) => { const P = (PARTS[slot] || {})[id]; return !!P && !P.noTf && !(P.species && FORMS[P.species] && FORMS[P.species].noTf); };
const TF_GEN = {
  parts: () => { const out = [], always = ["head", "covering", "arms", "lowerBody"];
    ["head", "covering", "arms", "lowerBody", "tail", "wings", "horns"].forEach(slot => Object.keys(PARTS[slot] || {}).forEach(id => {
      if ((id === "none" && always.includes(slot)) || !tfOk(slot, id)) return; out.push({ w: 1, fx: [{ k: "tfPart", slot, id }] }); }));
    Object.keys(BUILD_PRESETS || {}).forEach(id => out.push({ w: 1, fx: [{ k: "tfPart", slot: "torso", id }] }));
    return out; },
  organs: () => { const out = [], ok = (k, t) => !(ORGANS[k][t] || {}).noTf;
    ["cock", "pussy"].forEach(what => Object.keys(ORGANS[what] || {}).filter(t => ok(what, t)).forEach(type => { out.push({ w: 2, fx: [{ k: "organ", op: "set", what, type }] }); out.push({ w: 1, fx: [{ k: "organ", op: "add", what, type }] }); }));
    [["remove", "cock", 2], ["remove", "pussy", 2], ["add", "balls", 2], ["remove", "balls", 2], ["add", "breasts", 2], ["remove", "breasts", 2]].forEach(([op, what, w]) => out.push({ w, fx: [{ k: "organ", op, what, size: 3 }] }));
    return out; },
  grow: () => TF_GROW_STEPS.map(([what, n]) => ({ w: 1, fx: [{ k: "grow", what, n }] })),
  forms: () => tfForms().map(form => ({ w: 1, fx: [{ k: "tf", form, n: 1 }] }))
};
const tfForms = () => Object.keys(FORMS).filter(f => !FORMS[f].noTf && !FORMS[f].npcOnly);
// one body op on any creature (scene fx on the player, card fx on the target): the body kinds run here, anything else only on the player (applyFx)
function tfBodyOp(c, f, quiet) {
  if (f.cond && !checkCond(f.cond, c)) return;
  switch (f.k) {
    case "tfPart": if (c.parts[f.slot] !== f.id && (f.slot === "torso" || !slotLocked(c, f.slot))) transformPart(c, f.slot, f.id, !quiet); break;
    case "organ": organFx(c, f, quiet); break;
    case "grow": growBody(c, f.what, f.n, quiet, f.which); break;
    case "tf": if (f.form === "random") randomForm(c, f.n, quiet); else transformToward(c, f.form, f.n || 1); break;
    case "randomTf": randomTf(c, f, quiet); break;
    default: if (c === state.player) applyFx([f], "choice");
  }
}
function randomForm(c, n, quiet) { const fs = tfForms(), f = fs[randInt(fs.length)]; return f ? transformToward(c, f, n || 1) : []; }
// a pool's usable entries, flattened one level per pick (gen and pool entries are resolved when picked)
function tfPick(poolId, c, depth) {
  const P = TF_POOLS[poolId]; if (!P || (P.cond && !checkCond(P.cond, c)) || (depth || 0) > 4) return null;
  const list = P.entries.filter(e => !e.cond || checkCond(e.cond, c)); if (!list.length) return null;
  const e = weightedPick(list);
  if (e.pool) return tfPick(e.pool, c, (depth || 0) + 1);
  if (e.gen) { const g = (TF_GEN[e.gen] || (() => []))(); return g.length ? weightedPick(g).fx : null; }
  return e.fx || null;
}
function randomTf(c, f, quiet) {
  c = c || state.player; const pools = [].concat(f.pool || TF_POOL_DEFAULT); let changed = 0;
  for (let k = 0; k < (f.count || 1); k++) for (let t = 0; t < TF_ROLL_TRIES; t++) {
    const fx = tfPick(pools[randInt(pools.length)], c); if (!fx) break;
    const before = JSON.stringify([c.parts, c.organs, c.body, c.height]); fx.forEach(x => tfBodyOp(c, x, quiet));
    if (JSON.stringify([c.parts, c.organs, c.body, c.height]) !== before) { changed++; break; }
  }
  return changed;
}
// organ op "set" (from organFx): change the type if you have one, else grow one. Breasts: retype every row, else add a row.
function organSet(c, f, quiet) {
  const w = f.what;
  if (w === "cock") return cocksOf(c).length ? setCockType(c, f.which || "all", f.type, quiet) : addCock(c, f, quiet);
  if (w === "pussy") return pussyOf(c) ? setPussyType(c, f.type, quiet) : addPussy(c, f, quiet);
  if (w === "balls") return ballsOf(c) ? false : addBalls(c, f, quiet);
  if (w === "breasts") return f.type ? setBreastType(c, f.which || "all", f.type, quiet) : addBreastRow(c, f, quiet);
  return false;
}
// grow what: "plump" (one of GROW_PLUMP) or a list: one of them at random (the seal witch's spell)
const GROW_PLUMP = ["hips", "ass", "weight"];
const growPick = what => what === "plump" ? pickOne(GROW_PLUMP) : Array.isArray(what) ? pickOne(what) : what;
