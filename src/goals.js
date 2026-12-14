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
  if (V) {   // a variant also aims at its own colours and the organ sizes it sets
    Object.keys(own.colors || {}).forEach(w => steps.push({ id: "color_" + w, color: { what: w, value: own.colors[w] } }));
    const to = (what, v, n) => { if (v != null) steps.push({ id: "grow_" + what, size: true, organSize: true, chance: TF_SIZE_CHANCE, grow: { what, n, to: v } }); };
    const O = own.organs || {}; to("cock", O.cock && O.cock.len, 1); to("pussy", O.pussy && O.pussy.depth, 1); to("balls", O.balls && O.balls.size, 1);
  }
  steps.splice(1, 0, ...sizeSteps(V ? spec : Object.assign({ form: id }, F)));   // the goal form's size: height, weight, tone, hips, ass (forms and variants alike), near the front so item mode reaches them early
  return steps;
}
function goalOf(id) {
  if (GOAL_CACHE[id]) return GOAL_CACHE[id];
  const G = GOALS[id] || ((FORMS[id] || VARIANTS[id]) ? { template: id } : null); if (!G) return null;
  const tf = G.template && (FORMS[G.template] || VARIANTS[G.template]) ? (FORMS[G.template] || FORMS[resolveSpec({ variant: G.template }).form]).species : "human";
  return (GOAL_CACHE[id] = Object.assign({}, G, { id, sp: G.template ? tf : null, steps: sizeOverride(G, (G.template ? templateSteps(G.template) : []).concat(G.gender ? genderSteps(G.gender, tf) : [], G.steps || [])) }));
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
  if (st.size) return sizeOpen(c, st);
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
  else if (st.size) ok = sizeApply(c, st, quiet);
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
// ---- goal-form size steps: height, weight, tone, hips, ass as ordinary steps in the same pool as parts (CoC-style: small change limit, each step rolls / is picked).
// A size step moves a random small amount toward its target (TF_SIZE_STEP), never past it. Generated for every form / variant template.
function sizeSteps(spec) {
  const fr = Object.assign({}, spec.build && BUILD_PRESETS[spec.build] || {}, spec.frame || {}), out = [];
  const t = { height: spec.height, weight: fr.weight, tone: fr.tone, hips: fr.hips != null ? fr.hips : TF_SIZE_FRAME_DEFAULT.hips, ass: fr.ass != null ? fr.ass : TF_SIZE_FRAME_DEFAULT.ass };
  Object.keys(t).forEach(w => { if (t[w] != null) out.push({ id: "size_" + w, size: true, chance: TF_SIZE_CHANCE, grow: { what: w, n: 1, to: t[w] } }); });
  out.push(...organSizeSteps(spec));
  return out;
}
// Organ sizes of the goal form: cock length / girth, balls, pussy depth, breasts. Targets from the variant's organs, else the species endowment
// (ENDOW_BASE cockLen / vagDepth; girth and balls from the cock type's shape), else the form's bustF / BREAST_START. A step only applies while the body has that organ.
function organSizeSteps(spec) {
  const F = FORMS[spec.form] || {}, sp = F.species, O = spec.organs || {}, out = [];
  const ct = (O.cock && O.cock.type) || cockTypeFor(sp), pt = (O.pussy && O.pussy.type) || pussyTypeFor(sp);
  const B = ENDOW_BASE[sp] || ENDOW_BASE[(ORGANS.cock[ct] || {}).species] || ENDOW_BASE.human || {}, BP = ENDOW_BASE[sp] || ENDOW_BASE[(ORGANS.pussy[pt] || {}).species] || ENDOW_BASE.human || {};
  const len = O.cock && O.cock.len != null ? O.cock.len : B.cockLen, shape = shapeOfType(ct);
  const t = { cock: len, girth: O.cock && O.cock.girth != null ? O.cock.girth : (len != null ? round1(len * shape.girth) : null),
    balls: O.balls && O.balls.size != null ? O.balls.size : (len != null ? round1(len * shape.ball) : null),
    pussy: O.pussy && O.pussy.depth != null ? O.pussy.depth : BP.vagDepth,
    bust: O.breasts != null ? O.breasts : null };
  ["cock", "girth", "balls", "pussy"].forEach(w => { if (t[w] != null) out.push({ id: "size_" + w, size: true, organSize: true, chance: TF_SIZE_CHANCE, grow: { what: w, n: 1, to: t[w] } }); });
  // breasts: the target depends on the body (female bust or flat male chest), so it is resolved when the step is read
  out.push({ id: "size_bust", size: true, organSize: true, bustAuto: t.bust, form: spec.form, chance: TF_SIZE_CHANCE, grow: { what: "bust", n: 1, to: null } });
  return out;
}
function bustTarget(c, st) {
  if (st.bustAuto != null) return st.bustAuto;
  const F = FORMS[st.form] || {}, fem = !!pussyOf(c) || !hasCock(c);
  return fem ? (F.bustF != null ? F.bustF : BREAST_START.f) : BREAST_START.m;
}
function sizeOverride(G, steps) {   // a goal's own grow step with "to" for a size value replaces the generated target; the generated-style size step takes its place (same pool, same magnitudes)
  const own = (G.steps || []).filter(st => st.grow && st.grow.to != null && (TF_SIZE_STEP[st.grow.what] || TF_ORGAN_STEP[st.grow.what]));
  if (!own.length) return steps;
  const names = own.map(st => st.grow.what);
  const repl = own.map(st => ({ id: st.id, size: true, organSize: !!TF_ORGAN_STEP[st.grow.what], chance: st.chance == null ? TF_SIZE_CHANCE : st.chance, if: st.if, grow: { what: st.grow.what, n: 1, to: st.grow.to } }));
  const rest = steps.filter(st => !own.includes(st) && !(st.size && names.includes(st.grow.what)));
  rest.splice(Math.min(1, rest.length), 0, ...repl);
  return rest;
}
const ORGAN_SIZE = ["cock", "girth", "balls", "pussy", "bust"];
function sizeTarget(c, st) { return st.grow.what === "bust" && st.bustAuto !== undefined ? bustTarget(c, st) : st.grow.to; }
function sizeVal(c, w) {
  if (w === "height") return c.height;
  if (w === "cock") return hasCock(c) ? cockOf(c, 0).len : null;
  if (w === "girth") return hasCock(c) ? cockOf(c, 0).girth : null;
  if (w === "balls") return ballsOf(c) ? ballsOf(c).size : null;
  if (w === "pussy") return pussyOf(c) ? pussyOf(c).depth : null;
  if (w === "bust") { const r = rowsOf(c); return r.length ? bustSize(c) : null; }
  return (c.body || {})[w];
}
function sizeOpen(c, st) {
  if (st.if && !checkCond(st.if, c)) return false;
  const v = sizeVal(c, st.grow.what), to = sizeTarget(c, st); if (v == null || to == null) return false;
  if (Math.abs(v - to) <= 0.05) return false;
  // waypoint steps (cowgirl bust 14, then bust_more 18, which has an if): once this target is reached, a later conditional step of the same measure takes over
  const G = st._goal;
  if (G && !st.if && G.steps.some(o => o !== st && o.size && o.if && o.grow && o.grow.what === st.grow.what && o.grow.to != null && ((o.grow.to > to && v >= to) || (o.grow.to < to && v <= to)) && checkCond(o.if, c))) return false;
  return true;
}
function sizeApply(c, st, quiet) {
  const w = st.grow.what, to = sizeTarget(c, st), v = sizeVal(c, w); if (v == null || to == null || Math.abs(v - to) <= 0.05) return false;
  const R = TF_SIZE_STEP[w] || TF_ORGAN_STEP[w] || [1, 1];
  const mag = Math.max(R[0] + rand() * (R[1] - R[0]), Math.abs(to - v) * ((TF_SIZE_FAR[w] != null ? TF_SIZE_FAR[w] : TF_ORGAN_FAR) || 0)), up = to > v;
  let nv = up ? Math.min(to, v + mag) : Math.max(to, v - mag);
  if (ORGAN_SIZE.includes(w)) nv = Math.round(nv * 10) / 10; else nv = Math.round(nv);
  if (Math.abs(nv - v) < 0.05) nv = up ? Math.min(to, v + 0.1) : Math.max(to, v - 0.1);
  if (w === "height") c.height = Math.max(HEIGHT_MIN, nv);
  else if (w === "cock") { const k = cockOf(c, 0); k.len = nv; }
  else if (w === "girth") cockOf(c, 0).girth = nv;
  else if (w === "balls") ballsOf(c).size = nv;
  else if (w === "pussy") pussyOf(c).depth = nv;
  else if (w === "bust") { const r = rowsOf(c); const big = r.reduce((a, x) => (x.size || 0) > (a.size || 0) ? x : a, r[0]); big.size = Math.max(0, Math.round(nv)); }
  else c.body[w] = nv;
  if (!quiet && c === state.player && US.tfSize && US.tfSize[w]) log("*" + (up ? US.tfSize[w].up : US.tfSize[w].down) + "*");
  return true;
}
// pick mode: the first pickFrom open part steps (default 3, keeps part priority) plus every open size step, picked by weight (part 1, size step TF_SIZE_WEIGHT)
function pickStep(open, G) {   // among the first pickFrom open steps (default 3, keeps part priority)
  return open[randInt(Math.min(G.pickFrom || 3, open.length))];
}
// exploding count: base changes, then each success has TF_EXPLODE_CHANCE to add one more, chained, up to TF_EXPLODE_CAP
function explodeCount(base) { let n = Math.max(0, base); for (let i = 0; i < n && n < TF_EXPLODE_CAP; i++) if (rand() < TF_EXPLODE_CHANCE) n++; return n; }

// runGoal(c, id, { mode: "item" | "pick", n, bonus, quiet }) -> the ids of the steps that changed something
function runGoal(c, id, opts) {
  opts = opts || {}; const G = goalOf(id); if (!G) return [];
  const quiet = !!opts.quiet || c !== state.player, mode = opts.mode || (opts.n != null ? "pick" : "item"), done0 = goalComplete(c, G), changed = [];
  G.steps.forEach((st, i) => { st._key = st._key || G.id + ":" + (st.id || i); });
  G.steps.forEach(st => { st._goal = G; });
  // Two slots per use: PART (parts, organs, colours, deck steps) and SIZE (height, weight, tone, hips, ass). Each is an exploding count.
  const partsOpen = () => G.steps.filter(st => !st.free && !st.size && stepOpen(c, st));
  const sizeOpen = () => G.steps.filter(st => !st.free && st.size && stepOpen(c, st));
  if (mode === "pick") {
    const dt = c.deck && templateFor(G.sp), deckStep = () => !!dt && deckStepToward(c, dt);   // TF deck steps (src/tfrandom.js)
    const partN = explodeCount(Math.min(opts.n || 1, TF_STEP_MAX));
    for (let k = 0; k < partN; k++) {
      const open = partsOpen();
      if (!open.length) { if (sizeOpen().length) break; if (speciesNudge(c, G.sp)) { changed.push("nudge"); continue; } break; }   // the body is done: a small stat nudge, not a deck change
      if (dt && rand() < TF_DECK_SHARE && deckStep()) { changed.push("deck"); continue; }
      const st = pickStep(open, G); if (applyStep(c, st, quiet)) changed.push(st.id || st._key); else break;
    }
  } else {
    const limit = explodeCount(Math.min(TF_STEP_MAX, 1 + (G.limit || [2]).filter(x => randInt(x) === 0).length + (opts.bonus || 0)));
    let got = 0;
    for (const st of G.steps) { if (got >= limit) break; if (st.free || st.size || !stepOpen(c, st)) continue;
      if (rand() < (st.chance == null ? GOAL_CHANCE : st.chance) && applyStep(c, st, quiet)) { changed.push(st.id || st._key); got++; } }
  }
  // size slot
  const sizeN = explodeCount(TF_SIZE_BASE);
  for (let k = 0; k < sizeN; k++) {
    const open = sizeOpen(); if (!open.length) break;
    const st = mode === "item" ? open.find(x => rand() < (x.chance == null ? TF_SIZE_CHANCE : x.chance)) : open[randInt(open.length)];
    if (!st) { if (mode === "item") continue; break; }
    if (applyStep(c, st, quiet)) changed.push(st.id || st._key);
  }
  if (mode !== "pick" && !changed.length && G.failsafe !== false) runGoalHook(c, G.failsafe || GOAL_FAILSAFE);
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
