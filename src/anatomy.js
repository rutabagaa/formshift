// ---------------------------------------------------------------- src/anatomy.js: THE body data model (docs/BODY_SYSTEM.md)
// One schema for every creature: the player, NPCs, foes, swap records and thieves. Read and change a body ONLY through the helpers here.
//   c.parts   { head, covering, arms, lowerBody, tail, wings, horns }          species parts (FS.part); stored
//   c.body    { weight, tone, belly, hips, ass,                                 frame (no tops except tone 0-100)
//               stretchV, stretchA, stretchM, gapeV, gapeVT }                   hole state (permanent stretch, temporary gape)
//   c.organs  { cocks: [{ type, len, girth, color? }], balls: null | { count, size, type? }, pussy: null | { type, depth, loose, color? },
//               breastRows: [{ size, type? }] (row 0 always there; size in cups), anus: { loose 1-5, t } }
//   c.height (cm), c.sizeCat (pinned size), c.colors { skin, fur, hair, eyes, cock }, c.traits, c.capMods, c.variant, c.label, c.race
// Derived, never stored: gender (male | female | herm | neuter), the build word (torso display part), chest and rump display parts, tags.
// Rules (brandy t163u): balls need a cock (the last cock going takes them; they can't be added without one); sizes have floors only.

// ---- body specs and variants: makeCreature(spec). A spec = { variant | form, sex, origin, parts, build | frame, organs, height, size, colors, traits, capMods,
// bodyStats, label, race, name, pro, ... }. A variant (FS.variant) is a named spec with a `base` (form or variant id); the chain merges base first, then overrides.
const SPEC_MERGE = ["parts", "frame", "colors", "capMods", "bodyStats", "stats"];
function mergeOrganSpec(a, b) {
  const r = Object.assign({}, a || {});
  Object.keys(b || {}).forEach(k => { const v = b[k];
    r[k] = ["cock", "pussy", "balls", "anus"].includes(k) && v !== null && typeof v === "object" && !Array.isArray(v) && r[k] ? Object.assign({}, r[k], v) : v; });
  return r;
}
function resolveSpec(spec) {
  spec = spec || {}; const chain = []; let v = spec.variant, n = 0, form = spec.form;
  while (v && n++ < 10) { const V = VARIANTS[v]; if (!V) throw new Error(`unknown body variant "${v}"`); chain.unshift(V); if (VARIANTS[V.base]) v = V.base; else { form = form || V.base; v = null; } }
  const out = {};
  chain.concat([spec]).forEach(s => Object.keys(s).forEach(k => {
    if (k === "base") return;
    if (SPEC_MERGE.includes(k)) out[k] = Object.assign({}, out[k], s[k]);
    else if (k === "organs") out.organs = mergeOrganSpec(out.organs, s.organs);
    else if (k === "traits" && Array.isArray(s[k])) out.traits = (out.traits || []).concat(s[k].filter(t => !(out.traits || []).includes(t)));
    else out[k] = s[k];
  }));
  out.form = form || out.form || "human"; out.variant = spec.variant || null;
  return out;
}
const round1 = n => Math.round(n * 10) / 10;
const shapeOfType = type => { const D = ORGANS.cock[type]; return (D && D.shape) || GENITAL_SHAPE[(D || {}).species] || GENITAL_SHAPE.human; };
const cockTypeFor = sp => (SPECIES_ORGAN[sp] && SPECIES_ORGAN[sp].cock) || (ORGANS.cock[sp] ? sp : "human"), pussyTypeFor = sp => (SPECIES_ORGAN[sp] && SPECIES_ORGAN[sp].pussy) || (ORGANS.pussy[sp] ? sp : "human");
function newCock(type, o) { o = o || {}; const B = ENDOW_BASE[(ORGANS.cock[type] || {}).species] || ENDOW_BASE.human, len = o.len != null ? o.len : B.cockLen;
  const ck = { type, len, girth: o.girth != null ? o.girth : round1(len * shapeOfType(type).girth) }; if (o.color) ck.color = o.color; return ck; }
function newBalls(ck, o) { o = o || {}; const sw = ck && (organDef("cock", ck.type) || {}).swell;   // a cock type may carry a swell trait (tanuki)
  return Object.assign({ count: 2, size: round1((ck ? ck.len * shapeOfType(ck.type).ball : 1.7)) }, sw ? { swell: JSON.parse(JSON.stringify(sw)) } : {}, o); }
function newPussy(type, o) { o = o || {}; const B = ENDOW_BASE[(ORGANS.pussy[type] || {}).species] || ENDOW_BASE.human; return Object.assign({ type, depth: B.vagDepth, loose: B.vagLoose }, o, { type: o.type || type }); }
// The organs a spec asks for: the sex preset for the form's species, then the spec's organ patches.
//   organs.cocks: [..] replaces the list; organs.cock: patch (or add) the primary; organs.balls / pussy: patch, or null for none; organs.breasts: row-0 cups;
//   organs.breastRows: [..] replaces the rows; organs.anus: patch. Balls follow the primary cock unless given. No cock: no balls.
function buildOrgans(sp, sx, s, F) {
  s = s || {}; const hasC = sx === "m" || sx === "herm", hasP = sx === "f" || sx === "herm";
  const o = { cocks: hasC ? [newCock(cockTypeFor(sp))] : [], balls: null, pussy: hasP ? newPussy(pussyTypeFor(sp)) : null,
    breastRows: [{ size: hasP ? (F && F.bustF != null ? F.bustF : BREAST_START.f) : BREAST_START.m }], anus: { loose: 1 } };
  const fill = x => newCock(x.type || cockTypeFor(sp), x);
  if (s.cocks) o.cocks = s.cocks.map(fill);
  if (s.cock === null) o.cocks = [];
  else if (s.cock) { const cur = o.cocks[0], patch = Object.assign({}, cur || {}, s.cock); if (s.cock.len != null && s.cock.girth == null) delete patch.girth; o.cocks[0] = fill(patch); }
  o.balls = o.cocks.length ? newBalls(o.cocks[0]) : null;
  if (s.balls === null) o.balls = null; else if (s.balls && o.cocks.length) o.balls = Object.assign(o.balls, s.balls);
  if (s.pussy === null) o.pussy = null; else if (s.pussy) o.pussy = newPussy(s.pussy.type || (o.pussy && o.pussy.type) || pussyTypeFor(sp), Object.assign({}, o.pussy || {}, s.pussy));
  if (s.breastRows) o.breastRows = s.breastRows.map(r => Object.assign({ size: 0 }, r));
  if (s.breasts != null) o.breastRows[0].size = s.breasts;
  if (s.anus) Object.assign(o.anus, s.anus);
  return o;
}
function makeCreature(o0) {
  const o = resolveSpec(o0), f = FORMS[o.form], sx = o.sex || "m", og = ORIGINS[o.origin || "human"];
  if (!f) throw new Error(`unknown form "${o.form}"`);
  const useOrigin = o.form === "human" && og;   // an origin only sets the starting human-shaped body; transformations replace any of it
  const parts = {}; VISIBLE.forEach(s => { parts[s] = s === "horns" ? "none" : undefined; });
  Object.assign(parts, pickObj(f.parts, VISIBLE), useOrigin ? { head: og.head, covering: og.covering } : {}, pickObj(o.parts, VISIBLE));
  Object.keys(parts).forEach(s => { if (parts[s] === undefined) delete parts[s]; });
  const fem = sx === "f" || sx === "herm";
  const body = Object.assign({ belly: 0, hips: fem ? 5 : 3, ass: fem ? 5 : 3 }, BUILD_PRESETS[o.build || (useOrigin ? og.build : f.build)] || BUILD_PRESETS.lean, f.frame || {}, o.frame || {},
    { stretchV: 0, stretchA: 0, stretchM: 0, gapeV: 0 }, pickObj(o.frame, ["stretchV", "stretchA", "stretchM"]));
  const c = { label: o.label || f.name, name: o.name || "", pro: o.pro || (fem ? "she" : "he"), orient: o.orient || "both", origin: o.origin || "human",
    stats: Object.assign({}, (og && og.stats) || { might: STAT_BASE_DEFAULT, grace: STAT_BASE_DEFAULT, wit: STAT_BASE_DEFAULT, will: STAT_BASE_DEFAULT, charm: STAT_BASE_DEFAULT, luck: STAT_BASE_DEFAULT }, o.stats || {}),
    caps: CAP_KEYS.reduce((m, k) => { m[k] = STAT_CAP_DEFAULT; return m; }, {}),
    parts, body, organs: buildOrgans(f.species, sx, mergeOrganSpec(f.organs, o.organs), f), height: o.height || (useOrigin ? og.height : f.height),
    hp: 1, lust: o.lust || 0, corruption: o.corruption || 0, strain: 0, levelPicks: [], levelPending: 0, coin: o.coin == null ? 10 : o.coin, items: {}, gear: [], deck: baselineDeck(), curses: [], level: o.level || 1, xp: 0, felt: {}, libido: o.libido == null ? LIBIDO_BASE : o.libido, kinks: [], moves: [], learned: [] };
  if (o.colors) c.colors = Object.assign({}, o.colors);
  if (o.capMods) c.capMods = Object.assign({}, o.capMods);
  if (o.variant) c.variant = o.variant;
  if (o.fem != null) c.fem = o.fem;   // the stored femininity offset (femOf)
  if (o.race) c.race = o.race;
  if (o.traits) c.traits = o.traits.slice(); if (o.bodyName) c.bodyName = o.bodyName; if (o.bodyStats) c.bodyStats = Object.assign({}, o.bodyStats);
  if (o.size && SIZE_IDX[o.size] != null) c.sizeCat = o.size;   // an NPC / enemy body may pin its size category instead of reading its height
  c.hp = Math.round(derive(c).maxHp * (o.hpFrac || 1));
  return c;
}
const pickObj = (o, keys) => { const r = {}; if (o) keys.forEach(k => { if (o[k] !== undefined) r[k] = o[k]; }); return r; };

// ---- reading organs
const organsOf = c => (c && c.organs) || { cocks: [], balls: null, pussy: null, breastRows: [{ size: 0 }], anus: { loose: 1 } };
const cocksOf = c => organsOf(c).cocks || [];
const cockOf = (c, i) => cocksOf(c)[i || 0] || null;            // the primary cock is cocks[0]: [cock], [cockadj], fit and the sheet read it
const hasCock = c => cocksOf(c).length > 0;
const pussyOf = c => organsOf(c).pussy || null;
const ballsOf = c => (hasCock(c) && organsOf(c).balls) || null;
const rowsOf = c => organsOf(c).breastRows || [{ size: 0 }];
const bustSize = c => Math.max(0, ...rowsOf(c).map(r => r.size || 0));   // the biggest row (cups)
const analLoose = c => (organsOf(c).anus || {}).loose || 1;
const biggestCock = c => cocksOf(c).reduce((a, k) => (!a || k.len > a.len ? k : a), null);
const organDef = (kind, type) => (ORGANS[kind] && ORGANS[kind][type]) || null;
const organName = (kind, type) => (organDef(kind, type) || {}).name || type || "";
// A cock type covers balls in its own desc: set mentionsBalls: true, or wrap them in `[if balls]...[/if]` (the wrap is itself the flag). describeBody then skips US.lookBalls.
const mentionsBalls = d => !!(d && (d.mentionsBalls || /\[if\s+balls\]/i.test(d.desc || "")));
// "cock:bull" style references (flags such as retriever_took; hasTag "cock:bull" = any cock of that type)
const organRefName = ref => { const [k, t] = String(ref || "").split(":"); return t ? organName(k, t) : ""; };
const primaryOrganRef = c => (hasCock(c) ? "cock:" + cockOf(c).type : pussyOf(c) ? "pussy:" + pussyOf(c).type : "");
// The organs in words for sheets: "two bull cocks, cow pussy" (none: "nothing")
function sexWords(c) { const ks = cocksOf(c), out = [];
  const byType = {}; ks.forEach(k => { byType[k.type] = (byType[k.type] || 0) + 1; });
  Object.keys(byType).forEach(t => out.push(byType[t] > 1 ? `${countWord(byType[t])} ${organName("cock", t)}s` : organName("cock", t)));
  if (pussyOf(c)) out.push(organName("pussy", pussyOf(c).type)); return out.join(", ") || "nothing"; }
const countWord = n => (["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] || String(n));
// [cocks]: a per-type list in first-seen order, e.g. "an equine cock and a canine cock", "two equine cocks and a human cock". One cock of one type is just the name (same as [cock]).
function cocksList(c) {
  const counts = [], seen = {};
  cocksOf(c).forEach(k => { if (seen[k.type] != null) counts[seen[k.type]].n++; else { seen[k.type] = counts.length; counts.push({ n: 1, name: organName("cock", k.type) }); } });
  if (!counts.length) return "";
  if (counts.length === 1 && counts[0].n === 1) return counts[0].name;
  const bit = x => x.n === 1 ? `${/^[aeiou]/i.test(x.name) ? "an" : "a"} ${x.name}` : `${countWord(x.n)} ${x.name}s`;
  return counts.map(bit).reduce((s, x, i, a) => s + (i === 0 ? "" : i === a.length - 1 ? " and " : ", ") + x, "");
}
function genderOf(c) { const k = hasCock(c), p = !!pussyOf(c); return k && p ? "herm" : k ? "male" : p ? "female" : "neuter"; }
// Legacy two-way sex ("m" | "f") for orientation, pronoun defaults and foe sex: a pussy reads "f" (herms included), else "m". Prefer genderOf in new code.
// Legacy two-way "sex" (m / f): one organ kind decides it; a herm or a body with neither goes by presentation (femOf). Attraction does NOT use this: it scores femOf.
function sexOf(c) { const k = hasCock(c), p = !!pussyOf(c); return k && !p ? "m" : p && !k ? "f" : femOf(c) < 0 ? "m" : "f"; }
function girthOf(c, i) { const k = cockOf(c, i); return k ? round1(k.girth) : 0; }
function flareOf(c, i) { const k = cockOf(c, i); if (!k) return 0; const s = shapeOfType(k.type); return s.flare > 1 ? round1(k.girth * s.flare) : 0; }
function ballOf(c) { const b = ballsOf(c); return b ? round1(b.size + (b.bonus || 0)) : 0; }   // base size plus any swell bonus (balls.swell)
// ---- femininity: -100 (masc) .. +100 (fem), derived (see FEM in constants.js). Stored: only the offset c.fem.
// femMod is summed from EVERY source that can carry one: each visible part slot, the derived build / chest / rump parts,
// every organ type (each cock, the pussy, balls, every breast row), traits, curses, and worn gear / clothing (`equip.femMod`).
// Presentation is READ from what you have; it never picks parts or traits (docs/BODY_SYSTEM.md "Dimorphism is trait-driven").
function femOf(c) {
  const O = organsOf(c), b = c.body || {}; let v = c.fem || 0;
  if (O.cocks.length) v += FEM.cock; if (O.pussy) v += FEM.pussy; if (ballsOf(c)) v += FEM.balls;
  v += Math.min(bustSize(c) * FEM.bustPer, FEM.bustMax) + FEM.bustFlat;
  v += ((b.hips != null ? b.hips : FEM.hipsBase) - FEM.hipsBase) * FEM.hipsPer + ((b.ass != null ? b.ass : FEM.assBase) - FEM.assBase) * FEM.assPer + ((b.tone != null ? b.tone : FEM.toneBase) - FEM.toneBase) * FEM.tonePer;
  const mod = d => { v += (d && d.femMod) || 0; };
  VISIBLE.forEach(s => mod(c.parts && PARTS[s][c.parts[s]])); ["torso", "chest", "ass"].forEach(s => mod(PARTS[s][partOf(c, s)]));
  cocksOf(c).forEach(k => mod(organDef("cock", k.type)));
  mod(organDef("pussy", (pussyOf(c) || {}).type));
  if (ballsOf(c)) mod(organDef("balls", ballsOf(c).type));
  rowsOf(c).forEach(r => mod(organDef("breasts", r.type)));
  (c.traits || []).forEach(t => mod(TRAITS[t]));
  (c.curses || []).forEach(id => mod(CURSES[id]));
  wornGear(c).forEach(g => mod(ITEMS[g.id] && ITEMS[g.id].equip));   // clothing and worn gear (not wearSources: it calls derive, which calls femOf)
  return Math.round(clamp(v, -100, 100));
}
const presentationOf = c => { const f = femOf(c); return f <= -FEM_THRESHOLD ? "m" : f >= FEM_THRESHOLD ? "f" : "n"; };   // m | n | f: what the body reads as
const presentedPro = c => ({ m: "he", f: "she", n: "they" })[presentationOf(c)];
const femWord = f => FEM_WORDS.find(r => f < r[0])[1];
const femRange = (f, r) => !r || ((r.gte == null || f >= r.gte) && (r.gt == null || f > r.gt) && (r.lte == null || f <= r.lte) && (r.lt == null || f < r.lt));
// ---- ball swell (an organ trait, balls.swell = { rate, reset, settle, stages }, reusable by any species / variant / effect):
//   the balls gain `rate` inches of bonus per hour (balls.bonus, uncapped) until a climax; a climax makes `settle` of the bonus permanent (size) and loses `reset` of it (default all).
//   stages: [{ at, first, again }] (legacy `text` = first). `first` on the first cycle this save, `again` after that (falls back to first). c.swellSeen is set on a climax-reset.
//   Ticked from advance (player), reset from onClimax. balls.stage = how many stages were shown this cycle.
const swellLine = (st, again) => (again && st.again) || st.first || st.text || "";
const swellStagesOf = S => (S && S.stages && S.stages.length) ? S.stages : ((typeof US !== "undefined" && US.swellStages) || []);   // default stage prose is shared (US.swellStages); a swell may override
function swellTick(c, h) {
  const B = ballsOf(c), S = B && B.swell; if (!S || !(h > 0)) return;
  B.bonus = (B.bonus || 0) + S.rate * h;
  const st = swellStagesOf(S); let n = B.stage || 0;
  while (n < st.length && B.bonus >= st[n].at) { const t = swellLine(st[n], c.swellSeen); if (c === state.player && t) log("*" + prose(t, { c }) + "*"); n++; }
  B.stage = n;
}
function swellReset(c) {
  const B = ballsOf(c), S = B && B.swell; if (!S || !B.bonus) return;
  B.size = round1(B.size + B.bonus * (S.settle || 0)); B.bonus = Math.max(0, B.bonus * (1 - (S.reset == null ? 1 : S.reset)));
  B.stage = 0; c.swellSeen = true;   // later cycles use stage.again
  if (c === state.player && S.resetText !== null) log("*" + prose(S.resetText || US.swellReset, { c }) + "*");
}
function shapeOf(c) { const k = cockOf(c); return shapeOfType(k ? k.type : "human"); }
// which: "first" (default) | "all" | "smallest" | "largest" | "random" | an index; with a type filter "other" picks one not of that type
function whichIdx(list, which, notType) {
  let idx = list.map((_, i) => i); if (notType) idx = idx.filter(i => list[i].type !== notType);
  if (!idx.length) return [];
  if (which === "all") return idx;
  if (typeof which === "number") return idx.includes(which) ? [which] : [];
  const key = r => (r.len != null ? r.len : r.size || 0);
  if (which === "smallest") return [idx.reduce((a, i) => (key(list[i]) < key(list[a]) ? i : a))];
  if (which === "largest") return [idx.reduce((a, i) => (key(list[i]) > key(list[a]) ? i : a))];
  if (which === "random") return [idx[randInt(idx.length)]];
  if (which === "last") return [idx[idx.length - 1]];
  return [idx[0]];
}

// ---- frame: build word, chest and rump display parts
function buildOf(c) { const b = c.body || {}, w = b.weight || 0, t = b.tone || 0;
  return (BUILD_RULES.find(r => (r.wGte == null || w >= r.wGte) && (r.wLt == null || w < r.wLt) && (r.tGte == null || t >= r.tGte) && (r.tLt == null || t < r.tLt)) || BUILD_RULES[BUILD_RULES.length - 1]).id; }
const chestOf = c => CHEST_RULES.find(r => bustSize(c) <= r[0])[1];
const rumpOf = c => { const pl = typeof planOf === "function" ? planOf(c) : ((c.parts && PARTS.lowerBody[c.parts.lowerBody] && (PARTS.lowerBody[c.parts.lowerBody].tags || []).includes("taur")) ? "taur" : "biped"); return (pl === "naga" || pl === "feral" || pl === "taur") ? pl : "biped"; };
// The id in a slot: stored parts, or the derived display part for torso / chest / ass.
function partOf(c, slot) { if (slot === "torso") return buildOf(c); if (slot === "chest") return chestOf(c); if (slot === "ass") return rumpOf(c); return c.parts[slot]; }
const fatBelly = c => Math.max(0, Math.round(((c.body.weight || 0) - 50) / 10));
const bellyOf = c => (c.body.belly || 0) + fatBelly(c);   // the belly you see: its own number (pregnancy, inflation) plus what weight puts there

// ---- measurements (sheet only; prose never shows numbers)
function bandOf(c) { const b = c.body, inch = derive(c).heightCm / 2.54; return Math.max(24, 2 * Math.round((30 + (b.weight || 0) * 0.08 + (b.tone || 0) * 0.04 + (inch - 67) / 3) / 2)); }
function waistOf(c) { return Math.round(bandOf(c) - 2 + Math.max(0, (c.body.weight || 0) - 35) * 0.25 + bellyOf(c) * 0.5); }
function hipsOf(c) { return Math.round(waistOf(c) + 6 + (c.body.hips || 0) * 1.5); }
function bustOf(c) { return bandOf(c) + bustSize(c); }
function weightLb(c) {
  const d = derive(c), b = c.body, inch = d.heightCm / 2.54, w = b.weight || 0, bmi = 16 + w * 0.2 + Math.max(0, w - 70) * 1.5 + (b.tone || 0) * 0.03;
  let lb = inch * inch * bmi / 703; if (d.tags.has("taur")) lb *= 3.4;
  lb += rowsOf(c).reduce((s, r) => s + (r.size || 0) * 1.2, 0) + (ballsOf(c) ? ballOf(c) * 0.2 * ballsOf(c).count : 0);
  return Math.round(lb / 5) * 5;
}

// ---- colours (COLOR_KEYS): the body's own c.colors, then the part / organ colour, then the defaults
const pickOne = a => (a && a.length ? a[randInt(a.length)] : null);   // one of a list (colour fx / steps with pick: [...])
function colorOf(c, what) {
  const co = (c && c.colors) || {};
  if (what === "cock") { const k = cockOf(c); if (k && k.color) return k.color; if (co.cock) return co.cock; const D = k && organDef("cock", k.type); return (D && (D.color || GENITAL_COLORS[D.species])) || DEFAULT_COLORS.cock; }
  if (co[what]) return co[what];
  if (what === "skin" || what === "fur") { const cv = PARTS.covering[c.parts.covering]; if (cv && cv.color) return cv.color; }
  return DEFAULT_COLORS[what] || "";
}
function setColor(c, what, value, quiet) {
  if (!COLOR_KEYS.includes(what) || !value || colorOf(c, what) === value) return false;
  c.colors = Object.assign({}, c.colors || {}, { [what]: value });
  if (what === "cock") cocksOf(c).forEach(k => { delete k.color; });
  if (!quiet && c === state.player) log("*" + prose(US.colorNow(what, value), { c }) + "*"); return true;
}

// ---- changing organs. Every op returns true if the body changed; it logs only for the player and only when not quiet.
// Locks: a hex pins all genitals; a lock curse with locks: ["genitals"] (and lockSp) pins organs of that species.
function organLocked(c, kind, type) {
  if (kind === "breasts") return false;
  if (c.hex) return true;
  return (c.curses || []).some(id => { const C = CURSES[id]; if (!C || !C.locks || !C.locks.includes("genitals")) return false;
    if (!C.lockSp) return true; const sp = t => (organDef(kind === "balls" ? "cock" : kind, t) || {}).species;
    return type ? sp(type) === C.lockSp : (kind === "pussy" ? pussyOf(c) && sp(pussyOf(c).type) === C.lockSp : cocksOf(c).some(k => sp(k.type) === C.lockSp)); });
}
const organLocker = c => (c.curses || []).find(id => CURSES[id] && CURSES[id].locks && CURSES[id].locks.includes("genitals"));
function organSay(c, quiet, text) { if (!quiet && c === state.player && text) log("*" + prose(text, { c }) + "*"); }
function organDone(c) { c.hp = Math.min(c.hp, derive(c).maxHp); if (c === state.player) checkTfThresholds(); }
function blockedByLock(c, kind, type, quiet) { if (!organLocked(c, kind, type)) return false; const L = organLocker(c); if (L) feel(c, L); if (!quiet && c === state.player) log("*" + prose(US.organLocked, { c }) + "*"); return true; }
function addCock(c, o, quiet) {
  o = o || {}; const type = o.type || "human"; if (!organDef("cock", type) || blockedByLock(c, "cock", type, quiet)) return false;
  const O = c.organs, first = !O.cocks.length; O.cocks.push(newCock(type, o));
  if (first && o.balls !== false) O.balls = newBalls(O.cocks[0], o.ballsSize ? { size: o.ballsSize } : {});
  if (c.deck && typeof deckOnGain === "function") deckOnGain(c, "cock", type);
  organSay(c, quiet, US.organGain("cock", organName("cock", type), O.cocks.length)); organDone(c); return true;
}
function removeCock(c, which, quiet) {
  const O = c.organs, idx = whichIdx(O.cocks, which == null ? "last" : which); if (!idx.length) return false;
  if (blockedByLock(c, "cock", O.cocks[idx[0]].type, quiet)) return false;
  const gone = idx.sort((a, b) => b - a).map(i => O.cocks.splice(i, 1)[0]), hadBalls = !!O.balls;   // prior balls state, for organLose (last cock takes the balls)
  if (!O.cocks.length && O.balls) O.balls = null;   // balls need a cock
  organSay(c, quiet, US.organLose("cock", organName("cock", gone[0].type), O.cocks.length, hadBalls)); organDone(c); return true;
}
function setCockType(c, which, type, quiet) {
  if (!organDef("cock", type)) return false; const O = c.organs, idx = whichIdx(O.cocks, which || "other", which === "all" || which == null || which === "other" ? type : null);
  if (!idx.length || blockedByLock(c, "cock", O.cocks[idx[0]].type, quiet)) return false;
  idx.forEach(i => { O.cocks[i].type = type; delete O.cocks[i].color; });   // a type change keeps the numbers (no species rebase)
  { const sw = organDef("cock", type).swell; if (sw && O.balls && !O.balls.swell) O.balls.swell = JSON.parse(JSON.stringify(sw)); }   // the type's swell trait comes with it
  if (c.deck && typeof deckOnGain === "function") deckOnGain(c, "cock", type);
  organSay(c, quiet, organDef("cock", type).tf); organDone(c); return true;
}
function addPussy(c, o, quiet) {
  o = o || {}; const type = o.type || "human"; if (c.organs.pussy || !organDef("pussy", type) || blockedByLock(c, "pussy", type, quiet)) return false;
  c.organs.pussy = newPussy(type, pickObj(o, ["depth", "loose", "color"]));
  if (c.deck && typeof deckOnGain === "function") deckOnGain(c, "pussy", type);
  organSay(c, quiet, US.organGain("pussy", organName("pussy", type), 1)); organDone(c); return true;
}
function removePussy(c, quiet) {
  const P = c.organs.pussy; if (!P || blockedByLock(c, "pussy", P.type, quiet)) return false;
  c.organs.pussy = null; c.body.gapeV = 0; organSay(c, quiet, US.organLose("pussy", organName("pussy", P.type), 0)); organDone(c); return true;
}
function setPussyType(c, type, quiet) {
  const P = c.organs.pussy; if (!P || P.type === type || !organDef("pussy", type) || blockedByLock(c, "pussy", P.type, quiet)) return false;
  P.type = type; delete P.color; if (c.deck && typeof deckOnGain === "function") deckOnGain(c, "pussy", type);
  organSay(c, quiet, organDef("pussy", type).tf); organDone(c); return true;
}
function addBalls(c, o, quiet) {
  o = o || {}; const O = c.organs;
  if (!O.cocks.length) { organSay(c, quiet, US.ballsNeedCock); return false; }   // balls need a cock
  if (O.balls || blockedByLock(c, "balls", null, quiet)) return false;
  O.balls = newBalls(O.cocks[0], pickObj(o, ["count", "size", "type", "swell"])); organSay(c, quiet, US.organGain("balls", "", O.balls.count)); organDone(c); return true;
}
function removeBalls(c, quiet) { const O = c.organs; if (!O.balls || blockedByLock(c, "balls", null, quiet)) return false; O.balls = null; organSay(c, quiet, US.organLose("balls", "", 0)); organDone(c); return true; }
function setSwell(c, sw, quiet) { const B = ballsOf(c); if (!B) return false; if (sw) B.swell = JSON.parse(JSON.stringify(sw)); else { delete B.swell; delete B.bonus; delete B.stage; } organDone(c); return true; }   // fx organ { what: "balls", op: "swell", swell: {...} | null }
function addBreastRow(c, o, quiet) { o = o || {}; const R = c.organs.breastRows; R.push(Object.assign({ size: o.size != null ? o.size : Math.max(1, (R[R.length - 1].size || 0) - 1) }, o.type ? { type: o.type } : {}));
  organSay(c, quiet, US.organGain("breasts", "", R.length)); organDone(c); return true; }
function removeBreastRow(c, which, quiet) { const R = c.organs.breastRows; if (R.length < 2) return false; const i = typeof which === "number" && which > 0 ? which : R.length - 1; R.splice(i, 1);
  organSay(c, quiet, US.organLose("breasts", "", R.length)); organDone(c); return true; }
function setBreastType(c, which, type, quiet) { if (!organDef("breasts", type)) return false; const R = c.organs.breastRows, idx = whichIdx(R, which || "all", type); if (!idx.length) return false;
  idx.forEach(i => { R[i].type = type; }); organSay(c, quiet, organDef("breasts", type).tf); organDone(c); return true; }
// fx { k: "organ", op: "add" | "remove" | "type", what: "cock" | "pussy" | "balls" | "breasts", type, which, len, girth, depth, loose, size, count }
function organFx(c, f, quiet) {
  const w = f.what, op = f.op || "add";
  if (op === "set") return organSet(c, f, quiet);   // set or add (src/tfrandom.js)
  if (w === "cock") return op === "add" ? addCock(c, f, quiet) : op === "remove" ? removeCock(c, f.which, quiet) : setCockType(c, f.which, f.type, quiet);
  if (w === "pussy") return op === "add" ? addPussy(c, f, quiet) : op === "remove" ? removePussy(c, quiet) : setPussyType(c, f.type, quiet);
  if (w === "balls") return op === "add" ? addBalls(c, f, quiet) : op === "remove" ? removeBalls(c, quiet) : op === "swell" ? setSwell(c, f.swell, quiet) : false;
  if (w === "breasts") return op === "add" ? addBreastRow(c, f, quiet) : op === "remove" ? removeBreastRow(c, f.which, quiet) : setBreastType(c, f.which, f.type, quiet);
  return false;
}

// ---- numbers: growValue (what a cond / gear limit reads) and growBody (the grow fx)
// what: cock (len) | girth | balls (size) | bust (cups) | rows | pussy (depth) | loose | ass | hips | belly | weight | tone | height (cm) | cocks (count)
function growValue(c, what, which) {
  const k = cockOf(c, typeof which === "number" ? which : 0), lg = biggestCock(c), b = c.body;
  switch (what) {
    case "cock": return which === "largest" ? (lg ? lg.len : 0) : k ? k.len : 0;
    case "girth": return k ? k.girth : 0;
    case "balls": return ballOf(c);
    case "bust": return bustSize(c);
    case "rows": return rowsOf(c).length;
    case "cocks": return cocksOf(c).length;
    case "pussy": return pussyOf(c) ? pussyOf(c).depth : 0;
    case "loose": return pussyOf(c) ? pussyOf(c).loose : 0;
    case "anal": return analLoose(c);
    case "height": return derive(c).heightCm;
    case "belly": return bellyOf(c);
    case "fem": return femOf(c);
    case "swell": return b && ballsOf(c) ? ballsOf(c).bonus || 0 : 0;
    default: return b[what] || 0;
  }
}
const clampEndow = (k, v) => clamp(v, ENDOW_FLOORS[k] != null ? ENDOW_FLOORS[k] : 0, ENDOW_TOPS[k] != null ? ENDOW_TOPS[k] : Infinity);
const cupOf = n => CUPS[clamp(Math.round(n), 0, CUPS.length - 1)];   // past the last cup letter the word stays at the top
const ballObj = d => (BALL_OBJECTS.find(r => d < r[0]) || BALL_OBJECTS[BALL_OBJECTS.length - 1])[1];
function growBody(c, what, n, quiet, which) {
  what = growPick(what);   // "plump" or a list: one at random (src/tfrandom.js)
  const b = c.body, O = c.organs, me = c === state.player, before = JSON.stringify([b, O, c.height]); let msg = "";
  const up = n > 0, ab = Math.abs(n), say = m => { msg = m; };
  if (!up && (c.curses || []).some(id => CURSES[id] && (CURSES[id].lockGrowth || []).includes(what))) { (c.curses || []).forEach(id => { if (CURSES[id] && (CURSES[id].lockGrowth || []).includes(what)) feel(c, id); }); if (!quiet && me) log("*Nothing changes. Something you wear holds it as it is.*"); return 0; }
  const noCock = () => { if (!quiet && me) log("*You feel a tingle where a cock would be, if you had one. You do not, and it goes away, a little sulkily.*"); return 0; };
  if (what === "cock") {
    if (!O.cocks.length) return noCock();
    whichIdx(O.cocks, which || "first").forEach(i => { const k = O.cocks[i], was = k.len; k.len = round1(clampEndow("len", k.len + n)); k.girth = round1(clampEndow("girth", k.girth * k.len / was)); });
    const k = O.cocks[whichIdx(O.cocks, which || "first")[0]];
    say(up ? `Your cock swells with a hot, tingling rush and grows longer and thicker. It is ${adjFor("cock", k.len)} now, and ${adjFor("girth", k.girth)}.`
      : `Your cock shrinks back, shorter and slimmer. It is ${adjFor("cock", k.len)} now, and ${adjFor("girth", k.girth)}.`);
  } else if (what === "girth") {
    if (!O.cocks.length) return noCock();
    whichIdx(O.cocks, which || "first").forEach(i => { O.cocks[i].girth = round1(clampEndow("girth", O.cocks[i].girth + n * GIRTH_STEP)); });
    say(up ? `Your cock thickens with a hot, stretching throb. It is ${adjFor("girth", girthOf(c))} now.` : `Your cock slims down with a slow, tingling shrink. It is ${adjFor("girth", girthOf(c))} now.`);
  } else if (what === "balls") {
    if (!ballsOf(c)) { if (!quiet && me) log("*You feel a heavy tingle where balls would be, if you had any. You do not, and it goes away, a little sulkily.*"); return 0; }
    O.balls.size = round1(clampEndow("balls", O.balls.size + n * BALL_STEP));
    say(up ? `A heavy, warm swell rolls through your balls. They hang like ${ballObj(ballOf(c))} now.` : `Your balls draw up and shrink with a cold little shiver. They are like ${ballObj(ballOf(c))} now.`);
  } else if (what === "bust") {
    whichIdx(O.breastRows, which || "all").forEach(i => { O.breastRows[i].size = clampEndow("bust", Math.round((O.breastRows[i].size || 0) + n)); });
    const s = bustSize(c);
    say(up ? `A heavy tingle runs through your chest and your breasts swell ${ab > 1 ? ab + " cup sizes" : "a cup size"}, to ${s ? bandOf(c) + cupOf(s) : "barely there"}. Nothing you own fits the same.`
      : s ? `Your breasts deflate in a soft, ticklish rush down to ${cupOf(s)}-cup.` : `Your breasts deflate away entirely, leaving a flat chest and a faint sense of loss.`);
  } else if (what === "pussy") {
    const P = O.pussy; if (!P) { if (!quiet && me) log("*Nothing much happens: you'd need a pussy for that.*"); return 0; }
    P.depth = round1(clampEndow("depth", P.depth + n)); P.loose = clampEndow("loose", P.loose + (ab >= 2 ? (up ? 1 : -1) : 0));
    say(up ? `Warmth spreads through your pussy, deepening and softening it: it is ${adjFor("depth", P.depth)} now, and ${LOOSE_WORDS[P.loose]}.` : `Your pussy tightens with a slow, delicious squeeze: it is ${adjFor("depth", P.depth)} now, and ${LOOSE_WORDS[P.loose]}.`);
  } else if (what === "height") {   // n steps of HEIGHT_STEP cm (floor HEIGHT_MIN, no top)
    c.height = Math.max(HEIGHT_MIN, c.height + n * HEIGHT_STEP);
    say(up ? `You grow taller with a long, aching stretch. You are ${sizeOf(c).id} now.` : `You shrink down with a dizzy lurch. You are ${sizeOf(c).id} now.`);
  } else if (what === "size") {   // n size categories up or down (the height moves to the middle of the new category)
    const i0 = SIZE_IDX[sizeOf(c).id], i1 = clamp(i0 + n, 0, SIZES.length - 1); if (i1 === i0) return 0;
    const lo = i1 ? SIZES[i1 - 1].maxCm : 90, hi = Math.min(SIZES[i1].maxCm, lo + 80), mid = Math.round((lo + hi) / 2), cur = derive(c).heightCm;
    c.height = clamp(c.height + (mid - cur), HEIGHT_MIN, 99999); delete c.sizeCat;
    say(up ? `Everything stretches at once, a long, dizzying pull, and the world drops away below you. You are ${sizeOf(c).id} now.` : `The world rushes upward and you shrink down into it. You are ${sizeOf(c).id} now.`);
  } else if (what === "belly") {
    b.belly = clampEndow("belly", Math.round((b.belly || 0) + n));
    say(up ? `Your belly swells out with a soft, warm weight. It is ${adjFor("belly", bellyOf(c))} now.` : `Your belly draws in and tightens. It is ${adjFor("belly", bellyOf(c))} now.`);
  } else if (what === "ass") {
    b.ass = clampEndow("ass", Math.round(b.ass + n));
    say(up ? `Your ass plumps out with a soft, warm *poof*: it's now ${adjFor("ass", b.ass)}.` : `Your ass tightens up and trims down; it's now ${adjFor("ass", b.ass)}.`);
  } else if (what === "hips") {
    b.hips = clampEndow("hips", Math.round((b.hips || 0) + n)); say(US.growHips(up, adjFor("hips", hipsOf(c) - waistOf(c))));
  } else if (what === "weight") {
    b.weight = clampEndow("weight", (b.weight || 0) + n * WEIGHT_STEP); say(US.growWeight(up, buildName(c)));
  } else if (what === "tone") {
    b.tone = clampEndow("tone", (b.tone || 0) + n * TONE_STEP); say(US.growTone(up, buildName(c)));
  } else return 0;
  c.hp = Math.min(c.hp, derive(c).maxHp);
  const changed = JSON.stringify([b, O, c.height]) !== before;
  if (!quiet && me && changed) log("*" + prose(msg, { c }) + "*");
  if (me && changed) checkTfThresholds();
  return changed ? n : 0;
}
const buildName = c => PARTS.torso[buildOf(c)].name.replace(" build", "");

// ---- legacy bodies (saves before v38): one genitals part + torso part + body numbers -> organs + frame. Used by migration 37 and by legacy specs.
const LEGACY_TORSO = { lean: { weight: 25, tone: 45 }, wiry: { weight: 20, tone: 60 }, stocky: { weight: 55, tone: 65 }, soft: { weight: 40, tone: 20 }, obese: { weight: 85, tone: 15 } };
const LEGACY_ORGAN = { canine_m: "canine", canine_f: "canine", equine_m: "equine", equine_f: "equine", pigpirate_m: "pigpirate", fennec_vulpine_f: "fennec_vulpine" };
function legacyOrganRef(g) { g = String(g || ""); const kind = g.endsWith("_f") ? "pussy" : "cock"; return kind + ":" + (LEGACY_ORGAN[g] || g.replace(/_[mf]$/, "")); }
function upgradeLegacyBody(c) {
  if (!c || c.organs || !c.parts) return c;
  const b = c.body || {}, g = c.parts.genitals || "human_m", [kind, type] = legacyOrganRef(g).split(":"), sp = GENITAL_SHAPE[(organDef(kind, type) || {}).species] || GENITAL_SHAPE.human;
  const shape = (organDef("cock", type) || {}).shape || sp, len = b.cockLen || 6;
  const O = { cocks: [], balls: null, pussy: null, breastRows: [{ size: b.breasts || 0 }], anus: { loose: b.analLoose || 1, t: b.analT } };
  if (kind === "cock") { O.cocks.push({ type: organDef("cock", type) ? type : "human", len, girth: round1(len * shape.girth * (b.girthMult || 1)) }); O.balls = { count: 2, size: round1(len * shape.ball * (b.ballMult || 1)) }; }
  else O.pussy = { type: organDef("pussy", type) ? type : "human", depth: b.vagDepth || 6, loose: b.vagLoose || 2 };
  const T = LEGACY_TORSO[c.parts.torso] || LEGACY_TORSO.lean;
  const nb = { weight: T.weight, tone: T.tone, belly: 0, hips: b.ass != null ? b.ass : 3, ass: b.ass != null ? b.ass : 3,
    stretchV: b.stretchV || 0, stretchA: b.stretchA || 0, stretchM: b.stretchM || 0, gapeV: b.gapeV || 0 };
  if (b.gapeVT != null) nb.gapeVT = b.gapeVT; if (b.cowPro) nb.cowPro = true;
  c.body = nb; c.body.belly = Math.max(0, (b.belly || 0) - fatBelly(c));
  c.organs = O;
  ["torso", "chest", "ass", "genitals"].forEach(s => { delete c.parts[s]; });
  if (c.colors && c.colors.cock && O.cocks[0]) { /* keep as the body-level cock colour */ }
  return c;
}
