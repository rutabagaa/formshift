// ---------------------------------------------------------------- src/body.js: creatures, body numbers, derived tags, conds, transformation
// ---------------------------------------------------------------- creatures & bodies (the data model and its helpers: src/anatomy.js)
const bellyFor = torso => ({ obese: 6, soft: 2 })[torso] || 0;   // LEGACY (pre-v38 saves only): starting belly by the old torso part
function fmtNum(n) { return (Math.round(n * 10) / 10).toString(); }
function adjFor(table, n) {   // a row's word may be a list: pick one (cosmetic random, never the seeded RNG)
  const rows = ADJ[table], row = rows.find(r => n < r[0]) || rows[rows.length - 1], w = row[1];
  return Array.isArray(w) ? w[Math.floor(Math.random() * w.length)] : w;
}
// ---- measurements (shown on the sheet and the Appearance screen)
function heightText(c) { if (metric()) return Math.round(derive(c).heightCm) + " cm"; const inches = Math.round(derive(c).heightCm / 2.54); return Math.floor(inches / 12) + "'" + (inches % 12) + '"'; }   // sheet only
function weightText(c) { const lb = weightLb(c); return metric() ? Math.round(lb * 0.4536) + " kg" : lb + " lb"; }
function lengthText(cm) { const inches = Math.round(cm / 2.54); return Math.floor(inches / 12) + "'" + (inches % 12) + '"'; }
// ---- size categories and capacity (constants.js: SIZES, LOOSE_CAP, HOLES). Numbers here are only ever shown on the character sheet.
function sizeOf(c) {
  if (c.sizeCat && SIZE_IDX[c.sizeCat] != null) return SIZES[SIZE_IDX[c.sizeCat]];
  const cm = derive(c).heightCm; return SIZES.find(z => cm < z.maxCm) || SIZES[SIZES.length - 1];
}
const sizeMult = c => sizeOf(c).mult;
function holeCap(c, hole) {   // unscaled capacity (inches across, at average size) of a hole right now: base + permanent stretch + temporary gape
  const b = c.body;
  if (hole === "vag") { const P = pussyOf(c); return P ? LOOSE_CAP[clamp(Math.round(P.loose || 1), 1, 5)] + (b.stretchV || 0) + GAPE_CAP.vag * (b.gapeV || 0) : 0; }
  if (hole === "ass") return ANAL_CAP + (b.stretchA || 0) + GAPE_CAP.ass * (analLoose(c) - 1);
  return MOUTH_CAP + (b.stretchM || 0);
}
const holeCapAbs = (c, hole) => Math.round(holeCap(c, hole) * sizeMult(c) * 100) / 100;
const insertGirth = c => (c && c.organs && hasCock(c) ? Math.max(girthOf(c), flareOf(c) * FLARE_FIT) : 0);   // the widest part that has to go in, unscaled
const insertGirthAbs = c => Math.round(insertGirth(c) * sizeMult(c) * 100) / 100;
// Size facts of a body (player, enemy body) or an NPC id: { mult, cat, girth, hasCock, caps: { vag, ass, mouth } } with ABSOLUTE inches. An NPC def may give `size` and `nums`
// ({ cockLen, girth, vag, ass, mouth }, absolute inches); `nums` wins over what the body gives. No body and no nums: size-scaled defaults (a male NPC has a cock).
function pliability(c) {   // how far this body's holes stretch past capacity (x STRETCH_RATIO): PLIABLE.base + capMods { pliable } / 100 + a little per step of permanent stretch
  if (!c || !c.parts) return PLIABLE.base; const b = c.body || {}, steps = ((b.stretchV || 0) + (b.stretchA || 0) + (b.stretchM || 0)) / STRETCH_STEP;
  return clamp(PLIABLE.base + capModOf(c, "pliable") / 100 + PLIABLE.perStep * steps, 1, PLIABLE.max);
}
function modsOf(c) {
  const z = sizeOf(c), has = derive(c).tags;
  return { mult: z.mult, pliable: pliability(c), cat: z.id, girth: insertGirthAbs(c), hasCock: has.has("cock"), hasPussy: has.has("pussy"), caps: { vag: has.has("pussy") ? holeCapAbs(c, "vag") : 0, ass: holeCapAbs(c, "ass"), mouth: holeCapAbs(c, "mouth") } };
}
function npcMods(id) {   // every NPC and foe has a full body (npcBody); `size` on the def pins its category
  const d = npcDef(id), b = d ? npcBody(id) : null; return b ? modsOf(b) : null;
}
// holeFit(inserter girth, hole capacity) -> "none" (nothing to insert / no such hole), "fits", "stretch" (fits only if stretched) or "toobig"
function holeFit(girth, cap, pl) { if (!(girth > 0) || !(cap > 0)) return "none"; return girth <= cap + 0.001 ? "fits" : girth <= cap * STRETCH_RATIO * (pl || PLIABLE.base) ? "stretch" : "toobig"; }   // pl: the hole owner's pliability
// Cond core. dir "in": the NPC's insertion into YOUR hole; dir "out": YOUR insertion into the NPC's hole. girth: a fixed insertion size (absolute inches) instead.
function holeState(dir, hole, npcId, girth) {
  const p = state.player, N = npcId ? npcMods(npcId) : null;
  if (dir === "in") { const g = girth != null ? girth : N && N.girth, M = modsOf(p); return holeFit(g, M.caps[hole], M.pliable); }
  return holeFit(girth != null ? girth : modsOf(p).girth, N ? N.caps[hole] : 0, N && N.pliable);
}
const holeOk = (st, kind) => kind === "fits" ? st === "fits" : kind === "stretch" ? st === "fits" || st === "stretch" : kind === "toobig" ? st === "stretch" || st === "toobig" : false;   // fits | stretch (fits if the scene stretches) | toobig (blocked by default)
const sizeCmp = (c, npcId) => { const n = npcMods(npcId); return n ? SIZE_IDX[sizeOf(c).id] - SIZE_IDX[n.cat] : 0; };   // > 0: bigger than the NPC (by categories)
// A scene's stretch: the hole's permanent stretch rises by n steps (to STRETCH_PERM_MAX) and it gapes for a while (gape recovers GAPE_RECOVER_H hours a step).
function stretchHole(c, hole, n) {
  n = n || 1; const b = c.body, H = HOLES[hole] || HOLES.ass, was = holeCap(c, hole);
  b[H.key] = clampEndow(H.key, (b[H.key] || 0) + n * STRETCH_STEP);
  if (hole === "ass") { const A = c.organs.anus; A.loose = clamp(A.loose + n, ANAL_LIMITS[0], ANAL_LIMITS[1]); A.t = state.clock; }
  if (hole === "vag" && pussyOf(c)) { b.gapeV = clamp((b.gapeV || 0) + n, 0, 4); b.gapeVT = state.clock; }
  if (c === state.player && holeCap(c, hole) > was) log(`*${US.holeStretch(H.name, hole === "ass" ? ANAL_WORDS[analLoose(c)] : hole === "vag" ? LOOSE_WORDS[clamp((pussyOf(c) || {}).loose || 1, 1, 5)] : adjFor("mouth", holeCap(c, "mouth")))}*`);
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
  c = c || state.player; const b = c.body, rows = [], m = sizeMult(c), z = sizeOf(c), R = rowsOf(c);
  rows.push(["Size", `${z.id} (x${m})`]);
  rows.push(["Height", heightText(c)]); rows.push(["Weight", weightText(c)]); rows.push(["Build", `${buildName(c)} (fat ${Math.round(b.weight || 0)}, muscle ${Math.round(b.tone || 0)})`]);
  R.forEach((r, i) => rows.push([R.length > 1 ? `Breasts (row ${i + 1})` : "Breasts", r.size > 0 ? `${bandOf(c)}${cupOf(r.size)}${i === 0 ? ` (bust ${unitLen(bustOf(c))})` : ""}` : `flat (band ${unitLen(bandOf(c))})`]));
  rows.push(["Waist / hips", `${unitLen(waistOf(c))} / ${unitLen(hipsOf(c))}`]);
  rows.push(["Belly", `${adjFor("belly", bellyOf(c))} (${bellyOf(c)})`]);
  cocksOf(c).forEach((k, i) => { const s = shapeOfType(k.type), lab = cocksOf(c).length > 1 ? ` ${i + 1}` : "";
    rows.push(["Cock" + lab, `${organName("cock", k.type)}, ${unitLen(k.len * m)} long, ${unitLen(k.girth * m)} across`]);
    if (flareOf(c, i)) rows.push([s.flareName[0].toUpperCase() + s.flareName.slice(1) + lab, `${unitLen(flareOf(c, i) * m)} across`]); });
  if (ballsOf(c)) rows.push(["Balls", `${ballsOf(c).count}, ${unitLen(ballOf(c) * m)} each`]);
  const P = pussyOf(c); if (P) rows.push(["Pussy", `${organName("pussy", P.type)}, ${unitLen(P.depth * m)} deep, ${LOOSE_WORDS[P.loose]}, takes ${unitLen(holeCapAbs(c, "vag"))} across`]);
  rows.push(["Ass", `${adjFor("ass", b.ass)} (${b.ass})`]);
  rows.push(["Rear", `${ANAL_WORDS[analLoose(c)]}, takes ${unitLen(holeCapAbs(c, "ass"))} across`]);
  rows.push(["Mouth / throat", `takes ${unitLen(holeCapAbs(c, "mouth"))} across`]);
  return rows;
}
// Lower-body plan (docs/BODY_SYSTEM.md "Body plans"): c.plan is an optional override (fx { k: "plan", to }, optional hours).
// Else the lowerBody part's `plan`, else a legacy "taur" tag, else biped. Duration is optional and nothing else depends on it.
function planExpire(c) { if (c && c.planUntil != null && state && state.clock >= c.planUntil) { delete c.plan; delete c.planUntil; } }
function lowerPlan(c) {
  const p = c && c.parts && PARTS.lowerBody && PARTS.lowerBody[c.parts.lowerBody];
  if (p && p.plan && BODY_PLANS[p.plan]) return p.plan;
  if (p && (p.tags || []).includes("taur")) return "taur";
  return "biped";
}
function planOf(c) {
  if (!c) return "biped";
  planExpire(c);
  return (c.plan && BODY_PLANS[c.plan]) ? c.plan : lowerPlan(c);
}
function planFlagsOf(c) {
  const pl = planOf(c), p = c && c.parts && PARTS.lowerBody && PARTS.lowerBody[c.parts.lowerBody], s = new Set((BODY_PLANS[pl] && BODY_PLANS[pl].flags) || []);
  ((p && p.planFlags) || []).forEach(f => s.add(f));
  ((p && p.notPlanFlags) || []).forEach(f => s.delete(f));
  return s;
}
const hasPlanFlag = (c, f) => { const s = planFlagsOf(c); return s.has(f) || (f === "noSit" && s.has("awkwardSit")) || (f === "awkwardSit" && s.has("noSit")); };
const canUseHands = c => !hasPlanFlag(c, "noHands") || hasPlanFlag(c, "grip");   // feral monkey keeps grip: simple use and holding still work
function setPlan(c, to, hours) {
  if (!c || !BODY_PLANS[to]) return false;
  c.plan = to;
  if (hours) c.planUntil = (state && state.clock || 0) + hours; else delete c.planUntil;
  if (c === (state && state.player)) gearSweep(c);
  return true;
}
function derive(c) {
  const tags = new Set(), passives = [], cards = [], species = {};
  let heightMod = 0, hpMod = 0, nonhuman = 0;
  // every feature def that adds tags / passives / cards / hp: the stored parts, the derived display parts (build, chest, rump) and each organ type once
  const feat = def => { if (!def) return;
    (def.tags || []).forEach(t => tags.add(t));
    (def.passives || []).forEach(p => passives.push(Object.assign({ source: def.name }, p)));
    (def.cards || []).forEach(id => cards.push(id));
    heightMod += def.heightMod || 0; hpMod += def.hpMod || 0; };
  VISIBLE.forEach(slot => { const def = PARTS[slot][c.parts[slot]]; feat(def);
    if (def && def.species) { species[def.species] = (species[def.species] || 0) + 1; if (def.species !== "human") nonhuman++; } });
  ["torso", "chest", "ass"].forEach(slot => feat(PARTS[slot][partOf(c, slot)]));
  const O = organsOf(c), seen = {}, once = (kind, type) => { if (!type || seen[kind + type]) return; seen[kind + type] = true; feat(organDef(kind, type)); };
  O.cocks.forEach(k => once("cock", k.type)); if (O.pussy) once("pussy", O.pussy.type); if (ballsOf(c)) once("balls", O.balls.type); (O.breastRows || []).forEach(r => once("breasts", r.type));
  const g = genderOf(c); tags.add(g);   // male | female | herm | neuter
  if (O.cocks.length) tags.add("cock"); if (O.cocks.length > 1) { tags.add("multicock"); tags.add("multi"); }
  { const fm = femOf(c); tags.add(fm <= -FEM_THRESHOLD ? "masc" : fm >= FEM_THRESHOLD ? "femme" : "andro"); }   // what the body reads as (femininity score)
  if (ballsOf(c) && ballsOf(c).bonus > 0.2) tags.add("swelling");   // balls swell is running
  if (O.pussy) tags.add("pussy"); if (ballsOf(c)) tags.add("balls"); if ((O.breastRows || []).length > 1) tags.add("multirow");
  (c.traits || []).forEach(t => { tags.add(t); ((TRAITS[t] || {}).tags || []).forEach(x => tags.add(x)); });   // body traits read as tags: [if stank], { tag: "stank" }
  (c.curses || []).forEach(id => { const C = CURSES[id]; if (C && C.bodyTags && (!C.needTag || tags.has(C.needTag))) C.bodyTags.forEach(t => tags.add(t)); });   // lasting effects that read as tags (src/wear.js)
  (c.gear || []).forEach(g => { const E = g.on && ITEMS[g.id] && ITEMS[g.id].equip; if (E && E.tags && (!E.needTag || tags.has(E.needTag))) E.tags.forEach(t => tags.add(t)); });   // worn gear's tags: [if chaste]
  if (nonhuman === 0) tags.add("passing"); else tags.add("supernatural");
  if (nonhuman >= 1 && nonhuman <= 2) tags.add("mixed");
  if (nonhuman >= 3) tags.add("monstrous");
  const height = c.height + heightMod;
  if (tags.has("taur") || height >= 195) tags.add("large");
  if (height < 155) tags.add("small");
  if (c.preg && PREGNANCY[c.preg.kind]) { tags.add("pregnant"); tags.add(c.preg.kind === "eggs" ? "eggs" : "live_preg"); }   // [if pregnant] (either kind) [if eggs]
  const pl = planOf(c);
  tags.add(pl); planFlagsOf(c).forEach(f => tags.add(f));
  if (tags.has("taur") && ((c.body.weight || 0) >= 50 || height >= 210)) tags.add("slow");   // a heavy taur body: local moves take time (a part may also carry the "slow" tag)
  if (pl === "feral" && ((c.body.weight || 0) >= 50 || height >= 210)) tags.add("slow");   // a heavy feral body, same hook
  if (height < TINY_CM) tags.add("tiny");   // under 4'0": cannot reach things set at hip height for an average person (the Gloryhole)
  if (c.corruption >= 40) tags.add("corrupt");
  const b = c.body || {}, big = biggestCock(c), cl = big ? big.len : 0, bust = bustSize(c);
  if (big && cl >= 10) tags.add("bigcock");
  if (big && cl < 3) tags.add("tinycock");
  if (bust >= 7) tags.add("bigbust");
  if (b.ass >= 8) tags.add("bigass");
  if (big && cl >= 10) passives.push({ id: "endow_cock", source: "endowments", text: "Impressive endowments: your lust attacks deal 10% more.", mods: { lustDealtPct: 10 } });
  if (bust >= 7) passives.push({ id: "endow_bust", source: "endowments", text: "Heavy chest: lust attacks deal 10% more, but you take 10% more lust.", mods: { lustDealtPct: 10, lustTakenPct: 10 } });
  if (cl >= 16 || bust >= 14 || b.ass >= 9) passives.push({ id: "unwieldy", source: "endowments", text: "Unwieldy: -1 block at the start of each turn.", mods: { startBlock: -1 } });
  Object.keys(SPECIES_KIN).forEach(sp => {   // a form that reuses another species' parts (walrus uses seal body) counts those toward its total once it has a unique part
    if ((species[sp] || 0) > 0) (SPECIES_KIN[sp] || []).forEach(k => { species[sp] += species[k] || 0; });
  });
  Object.keys(species).forEach(sp => { if (sp !== "human" && species[sp] >= ATTUNE_PARTS) passives.push({ id: "attuned_" + sp, source: "attunement", text: `Attuned to the ${SPECIES_LABEL[sp]}: your ${sp} transformation cards add double pressure.`, mods: {} }); });
  const bonus = passives.reduce((s, p) => s + (((p.mods || {}).maxHp) || 0), 0);
  return { tags, passives, cards, species, nonhuman, heightCm: height, maxHp: Math.max(1, 40 + hpMod + bonus + LEVEL_HP * ((c.level || 1) - 1)), bodyType: pl };
}
// Will as conds, hand size and compulsion see it (Mental merged into Will): statOf already counts fight drains and out-of-fight strain.
const willOf = c => statOf(c, "will");
function hasTag(c, t) {
  if (t === "byLust") return state && state.lastEnd === "lust";
  if (t === "byHp") return state && state.lastEnd === "hp";
  if (t === "byMental") return state && state.lastEnd === "mental";
  if (t === "bySubmit") return state && state.lastEnd === "submit";
  if (t === "naked") return !["upper", "lower", "under"].some(s => wornIn(c, s));   // clothing coverage (slots)
  if (t === "topless") return !wornIn(c, "upper");
  if (t === "bare_below") return !wornIn(c, "lower") && !wornIn(c, "under");
  if (t.indexOf(":") > 0) { const [s, id] = t.split(":");   // "slot:id" (torso / chest / ass read the derived display part); "cock:<type>" any cock of it; "pussy:<type>"
    if (s === "cock") return cocksOf(c).some(k => k.type === id); if (s === "pussy") return !!pussyOf(c) && pussyOf(c).type === id; return partOf(c, s) === id; }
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
  const cost = unlockCost(ch); if (why === null && cost && state.player.coin < cost) why = ch.why || US.needCoin(cost);
  return { hidden: false, ok: why === null, why };
}
// Coin a choice charges for the islands it unlocks (UNLOCK_COST / fx cost), none once the way is known. costTag: the " (30 coin)" shown on its button.
const unlockCost = ch => (ch.fx || []).reduce((n, f) => n + (f.k === "unlock" && !state.flags[f.f] ? (f.cost != null ? f.cost : UNLOCK_COST[f.island] || 0) : 0), 0);
const costTag = ch => { const n = unlockCost(ch); return n ? ` (${n} coin)` : ""; };
const hasBeak = c => flagsOf("head", partOf(c, "head")).includes("beaked");   // a beak in place of lips: oral options are gated with { notBeak: true }
function checkCond(k, c) {
  if (!k) return true; c = c || state.player;
  const arr = v => (Array.isArray(v) ? v : [v]);
  if (k.tag && !arr(k.tag).every(t => hasTag(c, t))) return false;
  if (k.notTag && arr(k.notTag).some(t => hasTag(c, t))) return false;
  if (k.tagAny && !arr(k.tagAny).some(t => hasTag(c, t))) return false;
  if (k.corrGte != null && c.corruption < k.corrGte) return false;
  if (k.corrLt != null && c.corruption >= k.corrLt) return false;
  if (k.willGte != null && willOf(c) < k.willGte) return false;
  if (k.willLt != null && willOf(c) >= k.willLt) return false;
  if (k.lustGte != null && c.lust < k.lustGte) return false;
  if (k.part && partOf(c, k.part[0]) !== k.part[1]) return false;
  if (k.beak != null && hasBeak(c) !== !!k.beak) return false;   // { beak: true } / { beak: false }: the head part carries the "beaked" flag (corvid)
  if (k.notBeak != null && hasBeak(c) === !!k.notBeak) return false;   // { part: [slot, id] }
  if (k.notPart && partOf(c, k.notPart[0]) === k.notPart[1]) return false;
  // body model (docs/BODY_SYSTEM.md): gender, organs and any growable number (growValue): { measure: { weight: { gte: 50, lt: 80 }, cock: { gte: 10 } } }
  if (k.gender && !arr(k.gender).includes(genderOf(c))) return false;
  if (k.fem && !femRange(femOf(c), k.fem)) return false;   // { fem: { gte: 25 } } / { lt: -20 }: the femininity score
  if (k.prefers && !femRange(femOf(c), typeof k.prefers === "string" ? ORIENT_FEM[k.prefers] : k.prefers)) return false;   // a lean word (masc fem andro men women both) or a range, on your score
  if (k.hasBalls != null && !!ballsOf(c) !== !!k.hasBalls) return false;
  if (k.cockType && !cocksOf(c).some(x => arr(k.cockType).includes(x.type))) return false;   // any cock of this type
  if (k.notCockType && !cocksOf(c).some(x => !arr(k.notCockType).includes(x.type))) return false;   // a cock that is NOT this type (something to convert)
  if (k.pussyType && !(pussyOf(c) && arr(k.pussyType).includes(pussyOf(c).type))) return false;
  if (k.notPussyType && !(pussyOf(c) && !arr(k.notPussyType).includes(pussyOf(c).type))) return false;
  if (k.build && !arr(k.build).includes(buildOf(c))) return false;
  if (k.variant && c.variant !== k.variant) return false;
  if (k.measure && !Object.keys(k.measure).every(w => { const v = growValue(c, w), r = k.measure[w]; return (r.gte == null || v >= r.gte) && (r.lt == null || v < r.lt) && (r.lte == null || v <= r.lte) && (r.gt == null || v > r.gt); })) return false;
  if (k.npcTag) { const nb = npcBody(k.npcTag[0] || curScope().npc); if (!nb || !arr(k.npcTag[1]).every(t => hasTag(nb, t))) return false; }   // { npcTag: [npc id | null (the scene's), tag(s)] }
  if (k.color && colorOf(c, k.color[0]) !== k.color[1]) return false;   // { color: [what, value] }
  if (k.notColor && colorOf(c, k.notColor[0]) === k.notColor[1]) return false;
  if (k.mutCard && !cleansable(c).length) return false;          // a mutated card the healer could cleanse
  if (k.lustLt != null && c.lust >= k.lustLt) return false;
  if (k.coinGte != null && c.coin < k.coinGte) return false;
  if (k.coinGteFlag && c.coin < (+state.flags[k.coinGteFlag] || 0)) return false;   // { coinGteFlag: "shady_price" }: enough coin for the number stored in that flag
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
    if (k.repLt && !Object.entries(k.repLt).every(([f, n]) => ((state.rep || {})[f] || 0) < n)) return false;   // { repLt: { faction: N } }: rep below N
    if (k.sentenced != null && !!state.sentence !== !!k.sentenced) return false;
    if (k.hunterPay && !(state.hunter && c.coin >= hunterFee())) return false;   // you can pay the bounty hunter off (src/bounty.js)
    if (k.remote != null && hereRemote() !== !!k.remote) return false;   // { remote: true }: ashore in a non-urban zone (src/bounty.js hereRemote)
    if (k.stocksPrisoner && stocksPrisoner() !== k.stocksPrisoner) return false;
    if (k.misnamed != null && misnamed() !== !!k.misnamed) return false;
    if (k.npcKnowsName && !npcKnowsYou(k.npcKnowsName === true ? curScope().npc : k.npcKnowsName)) return false;
    if (k.named != null) { const ids = arr(k.named === true ? curScope().npc : k.named); if (!ids.every(id => id && nameKnown(id))) return false; }   // { named: "otter_deckhand" } / { named: true } (the scene's NPC)
    if (k.notNamed != null) { const ids = arr(k.notNamed === true ? curScope().npc : k.notNamed); if (ids.some(id => id && nameKnown(id))) return false; }   // or not: { named: "id" }
    if (k.stocksOpen != null && !!stocksPrisoner() !== !!k.stocksOpen) return false; }   // stocksOpen: someone is still left to put in the stocks
  if (k.incomeActive != null && !!(state.income && state.income[k.incomeActive]) !== true) return false;   // an income stream is running
  if (k.notIncome != null && !!(state.income && state.income[k.notIncome])) return false;
  // presentation and parts (NPC preferences use these): presents masc | fem | andro (presentationOf from the femininity score), fem {gte,lt..}, prefers <lean | range>; hasCock / hasPussy true or false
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
  if (k.hasCard && !arr(k.hasCard).some(id => (c.deck || []).some(i => i.id === id))) return false;   // hasCard: a card id, or a list (any of them), in your deck
  if (k.cardTag && !arr(k.cardTag).some(t => (c.deck || []).some(i => CARDS[i.id] && (CARDS[i.id].core === t || cardTags(i.id).includes(t))))) return false;   // cardTag: a core tag or sub-tag, or a list (any), on any card in your deck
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
    if (k.gaped && !anyOf(k.gaped, h => (h === "ass" ? analLoose(c) >= 3 : h === "vag" ? (c.body.gapeV || 0) >= 2 : false))) return false;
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
  if (k.visitedHoursGte) { const v = (state.firstVisitAt || {})[k.visitedHoursGte.area]; if (v == null || state.clock - v < k.visitedHoursGte.hours) return false; }   // { visitedHoursGte: { area: "tsuzumi:swamp", hours: 96 } }: hours since first visiting that zone
  if (k.depthGte != null && (state.depth || 0) < k.depthGte) return false;   // delve depth of the zone you are in (0 = entrance); see delve in src/world.js
  if (k.depthLt != null && (state.depth || 0) >= k.depthLt) return false;
  if (k.depth) { const d = state.depth || 0, x = k.depth; if (typeof x === "number" ? d !== x : ((x.gte != null && d < x.gte) || (x.lte != null && d > x.lte) || (x.lt != null && d >= x.lt) || (x.eq != null && d !== x.eq))) return false; }   // { depth: N } exact, or { depth: { gte, lte, lt, eq } }
  if (k.bounty) { const x = k.bounty, bid = x.id || bountyCur(); if (!bid || !bountyIs(bid, x.state || "active")) return false; }   // (id omitted: the current contract) { bounty: { id, state: "open" | "active" | "done" | "turnin" | "bribe" | "release" | [..] } }
  if (k.bountyOutcome && !bountyOutcomeDef(bountyCur(), k.bountyOutcome)) return false;   // { bountyOutcome: "bribe" }: the current contract allows that outcome
  if (k.waters != null && ![].concat(k.waters).includes(watersNow())) return false;   // { waters: "inner" | "outer" | "distant" | [..] }: the open water you are sailing or anchored in (voyage or a sea zone); false ashore
  if (k.pregnant != null) { const pr = c.preg && PREGNANCY[c.preg.kind] ? c.preg : null, w = k.pregnant; if (!(w === true ? !!pr : w === false ? !pr : !!pr && pr.kind === w)) return false; }   // { pregnant: true } any kind; "eggs" / "live" a kind; false: not
  if (k.eggs != null && !!(c.preg && c.preg.kind === "eggs") !== !!k.eggs) return false;   // { eggs: true }
  if (k.nights) { const n = ((state.nights || {})[k.nights.id] || {}).n || 0; if ((k.nights.gte != null && n < k.nights.gte) || (k.nights.gt != null && n <= k.nights.gt) || (k.nights.lt != null && n >= k.nights.lt) || (k.nights.eq != null && n !== k.nights.eq)) return false; }   // { nights: { id, gte | gt | lt | eq } }
  if (k.nightsDone) { const x = (state.nights || {})[k.nightsDone]; if (!(x && x.goal != null && x.n >= x.goal)) return false; }   // { nightsDone: id }: the counter has reached its rolled goal
  if (k.thief && !(typeof k.thief === "string" ? (state.thieves || {})[k.thief] : curThief())) return false;   // { thief: "en_gift" } a thief wears your old body in that slot; true: any
  if (k.extraChoices && !extraChoicesShown(k.extraChoices)) return false;   // { extraChoices: "svc_uncurse" }: a choice added with FS.sceneChoice would show there
  if (k.plan && planOf(c) !== k.plan) return false;   // { plan: "naga" }
  if (k.planFlag && !arr(k.planFlag).every(f => hasPlanFlag(c, f))) return false;   // { planFlag: "noHands" }
  if (k.understands) {   // { understands: "panda" }: true if you are not speaking that tongue, or the NPC lists it on understands
    const lang = k.understands, speaking = mainSpecies(c) === lang;
    if (speaking) { const n = k.npc || (typeof curScope === "function" && curScope().npc) || (state.talk && state.talk.npc); const d = n && typeof npcDef === "function" && npcDef(n); if (!(d && (d.understands || []).includes(lang))) return false; }
  }
  if (k.flag) {   // story flags, or a reserved plan-flag name (noPants, noHands, grip, ...)
    if (PLAN_FLAG_SET.has(k.flag)) { if (!hasPlanFlag(c, k.flag)) return false; }
    else if (!(state.flags || {})[k.flag]) return false;
  }
  if (k.notFlag && arr(k.notFlag).some(f => PLAN_FLAG_SET.has(f) ? hasPlanFlag(c, f) : (state.flags || {})[f])) return false;   // notFlag: one flag or a list (none of them set)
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
// Parts (the seven VISIBLE slots). Genitals are organs (src/anatomy.js: organLocked covers the hex and genital lock curses).
// A lock curse (curse.locks: [slots], lockSp: species) pins those slots while they are of that species: cow parts stay cow, the rest can still change.
const slotLocked = (c, slot) => (slot === "genitals" ? organLocked(c, "cock") || organLocked(c, "pussy") : (c.curses || []).some(id => { const C = CURSES[id]; return C && C.locks && C.locks.includes(slot) && (!C.lockSp || ((PARTS[slot] || {})[c.parts[slot]] || {}).species === C.lockSp); }));
// setPart(c, slot, id): a visible slot. "torso" is accepted as a build: it sets the frame to that BUILD_PRESETS weight / tone (chest / ass are derived and ignored).
function setPart(c, slot, id) {
  if (slot === "torso") { if (BUILD_PRESETS[id]) Object.assign(c.body, BUILD_PRESETS[id]); c.hp = Math.min(c.hp, derive(c).maxHp); return; }
  if (!VISIBLE.includes(slot) || !PARTS[slot][id] || slotLocked(c, slot)) return;
  const before = c.parts[slot]; c.parts[slot] = id;
  if (before !== id && c.deck && typeof deckOnGain === "function") deckOnGain(c, slot, id);   // a chance per deck card to mutate toward the new part's pool
  c.hp = Math.min(c.hp, derive(c).maxHp);
}
// the curse holding a slot (for marking it felt when it blocks a change)
const slotLocker = (c, slot) => (slot === "genitals" ? organLocker(c) : (c.curses || []).find(id => { const C = CURSES[id]; return C && C.locks && C.locks.includes(slot) && (!C.lockSp || ((PARTS[slot] || {})[c.parts[slot]] || {}).species === C.lockSp); }));
function transformPart(c, slot, id, announce) {
  if (slot !== "torso" && slotLocked(c, slot)) { feel(c, slotLocker(c, slot)); return; }
  setPart(c, slot, id);
  const T = (PARTS[slot] || {})[id]; if (announce !== false && T && T.tf) log("*" + prose(T.tf, { c }) + "*");
  if (c === state.player) checkTfThresholds();
}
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
