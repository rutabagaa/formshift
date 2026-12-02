// ---------------------------------------------------------------- src/body.js: creatures, body numbers, derived tags, conds, transformation
// ---------------------------------------------------------------- creatures & bodies
const bellyFor = torso => ({ obese: 6, soft: 2 })[torso] || 0;   // starting belly (0 flat .. 10) by build
function sexOf(c) { return c.parts.genitals.endsWith("_f") ? "f" : "m"; }
function fmtNum(n) { return (Math.round(n * 10) / 10).toString(); }
function adjFor(table, n) {   // a row's word may be a list: pick one (cosmetic random, never the seeded RNG)
  const rows = ADJ[table], row = rows.find(r => n < r[0]) || rows[rows.length - 1], w = row[1];
  return Array.isArray(w) ? w[Math.floor(Math.random() * w.length)] : w;
}
function clampEndow(k, v) { const [lo, hi] = ENDOW_LIMITS[k]; return clamp(k === "vagLoose" || k === "breasts" || k === "ass" || k === "belly" ? Math.round(v) : (f => Math.round(v * f) / f)(/Mult$|^stretch/.test(k) ? 100 : 10), lo, hi); }
function syncChest(c) { const b = c.body.breasts; c.parts.chest = b <= 0 ? "flat" : b <= 4 ? "modest" : "full"; }
function makeCreature(o) {
  const f = FORMS[o.form], sex = o.sex || "m", base = ENDOW_BASE[f.species], og = ORIGINS[o.origin || "human"];
  const useOrigin = o.form === "human" && og;   // an origin only sets the starting human-shaped body; transformations replace any of it
  const parts = Object.assign({ horns: "none" }, f.parts, useOrigin ? { head: og.head, covering: og.covering } : {}, {
    torso: o.torso || (useOrigin ? og.torso : f.torso), chest: "flat",
    genitals: o.genitals && PARTS.genitals[o.genitals] ? o.genitals : f.species + "_" + sex, ass: f.parts.lowerBody === "stag" ? "taur" : "biped"
  });
  const body = { cockLen: base.cockLen, vagDepth: base.vagDepth, vagLoose: base.vagLoose, analLoose: 1, belly: bellyFor(o.torso || (useOrigin ? og.torso : f.torso)), girthMult: 1, stretchV: 0, stretchA: 0, stretchM: 0, gapeV: 0,
    breasts: sex === "f" ? BREAST_START.f + (o.form === "demon" ? 2 : 0) : 0, ass: sex === "f" ? 5 : 3 };
  const c = { label: f.name, name: o.name || "", pro: o.pro || (sex === "f" ? "she" : "he"), orient: o.orient || "both", origin: o.origin || "human",
    stats: Object.assign({}, (og && og.stats) || { might: STAT_BASE_DEFAULT, grace: STAT_BASE_DEFAULT, wit: STAT_BASE_DEFAULT, will: STAT_BASE_DEFAULT, charm: STAT_BASE_DEFAULT, luck: STAT_BASE_DEFAULT }, o.stats || {}),
    caps: CAP_KEYS.reduce((m, k) => { m[k] = STAT_CAP_DEFAULT; return m; }, {}),
    parts, body, height: o.height || (useOrigin ? og.height : f.height),
    hp: 1, lust: o.lust || 0, corruption: o.corruption || 0, mental: o.mental == null ? 70 : o.mental, coin: o.coin == null ? 10 : o.coin, items: {}, gear: [], deck: baselineDeck(), curses: [], level: o.level || 1, xp: 0, felt: {}, libido: o.libido == null ? LIBIDO_BASE : o.libido, kinks: [], moves: [], learned: [] };
  if (o.numbers) Object.assign(c.body, o.numbers);
  if (o.traits) c.traits = o.traits.slice(); if (o.bodyName) c.bodyName = o.bodyName; if (o.genitals && PARTS.genitals[o.genitals]) c.parts.genitals = o.genitals; if (o.bodyStats) c.bodyStats = Object.assign({}, o.bodyStats); if (o.libido != null) c.libido = o.libido;
  if (o.size && SIZE_IDX[o.size] != null) c.sizeCat = o.size;   // an NPC / enemy body may pin its size category instead of reading its height
  syncChest(c);
  c.hp = Math.round(derive(c).maxHp * (o.hpFrac || 1));
  return c;
}
// ---- numeric body: grow / shrink (what = cock | bust | pussy | ass); returns the real change
function growBody(c, what, n, quiet) {
  const b = c.body, d = derive(c), me = c === state.player, before = JSON.parse(JSON.stringify(b)); let msg = "";
  const up = n > 0, ab = Math.abs(n);
  if (!up && (c.curses || []).some(id => CURSES[id] && (CURSES[id].lockGrowth || []).includes(what))) { (c.curses || []).forEach(id => { if (CURSES[id] && (CURSES[id].lockGrowth || []).includes(what)) feel(c, id); }); if (!quiet && me) log("*Nothing changes. Something you wear holds it as it is.*"); return 0; }
  if (what === "cock") {
    if (!d.tags.has("cock")) { if (!quiet && me) log("*You feel a tingle where a cock would be, if you had one. You do not, and it goes away, a little sulkily.*"); return 0; }
    b.cockLen = clampEndow("cockLen", b.cockLen + n);
    msg = up ? `Your cock swells with a hot, tingling rush and grows longer and thicker. It is ${adjFor("cock", b.cockLen)} now, and ${adjFor("girth", girthOf(c))}, and your balls have grown to match.`
      : `Your cock shrinks back, shorter and slimmer. It is ${adjFor("cock", b.cockLen)} now, and ${adjFor("girth", girthOf(c))}.`;
  } else if (what === "bust") {
    b.breasts = clampEndow("breasts", b.breasts + n); syncChest(c);
    msg = up ? `A heavy tingle runs through your chest and your breasts swell ${ab > 1 ? ab + " cup sizes" : "a cup size"}, to ${b.breasts ? bandOf(c) + CUPS[b.breasts] : "barely there"}. Nothing you own fits the same.`
      : b.breasts ? `Your breasts deflate in a soft, ticklish rush down to ${CUPS[b.breasts]}-cup.` : `Your breasts deflate away entirely, leaving a flat chest and a faint sense of loss.`;
  } else if (what === "pussy") {
    if (!d.tags.has("pussy")) { if (!quiet && me) log("*Nothing much happens: you'd need a pussy for that.*"); return 0; }
    b.vagDepth = clampEndow("vagDepth", b.vagDepth + n); b.vagLoose = clampEndow("vagLoose", b.vagLoose + (ab >= 2 ? (up ? 1 : -1) : 0));
    msg = up ? `Warmth spreads through your pussy, deepening and softening it: it is ${adjFor("depth", b.vagDepth)} now, and ${LOOSE_WORDS[b.vagLoose]}.` : `Your pussy tightens with a slow, delicious squeeze: it is ${adjFor("depth", b.vagDepth)} now, and ${LOOSE_WORDS[b.vagLoose]}.`;
  } else if (what === "height") {   // n steps of HEIGHT_STEP cm, up to HEIGHT_MAX
    const before = c.height; c.height = clamp(c.height + n * HEIGHT_STEP, 90, HEIGHT_MAX);
    if (c.height === before) return 0; msg = up ? `You grow taller with a long, aching stretch. You are ${sizeOf(c).id} now.` : `You shrink down with a dizzy lurch. You are ${sizeOf(c).id} now.`;
    if (!quiet && me) log("*" + msg + "*"); return n;
  } else if (what === "size") {   // n size categories up or down (the height moves to the middle of the new category)
    const i0 = SIZE_IDX[sizeOf(c).id], i1 = clamp(i0 + n, 0, SIZES.length - 1); if (i1 === i0) return 0;
    const lo = i1 ? SIZES[i1 - 1].maxCm : 90, hi = Math.min(SIZES[i1].maxCm, HEIGHT_MAX + 30), mid = Math.round((lo + hi) / 2), cur = derive(c).heightCm;
    c.height = clamp(c.height + (mid - cur), 60, 400); delete c.sizeCat;
    msg = up ? `Everything stretches at once, a long, dizzying pull, and the world drops away below you. You are ${sizeOf(c).id} now.` : `The world rushes upward and you shrink down into it. You are ${sizeOf(c).id} now.`;
    if (!quiet && me) log("*" + msg + "*"); return n;
  } else if (what === "girth") {
    if (!d.tags.has("cock")) { if (!quiet && me) log("*You feel a tingle where a cock would be, if you had one. You do not, and it goes away, a little sulkily.*"); return 0; }
    b.girthMult = clampEndow("girthMult", (b.girthMult || 1) + n * 0.1);
    msg = up ? `Your cock thickens with a hot, stretching throb. It is ${adjFor("girth", girthOf(c))} now.` : `Your cock slims down with a slow, tingling shrink. It is ${adjFor("girth", girthOf(c))} now.`;
  } else if (what === "balls") {
    if (!d.tags.has("cock")) { if (!quiet && me) log("*You feel a heavy tingle where balls would be, if you had any. You do not, and it goes away, a little sulkily.*"); return 0; }
    b.ballMult = clampEndow("ballMult", (b.ballMult || 1) + n * 0.15);
    msg = up ? `A heavy, warm swell rolls through your balls. They hang like ${BALL_OBJECTS.find(r => ballOf(c) < r[0])[1]} now.` : `Your balls draw up and shrink with a cold little shiver. They are like ${BALL_OBJECTS.find(r => ballOf(c) < r[0])[1]} now.`;
  } else if (what === "belly") {
    b.belly = clampEndow("belly", (b.belly || 0) + n);
    msg = up ? `Your belly swells out with a soft, warm weight. It is ${adjFor("belly", b.belly)} now.` : `Your belly draws in and tightens. It is ${adjFor("belly", b.belly)} now.`;
  } else if (what === "ass") {
    b.ass = clampEndow("ass", b.ass + n);
    msg = up ? `Your ass plumps out with a soft, warm *poof*: it's now ${adjFor("ass", b.ass)}.` : `Your ass tightens up and trims down; it's now ${adjFor("ass", b.ass)}.`;
  }
  c.hp = Math.min(c.hp, derive(c).maxHp);
  const changed = JSON.stringify(before) !== JSON.stringify(b);
  if (!quiet && me && changed) log("*" + msg + "*");
  if (me && changed) checkTfThresholds();
  return changed ? n : 0;
}
// ---- derived proportions (never stored; always consistent with the driving numbers)
// Colour of one feature (COLOR_KEYS): the character's own c.colors first, then the part's colour, then the defaults. setColor writes c.colors.
function colorOf(c, what) {
  const co = (c && c.colors) || {}; if (co[what]) return co[what];
  if (what === "cock") { const gp = PARTS.genitals[c.parts.genitals]; return (gp && (gp.color || GENITAL_COLORS[gp.species])) || DEFAULT_COLORS.cock; }
  if (what === "skin" || what === "fur") { const cv = PARTS.covering[c.parts.covering]; if (cv && cv.color) return cv.color; }
  return DEFAULT_COLORS[what] || "";
}
function setColor(c, what, value, quiet) {
  if (!COLOR_KEYS.includes(what) || !value || colorOf(c, what) === value) return false;
  c.colors = Object.assign({}, c.colors || {}, { [what]: value });
  if (!quiet && c === state.player) log(`*${US.colorNow(what, value)}*`); return true;
}
function shapeOf(c) { const gp = PARTS.genitals[c.parts.genitals]; if (gp && gp.shape) return gp.shape; return GENITAL_SHAPE[(PARTS.genitals[c.parts.genitals] || { species: "human" }).species] || GENITAL_SHAPE.human; }
function girthOf(c) { return Math.round(c.body.cockLen * shapeOf(c).girth * (c.body.girthMult || 1) * 10) / 10; }
function flareOf(c) { const s = shapeOf(c); return s.flare > 1 ? Math.round(girthOf(c) * s.flare * 10) / 10 : 0; }
function ballOf(c) { return Math.round(c.body.cockLen * shapeOf(c).ball * (c.body.ballMult || 1) * 10) / 10; }   // body.ballMult: a body whose balls do not follow its cock (some imps)
function bandOf(c) {   // chest band in inches: build + height, even numbers, 26-50
  const inch = derive(c).heightCm / 2.54, base = BAND_BY_BUILD[c.parts.torso] || 34;
  return clamp(2 * Math.round((base + (inch - 67) / 3) / 2), 26, 50);
}
function waistOf(c) { return bandOf(c) - 2 + (c.parts.torso === "soft" ? 2 : 0); }
function hipsOf(c) { return Math.round(waistOf(c) + 6 + c.body.ass * 1.5); }
function bustOf(c) { return bandOf(c) + c.body.breasts; }
// ---- measurements (shown on the sheet and the Appearance screen)
function heightText(c) { if (metric()) return Math.round(derive(c).heightCm) + " cm"; const inches = Math.round(derive(c).heightCm / 2.54); return Math.floor(inches / 12) + "'" + (inches % 12) + '"'; }   // sheet only
function weightText(c) { const lb = weightLb(c); return metric() ? Math.round(lb * 0.4536) + " kg" : lb + " lb"; }
function lengthText(cm) { const inches = Math.round(cm / 2.54); return Math.floor(inches / 12) + "'" + (inches % 12) + '"'; }
function weightLb(c) {
  const d = derive(c), inch = d.heightCm / 2.54, bmi = { lean: 21, stocky: 26, soft: 27, wiry: 19.5, obese: 58 }[c.parts.torso] || 22;   // obese: about 450 lb at a gnoll's height
  let w = inch * inch * bmi / 703; if (d.tags.has("taur")) w *= 3.4; w += c.body.breasts * 1.2 + (d.tags.has("cock") ? ballOf(c) * 0.4 : 0);
  return Math.round(w / 5) * 5;
}
// ---- size categories and capacity (constants.js: SIZES, LOOSE_CAP, HOLES). Numbers here are only ever shown on the character sheet.
function sizeOf(c) {
  if (c.sizeCat && SIZE_IDX[c.sizeCat] != null) return SIZES[SIZE_IDX[c.sizeCat]];
  const cm = derive(c).heightCm; return SIZES.find(z => cm < z.maxCm) || SIZES[SIZES.length - 1];
}
const sizeMult = c => sizeOf(c).mult;
function holeCap(c, hole) {   // unscaled capacity (inches across, at average size) of a hole right now: base + permanent stretch + temporary gape
  const b = c.body;
  if (hole === "vag") return LOOSE_CAP[clamp(Math.round(b.vagLoose || 1), 1, 5)] + (b.stretchV || 0) + GAPE_CAP.vag * (b.gapeV || 0);
  if (hole === "ass") return ANAL_CAP + (b.stretchA || 0) + GAPE_CAP.ass * ((b.analLoose || 1) - 1);
  return MOUTH_CAP + (b.stretchM || 0);
}
const holeCapAbs = (c, hole) => Math.round(holeCap(c, hole) * sizeMult(c) * 100) / 100;
const insertGirth = c => (c && c.body && derive(c).tags.has("cock") ? Math.max(girthOf(c), flareOf(c) * FLARE_FIT) : 0);   // the widest part that has to go in, unscaled
const insertGirthAbs = c => Math.round(insertGirth(c) * sizeMult(c) * 100) / 100;
// Size facts of a body (player, enemy body) or an NPC id: { mult, cat, girth, hasCock, caps: { vag, ass, mouth } } with ABSOLUTE inches. An NPC def may give `size` and `nums`
// ({ cockLen, girth, vag, ass, mouth }, absolute inches); `nums` wins over what the body gives. No body and no nums: size-scaled defaults (a male NPC has a cock).
function modsOf(c) {
  const z = sizeOf(c), has = derive(c).tags;
  return { mult: z.mult, cat: z.id, girth: insertGirthAbs(c), hasCock: has.has("cock"), hasPussy: has.has("pussy"), caps: { vag: has.has("pussy") ? holeCapAbs(c, "vag") : 0, ass: holeCapAbs(c, "ass"), mouth: holeCapAbs(c, "mouth") } };
}
function npcMods(id) {
  const d = npcDef(id); if (!d) return null; const b = npcBody(id);
  let m;
  if (b) m = modsOf(b);
  else { const z = SIZES[SIZE_IDX[d.size]] || SIZES.find(x => npcHeightCm(id) < x.maxCm) || SIZES[2], male = d.sex === "m";
    m = { mult: z.mult, cat: z.id, girth: male ? Math.round(1.4 * z.mult * 100) / 100 : 0, hasCock: male, hasPussy: d.sex === "f", caps: { vag: d.sex === "f" ? Math.round(2 * z.mult * 100) / 100 : 0, ass: Math.round(ANAL_CAP * z.mult * 100) / 100, mouth: Math.round(MOUTH_CAP * z.mult * 100) / 100 } }; }
  if (d.size && SIZE_IDX[d.size] != null && b) { m.cat = d.size; }
  const n = d.nums; if (n) { if (n.girth != null) { m.girth = n.girth; m.hasCock = n.girth > 0; } ["vag", "ass", "mouth"].forEach(h => { if (n[h] != null) m.caps[h] = n[h]; }); if (n.cockLen != null) m.cockLen = n.cockLen; }
  if (n && n.vag != null) m.hasPussy = n.vag > 0;
  return m;
}
// holeFit(inserter girth, hole capacity) -> "none" (nothing to insert / no such hole), "fits", "stretch" (fits only if stretched) or "toobig"
function holeFit(girth, cap) { if (!(girth > 0) || !(cap > 0)) return "none"; return girth <= cap + 0.001 ? "fits" : girth <= cap * STRETCH_RATIO ? "stretch" : "toobig"; }
// Cond core. dir "in": the NPC's insertion into YOUR hole; dir "out": YOUR insertion into the NPC's hole. girth: a fixed insertion size (absolute inches) instead.
function holeState(dir, hole, npcId, girth) {
  const p = state.player, N = npcId ? npcMods(npcId) : null;
  if (dir === "in") { const g = girth != null ? girth : N && N.girth; return holeFit(g, modsOf(p).caps[hole]); }
  return holeFit(girth != null ? girth : modsOf(p).girth, N ? N.caps[hole] : 0);
}
const holeOk = (st, kind) => kind === "fits" ? st === "fits" : kind === "stretch" ? st === "fits" || st === "stretch" : kind === "toobig" ? st === "stretch" || st === "toobig" : false;   // fits | stretch (fits if the scene stretches) | toobig (blocked by default)
const sizeCmp = (c, npcId) => { const n = npcMods(npcId); return n ? SIZE_IDX[sizeOf(c).id] - SIZE_IDX[n.cat] : 0; };   // > 0: bigger than the NPC (by categories)
// A scene's stretch: the hole's permanent stretch rises by n steps (to STRETCH_PERM_MAX) and it gapes for a while (gape recovers GAPE_RECOVER_H hours a step).
function stretchHole(c, hole, n) {
  n = n || 1; const b = c.body, H = HOLES[hole] || HOLES.ass, was = holeCap(c, hole);
  b[H.key] = clampEndow(H.key, (b[H.key] || 0) + n * STRETCH_STEP);
  if (hole === "ass") { b.analLoose = clamp((b.analLoose || 1) + n, ANAL_LIMITS[0], ANAL_LIMITS[1]); b.analT = state.clock; }
  if (hole === "vag") { b.gapeV = clamp((b.gapeV || 0) + n, 0, 4); b.gapeVT = state.clock; }
  if (c === state.player && holeCap(c, hole) > was) log(`*${US.holeStretch(H.name, hole === "ass" ? ANAL_WORDS[b.analLoose] : hole === "vag" ? LOOSE_WORDS[clamp(b.vagLoose, 1, 5)] : adjFor("mouth", holeCap(c, "mouth")))}*`);
}
// Capacity as a TF delta: n steps of STRETCH_STEP on the permanent stretch (negative to tighten), clamped. Returns the real change in steps.
function growHole(c, hole, n, quiet) {
  const H = HOLES[hole]; if (!H) return 0; const b = c.body, was = b[H.key] || 0;
  b[H.key] = clampEndow(H.key, was + n * STRETCH_STEP); const dn = Math.round((b[H.key] - was) / STRETCH_STEP);
  if (dn && !quiet && c === state.player) log(`*${n > 0 ? US.holeLoosen(H.name) : US.holeTighten(H.name)}*`);
  return dn;
}
// ---- units: the character sheet shows inches (imperial, default) or centimetres (settings.units "metric"). Prose never does.
const metric = () => typeof settings !== "undefined" && settings.units === "metric";
const unitLen = (inches, dp) => metric() ? `${fmtNum(inches * 2.54)} cm` : `${fmtNum(inches)}"`;
function measurements(c) {
  c = c || state.player; const d = derive(c), b = c.body, rows = [], m = sizeMult(c), z = sizeOf(c);
  rows.push(["Size", `${z.id} (x${m})`]);
  rows.push(["Height", heightText(c)]); rows.push(["Weight", weightText(c)]); rows.push(["Build", PARTS.torso[c.parts.torso].name.replace(" build", "")]);
  rows.push(["Breasts", b.breasts > 0 ? `${bandOf(c)}${CUPS[b.breasts]} (bust ${unitLen(bustOf(c))})` : `flat (band ${unitLen(bandOf(c))})`]);
  rows.push(["Waist / hips", `${unitLen(waistOf(c))} / ${unitLen(hipsOf(c))}`]);
  rows.push(["Belly", `${adjFor("belly", b.belly || 0)} (${b.belly || 0}/10)`]);
  if (d.tags.has("cock")) {
    const s = shapeOf(c); rows.push(["Cock", `${unitLen(b.cockLen * m)} long, ${unitLen(girthOf(c) * m)} across`]);
    if (flareOf(c)) rows.push([s.flareName[0].toUpperCase() + s.flareName.slice(1), `${unitLen(flareOf(c) * m)} across`]);
    rows.push(["Balls", `${unitLen(ballOf(c) * m)} each`]);
  }
  if (d.tags.has("pussy")) rows.push(["Pussy", `${unitLen(b.vagDepth * m)} deep, ${LOOSE_WORDS[b.vagLoose]}, takes ${unitLen(holeCapAbs(c, "vag"))} across`]);
  rows.push(["Ass", `${adjFor("ass", b.ass)} (${b.ass}/10)`]);
  rows.push(["Rear", `${ANAL_WORDS[b.analLoose || 1]}, takes ${unitLen(holeCapAbs(c, "ass"))} across`]);
  rows.push(["Mouth / throat", `takes ${unitLen(holeCapAbs(c, "mouth"))} across`]);
  return rows;
}
function derive(c) {
  const tags = new Set(), passives = [], cards = [], species = {};
  let heightMod = 0, hpMod = 0, nonhuman = 0;
  Object.keys(c.parts).forEach(slot => {
    const def = PARTS[slot] && PARTS[slot][c.parts[slot]]; if (!def) return;
    (def.tags || []).forEach(t => tags.add(t));
    (def.passives || []).forEach(p => passives.push(Object.assign({ source: def.name }, p)));
    (def.cards || []).forEach(id => cards.push(id));
    heightMod += def.heightMod || 0; hpMod += def.hpMod || 0;
    if (VISIBLE.includes(slot) && def.species) { species[def.species] = (species[def.species] || 0) + 1; if (def.species !== "human") nonhuman++; }
  });
  (c.traits || []).forEach(t => { tags.add(t); ((TRAITS[t] || {}).tags || []).forEach(x => tags.add(x)); });   // body traits read as tags: [if stank], { tag: "stank" }
  (c.curses || []).forEach(id => { const C = CURSES[id]; if (C && C.bodyTags && (!C.needTag || tags.has(C.needTag))) C.bodyTags.forEach(t => tags.add(t)); });   // lasting effects that read as tags (src/wear.js)
  (c.gear || []).forEach(g => { const E = g.on && ITEMS[g.id] && ITEMS[g.id].equip; if (E && E.tags && (!E.needTag || tags.has(E.needTag))) E.tags.forEach(t => tags.add(t)); });   // worn gear's tags: [if chaste]
  if (nonhuman === 0) tags.add("passing"); else tags.add("supernatural");
  if (nonhuman >= 1 && nonhuman <= 2) tags.add("mixed");
  if (nonhuman >= 3) tags.add("monstrous");
  const height = c.height + heightMod;
  if (tags.has("taur") || height >= 195) tags.add("large");
  if (height < 155) tags.add("small");
  if (tags.has("taur") && (c.parts.torso === "stocky" || height >= 210)) tags.add("slow");   // a heavy taur body: local moves take time (a part may also carry the "slow" tag)
  if (height < TINY_CM) tags.add("tiny");   // under 4'0": cannot reach things set at hip height for an average person (the Gloryhole)
  if (c.corruption >= 40) tags.add("corrupt");
  const b = c.body || {};
  if (tags.has("cock") && b.cockLen >= 10) tags.add("bigcock");
  if (tags.has("cock") && b.cockLen < 3) tags.add("tinycock");
  if (b.breasts >= 7) tags.add("bigbust");
  if (b.ass >= 8) tags.add("bigass");
  if (tags.has("cock") && b.cockLen >= 10) passives.push({ id: "endow_cock", source: "endowments", text: "Impressive endowments: your lust attacks deal 10% more.", mods: { lustDealtPct: 10 } });
  if (b.breasts >= 7) passives.push({ id: "endow_bust", source: "endowments", text: "Heavy chest: lust attacks deal 10% more, but you take 10% more lust.", mods: { lustDealtPct: 10, lustTakenPct: 10 } });
  if ((tags.has("cock") && b.cockLen >= 16) || b.breasts >= 14 || b.ass >= 9) passives.push({ id: "unwieldy", source: "endowments", text: "Unwieldy: -1 block at the start of each turn.", mods: { startBlock: -1 } });
  Object.keys(SPECIES_KIN).forEach(sp => {   // a form that reuses another species' parts (walrus uses seal body) counts those toward its total once it has a unique part
    if ((species[sp] || 0) > 0) (SPECIES_KIN[sp] || []).forEach(k => { species[sp] += species[k] || 0; });
  });
  Object.keys(species).forEach(sp => { if (sp !== "human" && species[sp] >= ATTUNE_PARTS) passives.push({ id: "attuned_" + sp, source: "attunement", text: `Attuned to the ${SPECIES_LABEL[sp]}: your ${sp} transformation cards add double pressure.`, mods: {} }); });
  const bonus = passives.reduce((s, p) => s + (((p.mods || {}).maxHp) || 0), 0);
  return { tags, passives, cards, species, nonhuman, heightCm: height, maxHp: 40 + hpMod + bonus + LEVEL_HP * ((c.level || 1) - 1), bodyType: tags.has("taur") ? "taur" : "biped" };
}
// Mental as a fight sees it: the working copy while a fight is on (the erosion is temporary), else the creature's own.
function mentalOf(c) { const cb = state && state.combat; if (cb && cb.me && c === state.player) return cb.me.mental; if (cb && cb.enemy && c === cb.body) return cb.enemy.mental; return c.mental; }
function hasTag(c, t) {
  if (t === "byLust") return state && state.lastEnd === "lust";
  if (t === "byHp") return state && state.lastEnd === "hp";
  if (t === "byMental") return state && state.lastEnd === "mental";
  if (t === "bySubmit") return state && state.lastEnd === "submit";
  if (t === "naked") return !["upper", "lower", "under"].some(s => wornIn(c, s));   // clothing coverage (slots)
  if (t === "topless") return !wornIn(c, "upper");
  if (t === "bare_below") return !wornIn(c, "lower") && !wornIn(c, "under");
  if (t.indexOf(":") > 0) { const [s, id] = t.split(":"); return c.parts[s] === id; }
  return derive(c).tags.has(t);
}
function getMods(c) {
  const m = {}, add = mods => Object.keys(mods || {}).forEach(k => { m[k] = (m[k] || 0) + mods[k]; });
  derive(c).passives.forEach(p => { if (checkCond(p.cond, c)) add(p.mods); });
  (c.curses || []).forEach(id => { if (CURSES[id] && activeCurse(c, id)) add(CURSES[id].mods); });   // curses are persistent conditions with real effects
  gearMods(c).forEach(add);   // worn gear (equip.mods)
  return m;
}
// Choice gates (scene, event and dialogue choices). A choice's `cond` is a gate; its `ifUnmet` says what happens while the cond fails:
//   "show" (the default): listed greyed out, with the choice's `why` (or "Not available.")
//   "hide": not listed at all until the cond holds
// A choice that needs both kinds lists them in `gates: [{ cond, ifUnmet, why }]` (checked with `cond` first, in order; any failing hide gate hides it).
function choiceGate(ch) {
  const gates = (ch.cond ? [{ cond: ch.cond, ifUnmet: ch.ifUnmet, why: ch.why }] : []).concat(ch.gates || []); let why = null;
  for (const g of gates) if (!checkCond(g.cond)) { if (g.ifUnmet === "hide") return { hidden: true, ok: false, why: null }; if (why === null) why = g.why || ch.why || "Not available."; }
  return { hidden: false, ok: why === null, why };
}
function checkCond(k, c) {
  if (!k) return true; c = c || state.player;
  const arr = v => (Array.isArray(v) ? v : [v]);
  if (k.tag && !arr(k.tag).every(t => hasTag(c, t))) return false;
  if (k.notTag && arr(k.notTag).some(t => hasTag(c, t))) return false;
  if (k.tagAny && !arr(k.tagAny).some(t => hasTag(c, t))) return false;
  if (k.corrGte != null && c.corruption < k.corrGte) return false;
  if (k.corrLt != null && c.corruption >= k.corrLt) return false;
  if (k.mentalGte != null && mentalOf(c) < k.mentalGte) return false;
  if (k.mentalLt != null && mentalOf(c) >= k.mentalLt) return false;
  if (k.lustGte != null && c.lust < k.lustGte) return false;
  if (k.part && c.parts[k.part[0]] !== k.part[1]) return false;   // { part: [slot, id] }
  if (k.color && colorOf(c, k.color[0]) !== k.color[1]) return false;   // { color: [what, value] }
  if (k.notColor && colorOf(c, k.notColor[0]) === k.notColor[1]) return false;
  if (k.mutCard && !cleansable(c).length) return false;          // a mutated card the healer could cleanse
  if (k.lustLt != null && c.lust >= k.lustLt) return false;
  if (k.coinGte != null && c.coin < k.coinGte) return false;
  if (k.debtGte != null && (state.debt || 0) < k.debtGte) return false;   // debt to Nuki (fx debt)
  if (k.debtLt != null && (state.debt || 0) >= k.debtLt) return false;
  // bounty (on the body) and rep: bountyGte / bountyLt: N (Crown) or { faction: N }; wanted / notWanted: faction; bountyAfford: faction (you can pay it off); repGte: { faction: N }
  { const fv = v => (typeof v === "object" ? Object.entries(v) : [["crown", v]]);
    if (k.bountyGte != null && !fv(k.bountyGte).every(([f, n]) => bountyOf(f, c) >= n)) return false;
    if (k.bountyLt != null && !fv(k.bountyLt).every(([f, n]) => bountyOf(f, c) < n)) return false;
    if (k.wanted && !isWanted(k.wanted, c)) return false;
    if (k.notWanted && isWanted(k.notWanted, c)) return false;
    if (k.bountyAfford && !(bountyOf(k.bountyAfford, c) > 0 && c.coin >= bountyOf(k.bountyAfford, c))) return false;
    if (k.repGte && !Object.entries(k.repGte).every(([f, n]) => ((state.rep || {})[f] || 0) >= n)) return false;
    if (k.sentenced != null && !!state.sentence !== !!k.sentenced) return false;
    if (k.stocksPrisoner && stocksPrisoner() !== k.stocksPrisoner) return false;
    if (k.misnamed != null && misnamed() !== !!k.misnamed) return false;
    if (k.npcKnowsName && !npcKnowsYou(k.npcKnowsName === true ? curScope().npc : k.npcKnowsName)) return false;
    if (k.stocksOpen != null && !!stocksPrisoner() !== !!k.stocksOpen) return false; }   // stocksOpen: someone is still left to put in the stocks
  if (k.incomeActive != null && !!(state.income && state.income[k.incomeActive]) !== true) return false;   // an income stream is running
  if (k.notIncome != null && !!(state.income && state.income[k.notIncome])) return false;
  // presentation and parts (NPC preferences use these): presents masc | fem | andro (presentationOf, src/swap.js); hasCock / hasPussy true or false
  if (k.presents != null && ({ m: "masc", f: "fem", n: "andro" })[presentationOf(c)] !== k.presents) return false;
  if (k.hasCock != null && derive(c).tags.has("cock") !== !!k.hasCock) return false;
  if (k.hasPussy != null && derive(c).tags.has("pussy") !== !!k.hasPussy) return false;
  if (k.npcWants != null && !npcWants(k.npcWants, c)) return false;   // that NPC's attracted cond holds for you
  if (k.npcAway != null && npcWhere(k.npcAway) !== "away") return false;   // that NPC is away (a hook for cameos)
  if (k.npcHere != null && npcWhere(k.npcHere) === "away") return false;
  if (k.tamFundGte != null && tamFund() < k.tamFundGte) return false;   // Tam's fund: at least this much given
  if (k.tamFundLt != null && tamFund() >= k.tamFundLt) return false;
  if (k.tamFundAfford != null && (c.coin >= TAM_FUND_GOAL - tamFund()) !== !!k.tamFundAfford) return false;   // you can pay the rest of it right now
  if (k.spGte && !((derive(c).species[k.spGte[0]] || 0) >= k.spGte[1])) return false;
  if (k.hasCurse && !((c.curses || []).length > 0)) return false;
  if (k.item && !(c.items[k.item] > 0) && !gearCount(c, k.item)) return false;
  if (k.notItem && (c.items[k.notItem] > 0 || gearCount(c, k.notItem))) return false;
  if (k.statGte && !Object.keys(k.statGte).every(s => statOf(c, s) >= k.statGte[s])) return false;
  if (k.blocked && !arr(k.blocked).every(a => blockedBy(c, a))) return false;   // an act a curse or worn item shuts off: "relieve", "cock", "pussy"
  if (k.notBlocked && arr(k.notBlocked).some(a => blockedBy(c, a))) return false;
  if (k.hasKink && !((c.kinks || []).length > 0)) return false;
  if (k.kink && !(c.kinks || []).includes(k.kink)) return false;
  if (k.canSwap && ((typeof k.canSwap === "string" ? (state.thieves || {})[k.canSwap] : curThief()) || settings.noTheft)) return false;   // a body swap is possible: nobody is wearing your old body (canSwap: "<scenario>" checks that scenario's thief), and swaps are not disabled
  { const npc = k.npc || curScope().npc, anyOf = (v, f) => arr(v).some(f);   // npc: explicit NPC id for the fit / prej keys of this cond (else the scene's NPC)
    // Size and capacity (holes: "vag" | "ass" | "mouth"; a list means any of them). fits: the NPC's insertion fits YOUR hole as it is; fitsStretch: it fits if the scene stretches
    // (use with `tooBig` for the stretch branch); tooBig: blocked by default. npcFits / npcFitsStretch / npcTooBig: YOUR insertion into THEIR hole. insert: a fixed girth in
    // absolute inches (a toy, a tentacle) instead of the NPC's / your own. Not true when there is nothing to insert or no such hole.
    { const ins = k.insert;
      if (k.fits && !anyOf(k.fits, h => holeOk(holeState("in", h, npc, ins), "fits"))) return false;
      if (k.fitsStretch && !anyOf(k.fitsStretch, h => holeOk(holeState("in", h, npc, ins), "stretch"))) return false;
      if (k.tooBig && !anyOf(k.tooBig, h => holeOk(holeState("in", h, npc, ins), "toobig"))) return false;
      if (k.npcFits && !anyOf(k.npcFits, h => holeOk(holeState("out", h, npc, ins), "fits"))) return false;
      if (k.npcFitsStretch && !anyOf(k.npcFitsStretch, h => holeOk(holeState("out", h, npc, ins), "stretch"))) return false;
      if (k.npcTooBig && !anyOf(k.npcTooBig, h => holeOk(holeState("out", h, npc, ins), "toobig"))) return false; }
    if (k.size && !anyOf(k.size, z => sizeOf(c).id === z)) return false;   // your size category (any of)
    if (k.sizeGte && !(SIZE_IDX[sizeOf(c).id] >= SIZE_IDX[k.sizeGte])) return false;
    if (k.sizeLte && !(SIZE_IDX[sizeOf(c).id] <= SIZE_IDX[k.sizeLte])) return false;
    if (k.biggerThanNpc && !(npcMods(npc) && sizeCmp(c, npc) > 0)) return false;
    if (k.smallerThanNpc && !(npcMods(npc) && sizeCmp(c, npc) < 0)) return false;
    if (k.sameSizeNpc && !(npcMods(npc) && sizeCmp(c, npc) === 0)) return false;
    if (k.gaped && !anyOf(k.gaped, h => (h === "ass" ? (c.body.analLoose || 1) >= 3 : h === "vag" ? (c.body.gapeV || 0) >= 2 : false))) return false;
    if (k.fit && !anyOf(k.fit, w => fitState("fit", npc, null, w))) return false;
    if (k.fitVag && !anyOf(k.fitVag, w => fitState("fitvag", npc, null, w))) return false;
    if (k.fitAss && !anyOf(k.fitAss, w => fitState("fitass", npc, null, w))) return false;
    if (k.prej && !anyOf(k.prej, r => prejIs(npc, c, r))) return false;
    if (k.notPrej && anyOf(k.notPrej, r => prejIs(npc, c, r))) return false;
    // NPC tracks, stages, flags and dialogue memory (src/npc.js, src/dialogue.js)
    if (k.stage && !anyOf(k.stage, s => stageIs(npc, "affection", s))) return false;
    if (k.lustStage && !anyOf(k.lustStage, s => stageIs(npc, "lust", s))) return false;
    if (k.affectionGte != null && !(npc && npcDef(npc) && npcRec(npc).affection >= k.affectionGte)) return false;
    if (k.affectionLt != null && !(npc && npcDef(npc) && npcRec(npc).affection < k.affectionLt)) return false;
    if (k.npcLustGte != null && !(npc && npcDef(npc) && npcRec(npc).lust >= k.npcLustGte)) return false;
    if (k.npcLustLt != null && !(npc && npcDef(npc) && npcRec(npc).lust < k.npcLustLt)) return false;
    if (k.npcFlag && !(npc && npcDef(npc) && arr(k.npcFlag).every(f => npcRec(npc).flags[f]))) return false;
    if (k.notNpcFlag && npc && npcDef(npc) && arr(k.notNpcFlag).some(f => npcRec(npc).flags[f])) return false;
    if (k.seen && !arr(k.seen).every(s => nodeSeen(npc, s))) return false;
    if (k.notSeen && arr(k.notSeen).some(s => nodeSeen(npc, s))) return false; }
  if (k.status && !arr(k.status).every(hasStatus)) return false;
  if (k.notStatus && arr(k.notStatus).some(hasStatus)) return false;
  if (k.aboard != null && !!state.aboard !== k.aboard) return false;
  if (k.libidoGte != null && (c.libido == null ? LIBIDO_BASE : c.libido) < k.libidoGte) return false;
  if (k.heightLtIn != null && derive(c).heightCm / 2.54 >= k.heightLtIn) return false;
  if (k.heightGteIn != null && derive(c).heightCm / 2.54 < k.heightGteIn) return false;
  if (k.curse && !(c.curses || []).includes(k.curse)) return false;
  if (k.notCurse && (c.curses || []).includes(k.notCurse)) return false;
  if (k.orient && !arr(k.orient).includes(c.orient)) return false;
  if (k.notOrient && arr(k.notOrient).includes(c.orient)) return false;
  if (k.weather && !arr(k.weather).includes(weatherNow())) return false;   // Phase D: weather (src/places.js)
  if (k.notWeather && arr(k.notWeather).includes(weatherNow())) return false;
  if (k.found && !(() => { const [l, a] = String(k.found).split(":"); return ISLANDS[l] && isFound(l, a); })()) return false;   // found: "island:area" (a landmark you know)
  if (k.rumour && !(state.rumours || {})[k.rumour]) return false;   // you have read that rumour
  if (k.tod && !arr(k.tod).includes(todNow())) return false;
  if (k.notTod && arr(k.notTod).includes(todNow())) return false;
  if (k.dayGte != null && dayNow() < k.dayGte) return false;
  if (k.flag && !(state.flags || {})[k.flag]) return false;
  if (k.notFlag && arr(k.notFlag).some(f => (state.flags || {})[f])) return false;   // notFlag: one flag or a list (none of them set)
  if (k.enemyLustGte != null && !(state.combat && state.combat.enemy && state.combat.enemy.lust >= k.enemyLustGte)) return false;
  if (k.mainSpecies && !arr(k.mainSpecies).includes(mainSpecies(c))) return false;   // the species most of the body is (speech voices)
  if (k.shipReported != null && !!(state.shipRecoverAt) !== !!k.shipReported) return false;   // the stolen ship is reported (the Crown is bringing it in)
  if (k.npcUnlocked && !arr(k.npcUnlocked).every(n => npcUnlocked(n))) return false;   // met through their event (or no unlock needed)
  if (k.npcLost && !arr(k.npcLost).every(n => npcLost(n))) return false;   // lost for this run
  if (k.not && checkCond(k.not, c)) return false;   // not: { cond }
  if (k.inHeat != null && inHeat(c) !== !!k.inHeat) return false;   // a heat trait's on-days (Alyssa)
  if (k.bred != null && (c.bredUntil > state.clock) !== !!k.bred) return false;   // bred and it took: quiet for a while (Trixie)
  if (k.wearing && !arr(k.wearing).every(s => wornIn(c, s))) return false;   // clothing slots: upper, lower, under, acc1..acc3 (or an item id)
  if (k.notWearing && arr(k.notWearing).some(s => wornIn(c, s))) return false;
  if (k.anyOf && !k.anyOf.some(x => checkCond(x, c))) return false;
  if (k.allOf && !k.allOf.every(x => checkCond(x, c))) return false;
  return true;
}


// ---------------------------------------------------------------- transformation & body exchange
// A hex (c.hex, set by the hexGenitals effect) pins the genitals slot: no TF, drift or pressure changes it until dispelHex.
// A lock curse (curse.locks: [slots], lockSp: species) pins those slots while they are of that species: cow parts stay cow, the rest can still change.
const slotLocked = (c, slot) => (slot === "genitals" && !!c.hex) || (c.curses || []).some(id => { const C = CURSES[id]; return C && C.locks && C.locks.includes(slot) && (!C.lockSp || (PARTS[slot][c.parts[slot]] || {}).species === C.lockSp); });
function setPart(c, slot, id) {
  if (slotLocked(c, slot) && !(c.hex && slot === "genitals" && id === c.hex.part)) return;
  if (slot === "genitals" && c.body && PARTS.genitals[c.parts.genitals]) {
    const o = PARTS.genitals[c.parts.genitals].species, n = PARTS.genitals[id].species;
    if (o && n && o !== n) ["cockLen", "vagDepth", "vagLoose"].forEach(k => { c.body[k] = clampEndow(k, c.body[k] - ENDOW_BASE[o][k] + ENDOW_BASE[n][k]); });
  }
  const before = c.parts[slot]; c.parts[slot] = id;
  if (before !== id && c.deck && typeof deckOnGain === "function") deckOnGain(c, slot, id);   // a chance per deck card to mutate toward the new part's pool
  if (slot === "lowerBody") c.parts.ass = PARTS.lowerBody[id].tags.indexOf("taur") >= 0 ? "taur" : "biped";
  c.hp = Math.min(c.hp, derive(c).maxHp);
}
// the curse holding a slot (for marking it felt when it blocks a change)
const slotLocker = (c, slot) => (c.curses || []).find(id => { const C = CURSES[id]; return C && C.locks && C.locks.includes(slot) && (!C.lockSp || (PARTS[slot][c.parts[slot]] || {}).species === C.lockSp); });
function transformPart(c, slot, id, announce) {
  if (slotLocked(c, slot)) { feel(c, slotLocker(c, slot)); return; }
  setPart(c, slot, id);
  if (announce !== false) log("*" + prose(PARTS[slot][id].tf, { c }) + "*");
  if (c === state.player) checkTfThresholds();
}
// A form's target for a slot: form.parts[slot], or a weighted CoC-style list in form.partOdds[slot] ([{ id, w }, ...]). Genitals use the form's species.
function formSlotOptions(c, formId, slot) {
  const F = FORMS[formId]; if (!F) return [];
  if (slot === "genitals") return [{ id: F.species + "_" + sexOf(c), w: 1 }];
  if (F.partOdds && F.partOdds[slot] && F.partOdds[slot].length) return F.partOdds[slot];
  const id = F.parts && F.parts[slot];
  if (id) return [{ id, w: 1 }];
  if (slot === "horns") return [{ id: "none", w: 1 }];
  return [];
}
function formTarget(c, formId, slot) {
  const opts = formSlotOptions(c, formId, slot).filter(o => o && PARTS[slot] && PARTS[slot][o.id]);
  if (!opts.length) return slot === "horns" ? "none" : undefined;
  if (opts.some(o => o.id === c.parts[slot])) return c.parts[slot];   // already a valid part for this form
  const pick = weightedPick(opts);
  return (pick && pick.id) || opts[0].id;
}
function differingSlots(c, formId) { return TF_PRIORITY[formId].filter(slot => !slotLocked(c, slot) && !formSlotOptions(c, formId, slot).some(o => o.id === c.parts[slot])); }
// ---- curses (permanent, carried in c.curses; swapped with the body)
function curseAllowed(id) { return !!CURSES[id]; }
const curseName = id => (CURSES[id] && CURSES[id].name) || id;   // display name (a placeholder id may have a separate name)
function addCurse(pool) {
  const p = state.player, ids = (Array.isArray(pool) ? pool : [pool]).filter(id => curseAllowed(id, p) && p.curses.indexOf(id) < 0);
  if (!ids.length) return null;
  if (p.curses.length >= MAX_CURSES) { log("*You are carrying as many curses as a body can hold; this one slides off.*"); return null; }
  const id = ids[randInt(ids.length)]; p.curses.push(id); log(`*Curse gained: ${curseName(id)}. (${CURSES[id].text})*`); return id;
}
const curseLocked = id => !!(CURSES[id] && (CURSES[id].dispel || CURSES[id].noRemove)) || !!(state.player && state.player.hex && (state.player.hex.curses || []).includes(id));   // a curse with a dispel, or one a hex brought, goes only with the dispel (dispelHex), never by an ordinary lift
function removeCurse(id, force) {
  const cs = state.player.curses.filter(x => force || !curseLocked(x)); if (!cs.length) return null;
  if (id !== "any" && !cs.includes(id)) id = "any";
  const gone = id === "any" ? cs[cs.length - 1] : id; state.player.curses.splice(state.player.curses.indexOf(gone), 1);
  log(`*Curse lifted: ${gone}.*`); return gone;
}
function checkTfThresholds() {
  TF_CURSES.forEach(r => {
    const key = "tfc_" + r.id; if (state.flags[key] || !checkCond(r.when)) return;
    state.flags[key] = true; addCurse(r.pool);
  });
}
function applyPressure(formId, n) {
  const p = state.player, F = FORMS[formId];
  if (!differingSlots(p, formId).length) { log(`*Your body is already fully ${F.name}: the ${formId} pressure has nowhere left to go.*`); return; }
  state.tfPressure[formId] = (state.tfPressure[formId] || 0) + n;
  if (state.tfPressure[formId] >= TF_PRESSURE_THRESHOLD) { state.tfPressure[formId] = 0; log(`*The ${formId} pressure breaks, and the change takes hold.*`); transformToward(p, formId, 1); }
  else log(`*${formId} pressure ${state.tfPressure[formId]}/${TF_PRESSURE_THRESHOLD}.*`);
}
// Cowgirl TF (fx { k: "cowgirl", n }): n steps toward a Huge cowgirl, ONE element per step (n is held to TF_STEP_MAX). The steps take turns, tracked on
// c.body.cowStep: a body area (a cow part via the bull TF priority, the sex to a cow pussy once two cow parts are in, or a soft build), then breasts
// (+2 cups while under COWGIRL_BUST, else +1), then ass and hips, then height. A step with nothing left to do passes to the next kind. Locks are respected.
function cowgirlTf(c, n, quiet) {
  const me = c === state.player; let changed = 0;
  const area = () => {
    const slots = differingSlots(c, "bull").filter(s => s !== "genitals"), cow = derive(c).species.bull || 0;
    if (c.parts.genitals !== "bull_f" && !slotLocked(c, "genitals") && (cow >= 2 || !slots.length)) { transformPart(c, "genitals", "bull_f", me && !quiet); return true; }
    if (slots.length) { const sl = slots[randInt(Math.min(3, slots.length))]; transformPart(c, sl, formTarget(c, "bull", sl), me && !quiet); return true; }
    if (c.parts.torso !== "soft") { c.parts.torso = "soft"; if (me && !quiet) log("*Your frame softens and widens at the hips: a heavier, more womanly build.*"); return true; }
    return false; };
  const kinds = [area, () => !!growBody(c, "bust", c.body.breasts < COWGIRL_BUST ? 2 : 1, quiet), () => !!growBody(c, "ass", 1, quiet), () => !!growBody(c, "height", 1, quiet)];
  for (let k = 0; k < Math.min(n || 1, TF_STEP_MAX); k++) {
    for (let tries = 0; tries < kinds.length; tries++) { const at = (c.body.cowStep || 0) % kinds.length; c.body.cowStep = at + 1; if (kinds[at]()) { changed++; break; } }
  }
  // far enough along (female, COW_PRO_PARTS cow parts), the herd's idea of you wins: she/her, once per body
  if (!c.body.cowPro && sexOf(c) === "f" && (derive(c).species.bull || 0) >= COW_PRO_PARTS) { c.body.cowPro = true; setPro(c, "she", quiet || !me ? null : US.proCow); }
  return changed;
}
// Partial TF: converts up to n differing slots toward a form; order is priority-weighted with a seeded roll.
function transformToward(c, formId, n) {   // n is held to TF_STEP_MAX: no single change remakes a whole body (a body swap is the exception)
  const changed = [];
  for (let step = 0; step < Math.min(n, TF_STEP_MAX); step++) {
    const cand = differingSlots(c, formId);
    if (!cand.length) break;
    const slot = cand[randInt(Math.min(3, cand.length))];
    transformPart(c, slot, formTarget(c, formId, slot)); changed.push(slot);
  }
  return changed;
}
// ---- convict body natures (trait rules; see content/parts/traits.js)
// heat { every, days, lustHourly, libido }: in heat on the first `days` of every `every`-day cycle (from day 1)
const inHeat = c => { const R = c && c.traits && traitRule(c, "heat"); return !!R && ((dayNow() - 1) % R.every) < R.days; };
// bred { soften, chance, resetTo, days }: being bred lowers Libido by soften; with `chance` it "took": Libido drops to resetTo and the floor lifts for `days`
function bodyBred(c) {
  c = c || state.player; const R = traitRule(c, "bred"); if (!R) return false;
  if (rand() < R.chance) { c.bredUntil = state.clock + 24 * R.days; c.libido = Math.min(c.libido, R.resetTo); log("*" + prose(R.tookText) + "*"); }
  else { c.libido = Math.max(0, (c.libido || 0) - R.soften); log("*" + prose(R.text) + "*"); }
  return true;
}
const maxLust = c => Math.max(1, ((c && c.traits && traitRule(c, "maxLust")) || baseCap(c, "lust")) + capModOf(c, "lust"));   // max Lust: a body trait may set it (Trixie); the "lust" cap and its capMods can raise it past 100
