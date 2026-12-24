// Character creation: a clinical step sequence in the main UI (scene text + option buttons), in the style of CoC / TiTS.
// Replaces the floating overlay. One short prompt per step, a running summary, Back, and a final confirm that reuses describeBody.
// state.mode === "create"; state.create = { step, opts }. The existing intro (intro_pencreak / intro_currents) starts only after confirm.
// Writer copy lives on US.create (src/strings.js).
// The options are DATA (content/creation/presets.js -> CREATE.sex / CREATE.background / CREATE.prompt); this file only walks them.
// Steps: origin (species), name + pronouns, build, height, sex (a flavoured preset), shape (that sex's few size presets), skin, orientation, background (origin story), confirm.
const CREATE_DEFAULTS = { name: "", pro: "she", orient: "both", origin: "human", sex: "f", shape: null, torso: "lean", height: "average", skin: "pale", background: null };
const CREATE_HEIGHT = { short: -28, average: 0, tall: 25 };   // added to the origin's height, enough to land in small / average / large
const CREATE_SKINS = ["pale", "fair", "tan", "brown", "dark"];
const CREATE_NAME_FALLBACK = "Wanderer";   // no name typed: this one
const createName = o => (o && o.name && String(o.name).trim()) ? String(o.name).trim().slice(0, 24) : CREATE_NAME_FALLBACK;
const createSexOf = o => CREATE.sex[o && o.sex] || (o && o.sex === "m" ? CREATE.sex.m : CREATE.sex.f);   // old opts: sex "m" | "f"
const createShapeOf = o => { const sx = createSexOf(o); return sx.shapes[o && o.shape] || sx.shapes[sx.def] || sx.shapes[Object.keys(sx.shapes)[0]]; };
function createSteps(o) {
  const steps = ["origin", "name", "build", "height", "sex", "shape"];
  if ((ORIGINS[o.origin] || {}).covering !== "orc") steps.push("skin");
  steps.push("orient", "background", "confirm");
  return steps;
}
function createHeightCm(o) { return (ORIGINS[o.origin] || ORIGINS.human).height + (CREATE_HEIGHT[o.height] || 0); }
// The sex + shape picks as body-spec overrides (src/anatomy.js makeCreature): frame ass / hips and the organs the shape names.
// Cock girth and balls are multipliers on the human shape for that length.
function createSpec(o) {
  const S = GENITAL_SHAPE.human, sx = createSexOf(o), sh = createShapeOf(o), frame = { ass: sh.ass, hips: sh.ass }, organs = {};
  if (sh.len != null) { organs.cock = { len: sh.len, girth: Math.round(sh.len * S.girth * (sh.thick || 1) * 10) / 10 }; organs.balls = { size: Math.round(sh.len * S.ball * (sh.balls || 1) * 10) / 10 }; }
  if (sh.depth != null) organs.pussy = { depth: sh.depth, loose: sh.loose != null ? sh.loose : 2 };
  if (sx.flat) organs.breasts = BREAST_START.m; else if (sh.breasts != null) organs.breasts = sh.breasts;
  return { frame, organs };
}
function characterFromOpts(opts) {   // the starting body for a new run (creation confirm, skipIntro, a New run after a bad end)
  const raw = opts || {}, o = Object.assign({}, CREATE_DEFAULTS, raw);
  if (!raw.background) o.background = null;   // skipIntro / an old New run has no background unless one was confirmed
  const bg = CREATE.background[o.background], origin = ORIGINS[o.origin] ? o.origin : "human", spec = createSpec(o);
  const c = makeCreature({ form: "human", sex: createSexOf(o).base, origin, orient: ORIENTATIONS[o.orient] ? o.orient : "both",
    name: createName(o), pro: PRONOUNS[o.pro] ? o.pro : null, build: BUILD_PRESETS[o.torso] ? o.torso : (ORIGINS[origin] || {}).build, height: createHeightCm(o),
    frame: spec.frame, organs: spec.organs, hpFrac: 1, coin: 20 + ((bg && bg.coin) || 0) });
  if (o.skin && CREATE_SKINS.indexOf(o.skin) >= 0 && (ORIGINS[origin] || {}).covering !== "orc") c.colors = Object.assign({}, c.colors || {}, { skin: o.skin });
  if (bg && bg.stats) Object.keys(bg.stats).forEach(s => { c.stats[s] = Math.max(0, (c.stats[s] || 0) + bg.stats[s]); });
  return c;
}
function applyCreateBody() {
  if (!state || !state.create) return;
  state.player = characterFromOpts(state.create.opts);
  START_GEAR.forEach(id => { const g = addGear(state.player, id); if (g) equipGear(state.player, g.u, true); });
  state.player.deckSeen = deckIds(state.player);
}
function createSummary(o) {   // a short running preview of what has been picked so far
  o = o || (state.create && state.create.opts) || CREATE_DEFAULTS;
  const L = US.create, bits = [];
  // only fields whose step the player has already passed (defaults of later steps stay hidden)
  const steps = createSteps(o), at = state.create ? clamp(state.create.step, 0, steps.length - 1) : steps.length, done = st => steps.indexOf(st) >= 0 && steps.indexOf(st) < at;
  if (done("origin")) bits.push((ORIGINS[o.origin] || {}).label || o.origin);
  if (done("name")) bits.push((PRONOUNS[o.pro] ? (US.proOpts.find(p => p[0] === o.pro) || [o.pro, o.pro])[1] : o.pro));
  if (done("build") && o.torso) bits.push(o.torso);
  if (done("height") && o.height) bits.push(L.heightSize[o.height] || o.height);
  if (done("sex")) bits.push(createSexOf(o).label);
  if (done("shape")) bits.push(createShapeOf(o).label);
  if (done("skin") && (ORIGINS[o.origin] || {}).covering !== "orc" && o.skin) bits.push(o.skin + " skin");
  if (done("orient")) bits.push(L.into[o.orient] || o.orient);
  if (CREATE.background[o.background]) bits.push(CREATE.background[o.background].label);
  const nm = done("name") ? (o.name || "").trim() : "";
  return (nm ? nm + " - " : "") + bits.join(", ");
}
function createStepId() { const o = state.create.opts, steps = createSteps(o); return steps[clamp(state.create.step, 0, steps.length - 1)]; }
function logCreateStep() {
  const o = state.create.opts, id = createStepId(), L = US.create;
  state.log = [];
  if (id === "confirm") {
    log(L.confirmAsk);
    describeBody(state.player).forEach(p => log(p));
    if (CREATE.background[o.background]) log(CREATE.background[o.background].line);
  } else {
    log((CREATE.prompt[id] && CREATE.prompt[id].text) || L.prompt[id] || id);
    if (id === "sex") Object.keys(CREATE.sex).forEach(k => log(CREATE.sex[k].label + ": " + CREATE.sex[k].line));
    if (id === "shape") { log(createSexOf(o).line); Object.keys(createSexOf(o).shapes).forEach(k => log(createSexOf(o).shapes[k].label + ": " + createSexOf(o).shapes[k].line)); }
    log("*" + createSummary(o) + "*");
  }
}
function beginCreation() {   // Menu > New: start a draft run in create mode (no intro, no identity.orig yet)
  const seed = (Date.now() ^ (Math.random() * 4294967296)) >>> 0;
  sessionOpts = Object.assign({}, CREATE_DEFAULTS);
  newGame(Object.assign({ seed, create: true }, CREATE_DEFAULTS));
  state.mode = "create";
  state.create = { step: 0, opts: Object.assign({}, CREATE_DEFAULTS) };
  applyCreateBody();
  logCreateStep();
}
function createChoices() {
  if (!state.create) return [];
  const o = state.create.opts, id = createStepId(), L = US.create, out = [], add = (cid, text) => out.push({ id: cid, text, ok: true });
  if (id === "origin") Object.keys(ORIGINS).forEach(k => add("origin:" + k, L.origin[k] || ORIGINS[k].label));
  else if (id === "name") US.proOpts.forEach(([k, lab]) => add("pro:" + k, lab));
  else if (id === "build") ["lean", "wiry", "soft", "stocky"].forEach(k => add("torso:" + k, L.build[k]));
  else if (id === "height") ["short", "average", "tall"].forEach(k => add("height:" + k, L.height[k]));
  else if (id === "sex") Object.keys(CREATE.sex).forEach(k => add("sex:" + k, CREATE.sex[k].label));
  else if (id === "shape") Object.keys(createSexOf(o).shapes).forEach(k => add("shape:" + k, createSexOf(o).shapes[k].label));
  else if (id === "skin") CREATE_SKINS.forEach(k => add("skin:" + k, L.skin[k]));
  else if (id === "orient") Object.keys(ORIENTATIONS).forEach(k => add("orient:" + k, L.orient[k]));
  else if (id === "background") Object.keys(CREATE.background).forEach(k => add("background:" + k, CREATE.background[k].label));
  else if (id === "confirm") add("confirm", L.confirmYes);
  if (state.create.step > 0) add("back", L.back);
  return out;
}
const createNeedsName = () => !!(state.create && createStepId() === "name");
function createReadName() {
  const el = typeof document !== "undefined" && document.getElementById("cName");
  if (el) state.create.opts.name = String(el.value || "").trim().slice(0, 24);
}
function chooseCreate(id) {
  if (!state.create) return;
  if (id === "back") {
    createReadName();
    const steps = createSteps(state.create.opts), cur = createStepId(), i = steps.indexOf(cur);
    state.create.step = Math.max(0, (i < 0 ? state.create.step : i) - 1);
    applyCreateBody(); logCreateStep(); return;
  }
  if (id === "confirm") { finishCreate(); return; }
  const [field, value] = id.split(":");
  if (field === "pro") { createReadName(); state.create.opts.pro = value; }
  else if (field === "origin") { state.create.opts.origin = value; if (ORIGINS[value] && ORIGINS[value].build) state.create.opts.torso = ORIGINS[value].build; }
  else if (field === "sex") { state.create.opts.sex = value; state.create.opts.shape = null; }   // a new sex: back to its default shape until one is picked
  else if (field === "torso" || field === "height" || field === "shape" || field === "skin" || field === "orient" || field === "background") {
    state.create.opts[field] = value;
  } else return;
  const steps = createSteps(state.create.opts), cur = field === "pro" ? "name" : field, i = steps.indexOf(cur);
  state.create.step = (i < 0 ? state.create.step : i) + 1;
  if (state.create.step >= steps.length) state.create.step = steps.length - 1;
  applyCreateBody(); logCreateStep();
}
function finishCreate() {
  const o = state.create.opts, bg = CREATE.background[o.background];
  applyCreateBody();
  const p = state.player;
  sessionOpts = Object.assign({}, o, { name: p.name, create: false, skipIntro: false });
  if (bg) state.flags[bg.flag] = true;
  state.identity = { orig: Object.assign({ name: p.name, pro: p.pro, orient: p.orient, origin: o.origin, sex: createSexOf(o).base, date: dateText(1) }, origExtra(p)), byCorr: false, byTheft: false, theftAs: null, corrAs: null, eventAs: null };
  state.create = null;
  state.log = [];
  log(`*Formshift v${GAME_VERSION}.*`);
  runScene("intro_pencreak");
}
function applyCreateFlags(opts) {   // used by newGame when skipIntro or a New run already has a finished character
  if (opts && opts.background && CREATE.background[opts.background]) state.flags[CREATE.background[opts.background].flag] = true;
}
