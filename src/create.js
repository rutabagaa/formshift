// Character creation: a clinical step sequence in the main UI (scene text + option buttons), in the style of CoC / TiTS.
// Replaces the floating overlay. One short prompt per step, a running summary, Back, and a final confirm that reuses describeBody.
// state.mode === "create"; state.create = { step, opts }. The existing intro (intro_pencreak / intro_currents) starts only after confirm.
// Writer copy lives on US.create (src/strings.js).
const CREATE_DEFAULTS = { name: "", pro: "she", orient: "both", origin: "human", sex: "f", torso: "lean", height: "average",
  breasts: "average", ass: "average", cock: "average", girth: "average", balls: "average", vagDepth: "average", vagLoose: "average",
  skin: "pale", background: null };
const CREATE_HEIGHT = { short: -28, average: 0, tall: 25 };   // added to the origin's height, enough to land in small / average / large
const CREATE_NUMS = {   // creation picks (body numbers have floors only: ENDOW_FLOORS)
  breasts: { small: 1, average: 3, large: 6 },
  ass: { small: 3, average: 5, large: 7 },
  cock: { small: 3.5, average: 6, large: 8 },
  girth: { slim: 0.85, average: 1, thick: 1.15 },
  balls: { small: 0.7, average: 1, heavy: 1.4 },
  vagDepth: { shallow: 4, average: 6, deep: 8 },
  vagLoose: { tight: 1, average: 2, loose: 3 }
};
const CREATE_SKINS = ["pale", "fair", "tan", "brown", "dark"];
const CREATE_BG = {
  harbour:   { stats: { might: 5, grace: 5 }, coin: 5, flag: "bg_harbour" },
  clerk:     { stats: { wit: 5, will: 5 }, coin: 8, flag: "bg_clerk" },
  busker:    { stats: { charm: 5, luck: 5 }, coin: 5, flag: "bg_busker" },
  runner:    { stats: { luck: 5, grace: 5 }, coin: 10, flag: "bg_runner" }
};
const createName = o => (o && o.name && String(o.name).trim()) ? String(o.name).trim().slice(0, 24) : "Wanderer";
function createSteps(o) {
  const steps = ["origin", "name", "build", "height", "sex"];
  steps.push("ass");
  if (o.sex === "f") steps.push("breasts", "vagDepth", "vagLoose");
  else steps.push("cock", "girth", "balls");
  if ((ORIGINS[o.origin] || {}).covering !== "orc") steps.push("skin");
  steps.push("orient", "background", "confirm");
  return steps;
}
function createHeightCm(o) { return (ORIGINS[o.origin] || ORIGINS.human).height + (CREATE_HEIGHT[o.height] || 0); }
// The creation picks as body-spec overrides (src/anatomy.js makeCreature): frame ass / hips and the organs for the chosen sex.
// girth / balls picks are multipliers on the human shape for that length.
function createSpec(o) {
  const n = CREATE_NUMS, S = GENITAL_SHAPE.human, frame = { ass: n.ass[o.ass], hips: n.ass[o.ass] }, organs = {};
  if (o.sex === "m") { const len = n.cock[o.cock]; organs.cock = { len, girth: Math.round(len * S.girth * n.girth[o.girth] * 10) / 10 }; organs.balls = { size: Math.round(len * S.ball * n.balls[o.balls] * 10) / 10 }; }
  else { organs.breasts = n.breasts[o.breasts]; organs.pussy = { depth: n.vagDepth[o.vagDepth], loose: n.vagLoose[o.vagLoose] }; }
  return { frame, organs };
}
function characterFromOpts(opts) {   // the starting body for a new run (creation confirm, skipIntro, a New run after a bad end)
  const raw = opts || {}, o = Object.assign({}, CREATE_DEFAULTS, raw);
  if (!raw.background) o.background = null;   // skipIntro / an old New run has no background unless one was confirmed
  const bg = CREATE_BG[o.background], origin = ORIGINS[o.origin] ? o.origin : "human";
  const c = makeCreature({ form: "human", sex: o.sex === "m" ? "m" : "f", origin, orient: ORIENTATIONS[o.orient] ? o.orient : "both",
    name: createName(o), pro: PRONOUNS[o.pro] ? o.pro : null, build: BUILD_PRESETS[o.torso] ? o.torso : (ORIGINS[origin] || {}).build, height: createHeightCm(o),
    frame: createSpec(o).frame, organs: createSpec(o).organs, hpFrac: 1, mental: 70, coin: 20 + ((bg && bg.coin) || 0) });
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
  bits.push((ORIGINS[o.origin] || {}).label || o.origin);
  bits.push((PRONOUNS[o.pro] ? (US.proOpts.find(p => p[0] === o.pro) || [o.pro, o.pro])[1] : o.pro));
  if (o.torso) bits.push(o.torso);
  if (o.height) bits.push(L.heightSize[o.height] || o.height);
  bits.push(o.sex === "m" ? L.sexM : L.sexF);
  if (o.sex === "f") bits.push(L.bust[o.breasts], L.ass[o.ass]);
  else bits.push(L.cock[o.cock], L.ass[o.ass]);
  if ((ORIGINS[o.origin] || {}).covering !== "orc" && o.skin) bits.push(o.skin + " skin");
  bits.push(L.into[o.orient] || o.orient);
  if (o.background && L.bg[o.background]) bits.push(L.bg[o.background]);
  const nm = (o.name || "").trim();
  return (nm ? nm + " — " : "") + bits.join(", ");
}
function createStepId() { const o = state.create.opts, steps = createSteps(o); return steps[clamp(state.create.step, 0, steps.length - 1)]; }
function logCreateStep() {
  const o = state.create.opts, id = createStepId(), L = US.create;
  state.log = [];
  if (id === "confirm") {
    log(L.confirmAsk);
    describeBody(state.player).forEach(p => log(p));
    if (o.background && L.bgLine[o.background]) log(L.bgLine[o.background]);
  } else {
    log(L.prompt[id] || id);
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
  else if (id === "sex") { add("sex:f", L.sexF); add("sex:m", L.sexM); }
  else if (id === "ass") ["small", "average", "large"].forEach(k => add("ass:" + k, L.ass[k]));
  else if (id === "breasts") ["small", "average", "large"].forEach(k => add("breasts:" + k, L.bust[k]));
  else if (id === "cock") ["small", "average", "large"].forEach(k => add("cock:" + k, L.cock[k]));
  else if (id === "girth") ["slim", "average", "thick"].forEach(k => add("girth:" + k, L.girth[k]));
  else if (id === "balls") ["small", "average", "heavy"].forEach(k => add("balls:" + k, L.balls[k]));
  else if (id === "vagDepth") ["shallow", "average", "deep"].forEach(k => add("vagDepth:" + k, L.vagDepth[k]));
  else if (id === "vagLoose") ["tight", "average", "loose"].forEach(k => add("vagLoose:" + k, L.vagLoose[k]));
  else if (id === "skin") CREATE_SKINS.forEach(k => add("skin:" + k, L.skin[k]));
  else if (id === "orient") Object.keys(ORIENTATIONS).forEach(k => add("orient:" + k, L.orient[k]));
  else if (id === "background") Object.keys(CREATE_BG).forEach(k => add("background:" + k, L.bg[k]));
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
  else if (field === "torso" || field === "height" || field === "sex" || field === "ass" || field === "breasts" || field === "cock" || field === "girth" || field === "balls" || field === "vagDepth" || field === "vagLoose" || field === "skin" || field === "orient" || field === "background") {
    state.create.opts[field] = value;
  } else return;
  const steps = createSteps(state.create.opts), cur = field === "pro" ? "name" : field, i = steps.indexOf(cur);
  state.create.step = (i < 0 ? state.create.step : i) + 1;
  if (state.create.step >= steps.length) state.create.step = steps.length - 1;
  applyCreateBody(); logCreateStep();
}
function finishCreate() {
  const o = state.create.opts, bg = CREATE_BG[o.background];
  applyCreateBody();
  const p = state.player;
  sessionOpts = Object.assign({}, o, { name: p.name, create: false, skipIntro: false });
  if (bg) state.flags[bg.flag] = true;
  state.identity = { orig: { name: p.name, pro: p.pro, orient: p.orient, origin: o.origin, sex: o.sex, date: dateText(1) }, byCorr: false, byTheft: false, theftAs: null, corrAs: null, eventAs: null };
  state.create = null;
  state.log = [];
  log(`*Formshift v${GAME_VERSION}.*`);
  runScene("intro_pencreak");
}
function applyCreateFlags(opts) {   // used by newGame when skipIntro or a New run already has a finished character
  if (opts && opts.background && CREATE_BG[opts.background]) state.flags[CREATE_BG[opts.background].flag] = true;
}
