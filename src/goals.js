// ---------------------------------------------------------------- src/goals.js: TF goals (CoC-style guarded steps) — docs/BODY_SYSTEM.md
// A goal is an ordered list of steps. Each step has a guard (its own auto-guard plus an optional `if` cond), a chance, and ONE change:
//   { id, if: <cond>, chance: 0.5, set: { slot, id | pick: [{ id, w }] } }          a part (slot "torso" = a build preset)
//   { organ: { op: "add" | "remove" | "type", what, type, which, len, depth, ... } }   an organ (src/anatomy.js organFx)
//   { grow: { what, n | [lo, hi], to, which } }                                      a number; `to` is the target (auto-guard both ways)
//   { color: { what, value | pick: [...] } }   { fx: [...] }   { text }               a colour; any scene fx; a line of prose
//   pickFrom (goal): pick mode chooses among the first N open steps (default 3; a big number = any open step)
//   step flags: free (runs whenever open, does not use up the limit), once (per body), extra (not needed for "complete")
// FS.goal(id, { template, steps, limit, failsafe, onComplete, overdose }): template = a form or variant id whose parts / organ types / colours / sizes
// become steps first (in TF_PRIORITY order), then `steps`. Every form and variant is also a goal by its own id (template only).
//   gender: a target organ configuration pushed by generated steps (GENDER_TARGETS / genderSteps below).
//   Dimorphism is trait-driven (a mane, a crest): grant or remove with a goal step / { k: "trait" }, never by reading presentation.
//   limit [2, 3]: like CoC initTransformation: 1 change, +1 for each roll of 1-in-N that hits (item mode). failsafe: a hook when an item changed nothing.
//   onComplete / overdose: OPT-IN hooks { cond, chance, text, fx, flag, scene, badEnd }: onComplete fires on the use that completes the goal,
//   overdose on a use when it was already complete. No goal has a default bad end (brandy t163u).
// Two run modes: "item" (CoC: steps in order, each rolls its chance, up to the limit, failsafe if nothing) and "pick" (events, cards, pressure, the old
// { tf, form, n }: exactly n changes, each picked among the first 3 open steps; chances ignored). Both are held to TF_STEP_MAX changes.
// Gender target (goal / form / variant field `gender`): the organ configuration the goal pushes toward, as ordinary steps (so limit, chance, pickFrom and failsafe all apply).
//   gender: "male" | "female" | "herm" | "neuter"  or  { if, cocks: n, pussy: bool, balls: bool, breastRows: min, cockType, pussyType, chance }
//   cocks is the exact count wanted (0 = none), pussy / balls true or false, breastRows a minimum. Types default to the template species' own. `if` guards every generated step.
//   A cock is only removed once a wanted pussy exists (no neuter half-way), and balls only ever follow a cock.
const GENDER_TARGETS = { male: { cocks: 1, pussy: false, balls: true, breastRows: 1 }, female: { cocks: 0, pussy: true, balls: false, breastRows: 1 }, herm: { cocks: 1, pussy: true, balls: true, breastRows: 1 }, neuter: { cocks: 0, pussy: false, balls: false, breastRows: 1 } };
function genderSteps(g, sp) {
  g = typeof g === "string" ? GENDER_TARGETS[g] : g; if (!g) return [];
  const ct = g.cockType || cockTypeFor(sp), pt = g.pussyType || pussyTypeFor(sp), wantP = g.pussy === true, steps = [], base = g.if || {}, add = (id, st, extra) => steps.push(Object.assign({ id: "g_" + id, if: Object.assign({}, base, extra || {}) }, g.chance != null ? { chance: g.chance } : {}, st));
  if (wantP) add("pussy", { organ: { op: "add", what: "pussy", type: pt } });
  if (g.pussy === false) add("nopussy", { organ: { op: "remove", what: "pussy" } });
  if (g.cocks === 0) add("nocock", { organ: { op: "remove", what: "cock", which: "all" } }, wantP ? { hasPussy: true } : null);
  else if (g.cocks > 0) { add("cock", { organ: { op: "add", what: "cock", type: ct, max: g.cocks } }); add("fewercocks", { organ: { op: "remove", what: "cock", which: "last" } }, { measure: { cocks: { gt: g.cocks } } }); }
  if (g.balls === false) add("noballs", { organ: { op: "remove", what: "balls" } });
  if (g.balls === true) add("balls", { organ: { op: "add", what: "balls" } });
  if (g.breastRows > 1) add("rows", { organ: { op: "add", what: "breasts", max: g.breastRows } });
  return steps;
}
const GOAL_CACHE = {};
function templateSteps(id) {
  const V = VARIANTS[id], spec = V ? resolveSpec({ variant: id }) : { form: id }, F = FORMS[spec.form]; if (!F) return [];
  const sp = F.species, own = V ? spec : {}, op = own.parts || {}, steps = [];
  const order = (TF_PRIORITY[sp] || VISIBLE.concat(["genitals"])).slice(); if (!order.includes("genitals")) order.push("genitals");
  order.forEach(slot => {
    if (slot === "genitals") {
      const ct = (own.organs && own.organs.cock && own.organs.cock.type) || cockTypeFor(sp), pt = (own.organs && own.organs.pussy && own.organs.pussy.type) || pussyTypeFor(sp);
      if (organDef("cock", ct)) steps.push({ id: "cocktype", organ: { op: "type", what: "cock", type: ct, which: "other" } });
      if (organDef("pussy", pt)) steps.push({ id: "pussytype", organ: { op: "type", what: "pussy", type: pt } });
      return;
    }
    const target = op[slot] || (F.parts || {})[slot] || (slot === "horns" ? "none" : null);
    const pick = !op[slot] && F.partOdds && F.partOdds[slot] && F.partOdds[slot].length ? F.partOdds[slot] : target ? [{ id: target, w: 1 }] : null;
    if (pick) steps.push({ id: slot, set: { slot, pick } });
  });
  steps.push(...genderSteps(own.gender || F.gender, sp));
  if (V) {   // a variant also aims at its own colours and the sizes it sets
    Object.keys(own.colors || {}).forEach(w => steps.push({ id: "color_" + w, color: { what: w, value: own.colors[w] } }));
    const to = (what, v, n) => { if (v != null) steps.push({ id: "grow_" + what, grow: { what, n, to: v } }); };
    const fr = Object.assign({}, own.build ? BUILD_PRESETS[own.build] : {}, own.frame || {});
    to("weight", fr.weight, 1); to("tone", fr.tone, 1); to("hips", fr.hips, 1); to("ass", fr.ass, 1);
    const O = own.organs || {}; to("cock", O.cock && O.cock.len, 1); to("bust", O.breasts, 1); to("pussy", O.pussy && O.pussy.depth, 1); to("balls", O.balls && O.balls.size, 1);
  }
  return steps;
}
function goalOf(id) {
  if (GOAL_CACHE[id]) return GOAL_CACHE[id];
  const G = GOALS[id] || ((FORMS[id] || VARIANTS[id]) ? { template: id } : null); if (!G) return null;
  const tf = G.template && (FORMS[G.template] || VARIANTS[G.template]) ? (FORMS[G.template] || FORMS[resolveSpec({ variant: G.template }).form]).species : "human";
  return (GOAL_CACHE[id] = Object.assign({}, G, { id, sp: G.template ? tf : null, steps: (G.template ? templateSteps(G.template) : []).concat(G.gender ? genderSteps(G.gender, tf) : [], G.steps || []) }));
}
const goalNum = n => (Array.isArray(n) ? n[0] + randInt(n[1] - n[0] + 1) : n);
// Is a step open (would it change something)? Chance is not rolled here.
function stepOpen(c, st) {
  if (st.if && !checkCond(st.if, c)) return false;
  if (st.once && ((c.goalOnce || {})[st._key || st.id])) return false;
  if (st.set) { const S = st.set, opts = S.pick || [{ id: S.id, w: 1 }], cur = partOf(c, S.slot);
    if (S.slot === "torso") return !opts.some(o => o.id === cur);
    return !slotLocked(c, S.slot) && opts.some(o => PARTS[S.slot] && PARTS[S.slot][o.id]) && !opts.some(o => o.id === cur); }
  if (st.organ) { const O = st.organ, w = O.what, op = O.op || "add";
    if (op === "type") { if (w === "cock") return cocksOf(c).some(k => k.type !== O.type) && !organLocked(c, "cock"); if (w === "pussy") return !!pussyOf(c) && pussyOf(c).type !== O.type && !organLocked(c, "pussy");
      if (w === "breasts") return rowsOf(c).some(r => r.type !== O.type); return false; }
    if (op === "add") { if (w === "cock") return cocksOf(c).length < (O.max || 1) && !organLocked(c, "cock"); if (w === "pussy") return !pussyOf(c) && !organLocked(c, "pussy");
      if (w === "balls") return hasCock(c) && !ballsOf(c) && !organLocked(c, "balls"); if (w === "breasts") return rowsOf(c).length < (O.max || 2); return false; }
    if (op === "remove") { if (w === "cock") return hasCock(c) && !organLocked(c, "cock"); if (w === "pussy") return !!pussyOf(c) && !organLocked(c, "pussy");
      if (w === "balls") return !!ballsOf(c) && !organLocked(c, "balls"); if (w === "breasts") return rowsOf(c).length > 1; return false; }
    return false; }
  if (st.grow) { const G = st.grow, n = goalNum(G.n);
    if (["cock", "girth"].includes(G.what) && !hasCock(c)) return false; if (G.what === "balls" && !ballsOf(c)) return false; if (["pussy", "loose"].includes(G.what) && !pussyOf(c)) return false;
    if (G.to == null) return true; const v = growValue(c, G.what, G.which); return n > 0 ? v < G.to : v > G.to; }
  if (st.color) return !st.color.value || colorOf(c, st.color.what) !== st.color.value;
  if (st.fx) {   // a trait / untrait fx step is open only while it would change something
    const has = id => (c.traits || []).includes(id);
    const grant = st.fx.filter(f => f.k === "trait"), drop = st.fx.filter(f => f.k === "untrait");
    if (grant.length || drop.length) return grant.some(f => !has(f.id)) || drop.some(f => has(f.id));
  }
  return true;   // other fx / text steps: guard them with `if` or `once`
}
function applyStep(c, st, quiet) {
  let ok = false;
  if (st.set) { const S = st.set, opts = (S.pick || [{ id: S.id, w: 1 }]).filter(o => S.slot === "torso" ? BUILD_PRESETS[o.id] : PARTS[S.slot][o.id]); const pk = weightedPick(opts);
    if (pk) { const before = partOf(c, S.slot); transformPart(c, S.slot, pk.id, !quiet); ok = partOf(c, S.slot) !== before; } }
  else if (st.organ) ok = organFx(c, st.organ, quiet);
  else if (st.grow) { const G = st.grow; let n = goalNum(G.n); if (G.to != null) { const v = growValue(c, G.what, G.which); if (v > G.to && n > 0) n = -n; if (v < G.to && n < 0) n = -n; }
    ok = !!growBody(c, G.what, n, quiet, G.which); }
  else if (st.color) ok = setColor(c, st.color.what, st.color.value || pickOne(st.color.pick), quiet);
  if (st.fx && c === state.player) { applyFx(st.fx); ok = true; }
  if (st.text && c === state.player && !quiet) { log("*" + prose(st.text, { c }) + "*"); ok = true; }
  if (ok && st.once) c.goalOnce = Object.assign({}, c.goalOnce, { [st._key || st.id]: true });
  return ok;
}
function goalComplete(c, id) { const G = typeof id === "string" ? goalOf(id) : id; return !!G && !G.steps.some(st => !st.free && !st.extra && stepOpen(c, st)); }
function runGoalHook(c, H) {
  if (!H || c !== state.player || (H.cond && !checkCond(H.cond, c)) || (H.chance != null && rand() >= H.chance)) return false;
  if (H.text) log("*" + prose(H.text, { c }) + "*");
  if (H.flag) state.flags[H.flag] = true;
  if (H.fx) applyFx(H.fx);
  if (H.badEnd) applyFx([{ k: "badEnd", id: H.badEnd }]);
  if (H.scene) runScene(H.scene);
  return true;
}
// ---- size drift: a species / variant form sets a target height and build, but template steps never moved them (only variant frame steps, late in the list).
// So every TF change also drifts base height and frame weight / tone a little toward the target (TF_DRIFT_* in constants.js). A goal's own grow step for that
// value (cowgirl height 240) sets the target instead. Drift is quiet: no extra log lines.
function tfTargets(id) {
  const G = GOALS[id], tid = (G && G.template) || id; let spec = null;
  if (VARIANTS[tid]) spec = resolveSpec({ variant: tid }); else if (FORMS[tid]) spec = FORMS[tid];
  if (!spec) return null;
  const fr = Object.assign({}, spec.build && BUILD_PRESETS[spec.build] || {}, spec.frame || {}), t = { height: spec.height, weight: fr.weight, tone: fr.tone };
  ((G && G.steps) || []).forEach(st => { if (st.grow && st.grow.to != null && st.grow.what in t) t[st.grow.what] = st.grow.to; });
  return t;
}
function tfDrift(c, id) {
  const t = tfTargets(id); if (!t) return;
  const mv = (v, to, d) => to == null || v == null ? v : v < to ? Math.min(to, v + d) : Math.max(to, v - d);
  if (t.height != null) c.height = Math.max(HEIGHT_MIN, mv(c.height, t.height, TF_DRIFT_HEIGHT));
  if (c.body) { c.body.weight = mv(c.body.weight, t.weight, TF_DRIFT_FRAME); c.body.tone = mv(c.body.tone, t.tone, TF_DRIFT_FRAME); }
}
// runGoal(c, id, { mode: "item" | "pick", n, bonus, quiet }) -> the ids of the steps that changed something
function runGoal(c, id, opts) {
  opts = opts || {}; const G = goalOf(id); if (!G) return [];
  const quiet = !!opts.quiet || c !== state.player, mode = opts.mode || (opts.n != null ? "pick" : "item"), done0 = goalComplete(c, G), changed = [];
  G.steps.forEach((st, i) => { st._key = st._key || G.id + ":" + (st.id || i); });
  if (mode === "pick") {
    const dt = c.deck && templateFor(G.sp), deckStep = () => !!dt && deckStepToward(c, dt);   // TF deck steps (src/tfrandom.js)
    for (let k = 0; k < Math.min(opts.n || 1, TF_STEP_MAX); k++) {
      const open = G.steps.filter(st => !st.free && stepOpen(c, st));
      if (!open.length) {   // the body is done: keep drifting size / weight toward the target while they differ, then a small stat nudge
        const b4 = JSON.stringify([c.height, c.body && c.body.weight, c.body && c.body.tone]); tfDrift(c, G.id);
        if (JSON.stringify([c.height, c.body && c.body.weight, c.body && c.body.tone]) !== b4) { changed.push("drift"); continue; }
        if (speciesNudge(c, G.sp)) { changed.push("nudge"); continue; } break; }   // the body is done: a small stat nudge, not a deck change
      if (dt && rand() < TF_DECK_SHARE && deckStep()) { changed.push("deck"); tfDrift(c, G.id); continue; }
      const st = open[randInt(Math.min(G.pickFrom || 3, open.length))]; if (applyStep(c, st, quiet)) { changed.push(st.id || st._key); tfDrift(c, G.id); } else break;
    }
  } else {
    const limit = Math.min(TF_STEP_MAX, 1 + (G.limit || [2]).filter(x => randInt(x) === 0).length + (opts.bonus || 0));
    for (const st of G.steps) { if (changed.length >= limit) break; if (st.free || !stepOpen(c, st)) continue;
      if (rand() < (st.chance == null ? GOAL_CHANCE : st.chance) && applyStep(c, st, quiet)) { changed.push(st.id || st._key); tfDrift(c, G.id); } }
    if (!changed.length && !G.steps.some(st => !st.free && stepOpen(c, st))) {   // item mode, body done: a use still drifts size / weight toward the target while they differ
      const b4 = JSON.stringify([c.height, c.body && c.body.weight, c.body && c.body.tone]); tfDrift(c, G.id);
      if (JSON.stringify([c.height, c.body && c.body.weight, c.body && c.body.tone]) !== b4) changed.push("drift"); }
    if (!changed.length && G.failsafe !== false) runGoalHook(c, G.failsafe || GOAL_FAILSAFE);
  }
  G.steps.forEach(st => { if (st.free && stepOpen(c, st)) applyStep(c, st, quiet); });
  if (!done0 && goalComplete(c, G)) runGoalHook(c, G.onComplete);
  else if (done0) runGoalHook(c, G.overdose);
  return changed;
}
// ---- the old entry points, now goals
function transformToward(c, formId, n) { return runGoal(c, formId, { mode: "pick", n: n || 1 }); }   // { tf, form, n }: n changes toward a form or variant
function cowgirlTf(c, n, quiet) { return runGoal(c, "cowgirl", { mode: "pick", n: n || 1, quiet }).length; }   // content/goals/cowgirl.js
function applyPressure(formId, n) {
  const p = state.player, F = FORMS[formId] || VARIANTS[formId] || {};
  if (goalComplete(p, formId)) { log(`*Your body is already fully ${F.name || F.label || formId}: the ${formId} pressure has nowhere left to go.*`); return; }
  state.tfPressure[formId] = (state.tfPressure[formId] || 0) + n;
  if (state.tfPressure[formId] >= TF_PRESSURE_THRESHOLD) { state.tfPressure[formId] = 0; log(`*The ${formId} pressure breaks, and the change takes hold.*`); transformToward(p, formId, 1); }
  else log(`*${formId} pressure ${state.tfPressure[formId]}/${TF_PRESSURE_THRESHOLD}.*`);
}
