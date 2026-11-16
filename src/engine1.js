
// ======================================================================
// ENGINE  (fixed mechanics: no content lives below this line)
// ======================================================================
let state = null;
let settings = { adultOk: false, hideExplicit: false, noTheft: false, noBadEnds: false, dev: false };
const VISIBLE = ["head", "covering", "arms", "lowerBody", "tail", "wings", "horns"];
const SWAP_KEYS = ["colors", "parts", "body", "height", "pro", "label", "hp", "lust", "corruption", "mental", "coin", "items", "curses", "libido", "variant", "hex", "deck"];   // Libido goes with the body; kinks only if the swap says so (opts.kinks)
const CORR_SOURCES = ["choice", "loss", "swap"];   // the ONLY ways Corruption can rise
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function loadSettings() { try { Object.assign(settings, JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}")); } catch (e) {} }
function saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) {} }

// ---------------------------------------------------------------- seeded PRNG (mulberry32; state lives in state.rng so saves replay)
function rand() {
  let t = (state.rng = (state.rng + 0x6D2B79F5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function randInt(n) { return Math.floor(rand() * n); }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = randInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function weightedPick(list) {
  const total = list.reduce((s, x) => s + x.w, 0); if (!total) return null;
  let r = rand() * total;
  for (const x of list) { r -= x.w; if (r < 0) return x; }
  return list[list.length - 1];
}

// ---------------------------------------------------------------- creatures & bodies
function sexOf(c) { return c.parts.genitals.endsWith("_f") ? "f" : "m"; }
function fmtNum(n) { return (Math.round(n * 10) / 10).toString(); }
function adjFor(table, n) {   // a row's word may be a list: pick one (cosmetic random, never the seeded RNG)
  const rows = ADJ[table], row = rows.find(r => n < r[0]) || rows[rows.length - 1], w = row[1];
  return Array.isArray(w) ? w[Math.floor(Math.random() * w.length)] : w;
}
function clampEndow(k, v) { const [lo, hi] = ENDOW_LIMITS[k]; return clamp(k === "vagLoose" || k === "breasts" || k === "ass" ? Math.round(v) : Math.round(v * 10) / 10, lo, hi); }
function syncChest(c) { const b = c.body.breasts; c.parts.chest = b <= 0 ? "flat" : b <= 4 ? "modest" : "full"; }
function makeCreature(o) {
  const f = FORMS[o.form], sex = o.sex || "m", base = ENDOW_BASE[f.species], og = ORIGINS[o.origin || "human"];
  const useOrigin = o.form === "human" && og;   // an origin only sets the starting human-shaped body; transformations replace any of it
  const parts = Object.assign({ horns: "none" }, f.parts, useOrigin ? { head: og.head, covering: og.covering } : {}, {
    torso: o.torso || (useOrigin ? og.torso : f.torso), chest: "flat",
    genitals: f.species + "_" + sex, ass: f.parts.lowerBody === "stag" ? "taur" : "biped"
  });
  const body = { cockLen: base.cockLen, vagDepth: base.vagDepth, vagLoose: base.vagLoose,
    breasts: sex === "f" ? BREAST_START.f + (o.form === "demon" ? 2 : 0) : 0, ass: sex === "f" ? 5 : 3 };
  const c = { label: f.name, name: o.name || "", pro: o.pro || (sex === "f" ? "she" : "he"), orient: o.orient || "both", origin: o.origin || "human",
    stats: Object.assign({}, (og && og.stats) || { might: 3, grace: 3, wit: 3, will: 3, charm: 3, luck: 3 }, o.stats || {}),
    parts, body, height: o.height || (useOrigin ? og.height : f.height),
    hp: 1, lust: o.lust || 0, corruption: o.corruption || 0, mental: o.mental == null ? 70 : o.mental, coin: o.coin == null ? 10 : o.coin, items: {}, curses: [], libido: o.libido == null ? LIBIDO_BASE : o.libido, kinks: [] };
  if (o.numbers) Object.assign(c.body, o.numbers);
  syncChest(c);
  c.hp = Math.round(derive(c).maxHp * (o.hpFrac || 1));
  return c;
}
// ---- numeric body: grow / shrink (what = cock | bust | pussy | ass); returns the real change
function growBody(c, what, n, quiet) {
  const b = c.body, d = derive(c), me = c === state.player, before = JSON.parse(JSON.stringify(b)); let msg = "";
  const up = n > 0, ab = Math.abs(n);
  if (what === "cock") {
    if (!d.tags.has("cock")) { if (!quiet && me) log("*You feel a tingle where a cock would be, if you had one. You do not, and it goes away, a little sulkily.*"); return 0; }
    b.cockLen = clampEndow("cockLen", b.cockLen + n);
    msg = up ? `Your cock swells with a hot, tingling rush and gains ${fmtNum(b.cockLen - before.cockLen)} inches. It is now ${fmtNum(b.cockLen)} inches long and ${fmtNum(girthOf(c))} thick, and your balls have grown to ${fmtNum(ballOf(c))} inches across to match.`
      : `Your cock shrinks back, losing ${fmtNum(before.cockLen - b.cockLen)} inches. It is now ${fmtNum(b.cockLen)} inches long and ${fmtNum(girthOf(c))} thick.`;
  } else if (what === "bust") {
    b.breasts = clampEndow("breasts", b.breasts + n); syncChest(c);
    msg = up ? `A heavy tingle runs through your chest and your breasts swell ${ab > 1 ? ab + " cup sizes" : "a cup size"}, to ${b.breasts ? bandOf(c) + CUPS[b.breasts] : "barely there"}. Nothing you own fits the same.`
      : b.breasts ? `Your breasts deflate in a soft, ticklish rush down to ${CUPS[b.breasts]}-cup.` : `Your breasts deflate away entirely, leaving a flat chest and a faint sense of loss.`;
  } else if (what === "pussy") {
    if (!d.tags.has("pussy")) { if (!quiet && me) log("*Nothing much happens: you'd need a pussy for that.*"); return 0; }
    b.vagDepth = clampEndow("vagDepth", b.vagDepth + n); b.vagLoose = clampEndow("vagLoose", b.vagLoose + (ab >= 2 ? (up ? 1 : -1) : 0));
    msg = up ? `Warmth spreads through your pussy, deepening and softening it: ${fmtNum(b.vagDepth)} inches deep now, and ${LOOSE_WORDS[b.vagLoose]}.` : `Your pussy tightens with a slow, delicious squeeze: ${fmtNum(b.vagDepth)} inches deep now, and ${LOOSE_WORDS[b.vagLoose]}.`;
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
function shapeOf(c) { const gp = PARTS.genitals[c.parts.genitals]; if (gp && gp.shape) return gp.shape; return GENITAL_SHAPE[(PARTS.genitals[c.parts.genitals] || { species: "human" }).species] || GENITAL_SHAPE.human; }
function girthOf(c) { return Math.round(c.body.cockLen * shapeOf(c).girth * 10) / 10; }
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
function heightText(c) { const inches = Math.round(derive(c).heightCm / 2.54); return Math.floor(inches / 12) + "'" + (inches % 12) + '"'; }
function lengthText(cm) { const inches = Math.round(cm / 2.54); return Math.floor(inches / 12) + "'" + (inches % 12) + '"'; }
function weightLb(c) {
  const d = derive(c), inch = d.heightCm / 2.54, bmi = { lean: 21, stocky: 26, soft: 27, wiry: 19.5 }[c.parts.torso] || 22;
  let w = inch * inch * bmi / 703; if (d.tags.has("taur")) w *= 3.4; w += c.body.breasts * 1.2 + (d.tags.has("cock") ? ballOf(c) * 0.4 : 0);
  return Math.round(w / 5) * 5;
}
function measurements(c) {
  c = c || state.player; const d = derive(c), b = c.body, rows = [];
  rows.push(["Height", heightText(c)]); rows.push(["Weight", weightLb(c) + " lb"]); rows.push(["Build", PARTS.torso[c.parts.torso].name.replace(" build", "")]);
  rows.push(["Breasts", b.breasts > 0 ? `${bandOf(c)}${CUPS[b.breasts]} (bust ${bustOf(c)}")` : `flat (band ${bandOf(c)}")`]);
  rows.push(["Waist / hips", `${waistOf(c)}" / ${hipsOf(c)}"`]);
  if (d.tags.has("cock")) {
    const s = shapeOf(c); rows.push(["Cock", `${fmtNum(b.cockLen)}" long, ${fmtNum(girthOf(c))}" across`]);
    if (flareOf(c)) rows.push([s.flareName[0].toUpperCase() + s.flareName.slice(1), `${fmtNum(flareOf(c))}" across`]);
    rows.push(["Balls", `${fmtNum(ballOf(c))}" each`]);
  }
  if (d.tags.has("pussy")) rows.push(["Pussy", `${fmtNum(b.vagDepth)}" deep, ${LOOSE_WORDS[b.vagLoose]}`]);
  rows.push(["Ass", `${adjFor("ass", b.ass)} (${b.ass}/10)`]);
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
  if (nonhuman === 0) tags.add("passing"); else tags.add("supernatural");
  if (nonhuman >= 1 && nonhuman <= 2) tags.add("mixed");
  if (nonhuman >= 3) tags.add("monstrous");
  const height = c.height + heightMod;
  if (tags.has("taur") || height >= 195) tags.add("large");
  if (height < 155) tags.add("small");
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
  Object.keys(species).forEach(sp => { if (sp !== "human" && species[sp] >= ATTUNE_PARTS) passives.push({ id: "attuned_" + sp, source: "attunement", text: `Attuned to the ${SPECIES_LABEL[sp]}: your ${sp} transformation cards add double pressure.`, mods: {} }); });
  const bonus = passives.reduce((s, p) => s + (((p.mods || {}).maxHp) || 0), 0);
  return { tags, passives, cards, species, nonhuman, heightCm: height, maxHp: 40 + hpMod + bonus, bodyType: tags.has("taur") ? "taur" : "biped" };
}
function hasTag(c, t) {
  if (t === "byLust") return state && state.lastEnd === "lust";
  if (t === "byHp") return state && state.lastEnd === "hp";
  if (t.indexOf(":") > 0) { const [s, id] = t.split(":"); return c.parts[s] === id; }
  return derive(c).tags.has(t);
}
function getMods(c) {
  const m = {}, add = mods => Object.keys(mods || {}).forEach(k => { m[k] = (m[k] || 0) + mods[k]; });
  derive(c).passives.forEach(p => { if (checkCond(p.cond, c)) add(p.mods); });
  (c.curses || []).forEach(id => { if (CURSES[id]) add(CURSES[id].mods); });   // curses are persistent conditions with real effects
  return m;
}
function checkCond(k, c) {
  if (!k) return true; c = c || state.player;
  const arr = v => (Array.isArray(v) ? v : [v]);
  if (k.tag && !arr(k.tag).every(t => hasTag(c, t))) return false;
  if (k.notTag && arr(k.notTag).some(t => hasTag(c, t))) return false;
  if (k.tagAny && !arr(k.tagAny).some(t => hasTag(c, t))) return false;
  if (k.corrGte != null && c.corruption < k.corrGte) return false;
  if (k.corrLt != null && c.corruption >= k.corrLt) return false;
  if (k.mentalGte != null && c.mental < k.mentalGte) return false;
  if (k.mentalLt != null && c.mental >= k.mentalLt) return false;
  if (k.lustGte != null && c.lust < k.lustGte) return false;
  if (k.lustLt != null && c.lust >= k.lustLt) return false;
  if (k.coinGte != null && c.coin < k.coinGte) return false;
  if (k.spGte && !((derive(c).species[k.spGte[0]] || 0) >= k.spGte[1])) return false;
  if (k.hasCurse && !((c.curses || []).length > 0)) return false;
  if (k.item && !(c.items[k.item] > 0)) return false;
  if (k.notItem && c.items[k.notItem] > 0) return false;
  if (k.statGte && !Object.keys(k.statGte).every(s => statOf(c, s) >= k.statGte[s])) return false;
  if (k.hasKink && !((c.kinks || []).length > 0)) return false;
  if (k.kink && !(c.kinks || []).includes(k.kink)) return false;
  if (k.canSwap && ((typeof k.canSwap === "string" ? (state.thieves || {})[k.canSwap] : curThief()) || settings.noTheft)) return false;   // a body swap is possible: nobody is wearing your old body (canSwap: "<scenario>" checks that scenario's thief), and swaps are not disabled
  { const npc = k.npc || curScope().npc, anyOf = (v, f) => arr(v).some(f);   // npc: explicit NPC id for the fit / prej keys of this cond (else the scene's NPC)
    if (k.fit && !anyOf(k.fit, w => fitState("fit", npc, null, w))) return false;
    if (k.fitVag && !anyOf(k.fitVag, w => fitState("fitvag", npc, null, w))) return false;
    if (k.fitAss && !anyOf(k.fitAss, w => fitState("fitass", npc, null, w))) return false;
    if (k.prej && !anyOf(k.prej, r => prejIs(npc, c, r))) return false;
    if (k.notPrej && anyOf(k.notPrej, r => prejIs(npc, c, r))) return false; }
  if (k.aboard != null && !!state.aboard !== k.aboard) return false;
  if (k.libidoGte != null && (c.libido == null ? LIBIDO_BASE : c.libido) < k.libidoGte) return false;
  if (k.heightLtIn != null && derive(c).heightCm / 2.54 >= k.heightLtIn) return false;
  if (k.heightGteIn != null && derive(c).heightCm / 2.54 < k.heightGteIn) return false;
  if (k.curse && !(c.curses || []).includes(k.curse)) return false;
  if (k.notCurse && (c.curses || []).includes(k.notCurse)) return false;
  if (k.orient && !arr(k.orient).includes(c.orient)) return false;
  if (k.notOrient && arr(k.notOrient).includes(c.orient)) return false;
  if (k.tod && !arr(k.tod).includes(todNow())) return false;
  if (k.notTod && arr(k.notTod).includes(todNow())) return false;
  if (k.dayGte != null && dayNow() < k.dayGte) return false;
  if (k.flag && !(state.flags || {})[k.flag]) return false;
  if (k.notFlag && (state.flags || {})[k.notFlag]) return false;
  if (k.enemyLustGte != null && !(state.combat && state.combat.enemy.lust >= k.enemyLustGte)) return false;
  if (k.anyOf && !k.anyOf.some(x => checkCond(x, c))) return false;
  if (k.allOf && !k.allOf.every(x => checkCond(x, c))) return false;
  return true;
}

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

// ---------------------------------------------------------------- prose parser (tiny tag language)
function raceLabel(c) {
  const d = derive(c), keys = Object.keys(d.species);
  if (!d.nonhuman) return d.tags.has("elf") && !d.tags.has("orc") ? "elf" : d.tags.has("orc") && !d.tags.has("elf") ? "orc" : "human";
  if (!keys.length) return "human";
  const lab = k => (k === "stag" && d.tags.has("taur") ? "stag-taur" : SPECIES_LABEL[k]);
  if (keys.length === 1) return lab(keys[0]);
  keys.sort((a, b) => d.species[b] - d.species[a] || (a < b ? -1 : 1));
  return lab(keys[0]) + " with " + keys.slice(1).map(lab).join(" and ") + " traits";
}
// Prose conds usable in [if ...]: a part/body tag (hasTag), a time of day (morning, afternoon, evening, night, and day = morning or afternoon), or `first`
// (the first time this text id renders; see prose ctx.id and state.seenText). `!` negates any of them.
function condTrue(name, c, first, th) {
  if (name === "first") return !!first;
  if (name.startsWith("thief:")) {   // [if thief:<tag or part id>] reads the scene's thief; [if thief:<scenario>:<tag or part id>] reads that scenario's thief
    const p = name.split(":"), x = p[p.length - 1], t = p.length >= 3 ? thiefFor(p[1]) : th;
    return !!(t && (derive(t.rec).tags.has(x) || Object.values(t.rec.parts).includes(x)));
  }
  { const p = name.split(":");
    if (FIT_KEYS[p[0]] && p.length >= 2) return fitState(p[0], p.length >= 3 ? p[1] : curScope().npc, state.player, p[p.length - 1]);   // [if fit:big] / [if fit:<npc>:big]; fitvag, fitass the same
    if (p[0] === "prej") return p.length === 1 ? prejIs(curScope().npc, state.player) : prejIs(p.length >= 3 ? p[1] : curScope().npc, state.player, p[p.length - 1]);   // [if prej] / [if prej:<reaction>] / [if prej:<npc>:<reaction or any>]
  }
  if (name === "likesmen" || name === "likeswomen") return attractedTo(c, name === "likesmen" ? "m" : "f") === true;   // attractedTo(): orientation, and an imposed straight / gay kink (the pig hex) overrides it; bi is both
  if (name === "scaled") {   // a scales covering, or any reptile / dragon / kobold part or tag (none of these forms exist yet; the cond works once they do)
    const d = derive(c), cov = PARTS.covering && PARTS.covering[c.parts.covering];
    return /scale/i.test(c.parts.covering || "") || !!(cov && ((cov.tags || []).includes("scales") || /scale/i.test(cov.name || ""))) || SCALED_SPECIES.some(sp => d.species[sp] || d.tags.has(sp));
  }
  if (name === "day") return ["morning", "afternoon"].includes(todNow());
  if (["morning", "afternoon", "evening", "night"].includes(name)) return todNow() === name;
  return hasTag(c, name);
}
const SCALED_SPECIES = ["reptile", "dragon", "kobold"];
// Cosmetic randomness for [pick]: deliberately NOT the seeded game RNG, so picking words never desyncs seeded combat or saves.
const proseRand = () => Math.random();
// One pass over the tag language, innermost first, with a stack so [x], [if] and [pick] nest in any order.
// [x]a[|]b[/x]  [if cond]a[else]b[/if]  [pick]a[|]b[|]c[/pick]. A tag that does not match its opener is left as plain text.
function proseTags(s, c, first, th) {
  const re = /\[(x|\/x|\||else|\/if|pick|\/pick)\]|\[if (!?)([^\]\s]+)\]/g, root = { t: "root", br: [""], raw: "" }, stack = [root];
  const top = () => stack[stack.length - 1], add = str => { const f = top(); f.br[f.br.length - 1] += str; };
  const flat = f => f.raw + f.br.map((b, i) => (i ? (f.t === "if" ? "[else]" : "[|]") : "") + b).join("");   // an unclosed tag: put it back as it was
  let last = 0, m;
  while ((m = re.exec(s))) {
    add(s.slice(last, m.index)); last = re.lastIndex;
    const tag = m[1], f = top();
    if (m[3]) { stack.push({ t: "if", neg: !!m[2], cond: m[3], br: [""], raw: m[0] }); continue; }
    if (tag === "x" || tag === "pick") { stack.push({ t: tag, br: [""], raw: m[0] }); continue; }
    if (tag === "|") { if (f.t === "x" || f.t === "pick") f.br.push(""); else add(m[0]); continue; }
    if (tag === "else") { if (f.t === "if" && f.br.length === 1) f.br.push(""); else add(m[0]); continue; }
    const want = tag === "/x" ? "x" : tag === "/if" ? "if" : "pick";
    if (f.t !== want) { add(m[0]); continue; }
    stack.pop();
    const out = want === "x" ? (settings.hideExplicit ? (f.br[1] || "") : f.br[0])
      : want === "if" ? ((condTrue(f.cond, c, first, th) !== f.neg) ? f.br[0] : (f.br[1] || ""))
      : f.br[Math.floor(proseRand() * f.br.length)];
    add(out);
  }
  add(s.slice(last));
  while (stack.length > 1) { const f = stack.pop(); add(flat(f)); }
  return root.br[0];
}
// ctx: { c: the creature (default you), pro, id: a text id for [if first] (scene:<id>, area:<island>:<area>, arrive:<island>); the id is marked seen after the render }
function prose(s, ctx) {
  ctx = ctx || {}; const c = ctx.c || state.player; const pro = PRONOUNS[ctx.pro || c.pro] || PRONOUNS.they;
  const first = !!(ctx.id && state && !(state.seenText || {})[ctx.id]);
  const th = thiefFor(ctx.scenario);   // [thief] tags and [if thief:..] read this thief: ctx.scenario, else the scene's, else the current one
  let out = proseTags(String(s), c, first, th);
  if (ctx.id && state) { state.seenText = state.seenText || {}; state.seenText[ctx.id] = true; }
  const b = c.body || {};
  const num = { cocklen: fmtNum(b.cockLen), cockadj: c.body && derive(c).tags.has("cock") ? adjFor("cock", b.cockLen) : "", cockgirth: c.body ? fmtNum(girthOf(c)) : "", flare: c.body ? fmtNum(flareOf(c) || girthOf(c)) : "", balls: c.body ? fmtNum(ballOf(c)) : "", ballobj: c.body ? (BALL_OBJECTS.find(r => ballOf(c) < r[0]) || BALL_OBJECTS[BALL_OBJECTS.length - 1])[1] : "balls", cockadj: adjFor("cock", b.cockLen), ballsadj: adjFor("ball", ballOf(c)),
    cup: CUPS[b.breasts] || "A", bustadj: adjFor("bust", b.breasts), vdepth: fmtNum(b.vagDepth), vloose: LOOSE_WORDS[b.vagLoose] || "snug", assadj: adjFor("ass", b.ass) };
  out = out.replace(/\b([Aa]) \[(cockadj|ballsadj|bustadj|assadj)\]/g, (m, a, t) => a + (/^[aeiou]/i.test(num[t]) ? "n" : "") + " [" + t + "]");
  const gp = PARTS.genitals[c.parts.genitals], cv = PARTS.covering[c.parts.covering], co = c.colors || {};
  num.cockcolor = co.cock || (gp && (gp.color || GENITAL_COLORS[gp.species])) || DEFAULT_COLORS.cock;
  num.skincolor = co.skin || (cv && cv.color) || DEFAULT_COLORS.skin; num.furcolor = co.fur || (cv && cv.color) || DEFAULT_COLORS.fur;
  const thiefVals = t => { const tp = PRONOUNS[t ? presentedPro(t.rec) : "they"], tn = t ? t.wearsName || "someone" : "someone", o = { thief: tn, thiefreal: t && t.name ? t.name : tn };   // [thief]: the name they go by now (your old one); [thiefreal]: their own name (the one you carry)
    ["he", "him", "his", "hers", "himself"].forEach(k => { o["thief" + k] = tp[k]; }); return o; };
  Object.assign(num, thiefVals(th));
  const nouns = { face: "head", covering: "covering", hands: "arms", legs: "lowerBody", tail: "tail", wings: "wings", horns: "horns", sex: "genitals", chest: "chest", ass: "ass" };
  out = out.replace(/\[(\w+)(?::(\w+))?\]/g, (m, t, arg) => {
    const lower = t.toLowerCase(); let v;
    if (arg) {   // scoped forms: [thief:imp] [thiefhe:imp] [Thiefhe:imp] [thiefreal:imp], [prejtag:<npc>] [prejreaction:<npc>]
      if (/^thief/.test(lower)) v = thiefVals(thiefFor(arg))[lower];
      else if (lower === "prejtag" || lower === "prejreaction") { const pm = prejudiceOf(arg, state.player); v = pm ? (lower === "prejtag" ? pm.tag : pm.reaction) : ""; }
      if (v === undefined) return m;
      return v && t[0] !== lower[0] ? v[0].toUpperCase() + v.slice(1) : v;
    }
    if (lower === "prejtag" || lower === "prejreaction") { const pm = prejudiceOf(curScope().npc, state.player); v = pm ? (lower === "prejtag" ? pm.tag : pm.reaction) : ""; }   // what you carry that triggered the NPC's prejudice (empty if none)
    else if (pro[lower]) v = pro[lower];
    else if (nouns[t]) v = PARTS[nouns[t]][c.parts[nouns[t]]].noun;
    else if (t === "height") v = heightText(c);
    else if (num[lower] !== undefined) v = num[lower];
    else if (t === "build") v = PARTS.torso[c.parts.torso].name.replace(" build", "");
    else if (t === "race") v = raceLabel(c);
    else if (t === "name") v = c.name || "you";
    else return m;
    return v && t[0] !== lower[0] ? v[0].toUpperCase() + v.slice(1) : v;
  });
  return out;
}

// ---------------------------------------------------------------- appearance ("Look at yourself"): stable paragraph order
function describeBody(c) {
  c = c || state.player;
  const P = slot => PARTS[slot][c.parts[slot]], r = s => prose(s, { c }), d = derive(c);
  const race = raceLabel(c), art = /^[aeiou]/i.test(race) ? "an" : "a";
  const taurLine = d.tags.has("taur") ? ` Your animal half stretches about ${lengthText(d.heightCm * 1.15)} from chest to rump.` : "";
  const paras = [];
  paras.push(r(`You are ${art} ${race}, standing [height] tall and weighing in around ${weightLb(c)} lb.${taurLine} ${P("torso").desc}`));
  paras.push(r([P("head").desc, P("horns").desc, P("covering").desc].filter(Boolean).join(" ")));
  paras.push(r([P("arms").desc, P("wings").desc].filter(Boolean).join(" ")));
  paras.push(r(P("chest").desc));
  paras.push(r([P("lowerBody").desc, P("tail").desc, P("ass").desc].filter(Boolean).join(" ")));
  const g = settings.hideExplicit
    ? `Below the waist you are [if male]male[else]female[/if]-bodied, ${SPECIES_LABEL[P("genitals").species]} in shape, and you will leave the details to yourself.`
    : P("genitals").desc + TAUR_GENITAL_NOTE;
  paras.push(r(g));
  const mood = [];
  if (c.lust >= 60) mood.push("You are flushed and acutely aware of every brush of air on your skin.");
  if (c.corruption >= 40) mood.push("{c}There is a heat under you that was never there before, patient and pleased with itself.{/c}");
  if (c.mental < 30) mood.push("Your thoughts keep slipping away from you, like soap in a bath.");
  if (mood.length) paras.push(mood.join(" "));
  return paras;
}

// ---------------------------------------------------------------- transformation & body exchange
// A hex (c.hex, set by the hexGenitals effect) pins the genitals slot: no TF, drift or pressure changes it until dispelHex.
const slotLocked = (c, slot) => slot === "genitals" && !!c.hex;
function setPart(c, slot, id) {
  if (slotLocked(c, slot) && id !== (c.hex.part)) return;
  if (slot === "genitals" && c.body && PARTS.genitals[c.parts.genitals]) {
    const o = PARTS.genitals[c.parts.genitals].species, n = PARTS.genitals[id].species;
    if (o && n && o !== n) ["cockLen", "vagDepth", "vagLoose"].forEach(k => { c.body[k] = clampEndow(k, c.body[k] - ENDOW_BASE[o][k] + ENDOW_BASE[n][k]); });
  }
  c.parts[slot] = id;
  if (slot === "lowerBody") c.parts.ass = PARTS.lowerBody[id].tags.indexOf("taur") >= 0 ? "taur" : "biped";
  c.hp = Math.min(c.hp, derive(c).maxHp);
}
function transformPart(c, slot, id, announce) {
  if (slotLocked(c, slot)) return;
  setPart(c, slot, id);
  if (announce !== false) log("*" + prose(PARTS[slot][id].tf, { c }) + "*");
  if (c === state.player) checkTfThresholds();
}
function formTarget(c, formId, slot) { return slot === "genitals" ? FORMS[formId].species + "_" + sexOf(c) : (FORMS[formId].parts[slot] || (slot === "horns" ? "none" : undefined)); }   // a form with no horns entry has none
function differingSlots(c, formId) { return TF_PRIORITY[formId].filter(slot => !slotLocked(c, slot) && c.parts[slot] !== formTarget(c, formId, slot)); }
// ---- curses (permanent, carried in c.curses; swapped with the body)
function curseAllowed(id) { return !!CURSES[id]; }
function addCurse(pool) {
  const p = state.player, ids = (Array.isArray(pool) ? pool : [pool]).filter(id => curseAllowed(id, p) && p.curses.indexOf(id) < 0);
  if (!ids.length) return null;
  if (p.curses.length >= MAX_CURSES) { log("*You are carrying as many curses as a body can hold; this one slides off.*"); return null; }
  const id = ids[randInt(ids.length)]; p.curses.push(id); log(`*Curse gained: ${id}. (${CURSES[id].text})*`); return id;
}
const curseLocked = id => !!(CURSES[id] && CURSES[id].dispel);   // a curse with a dispel can only be removed by its dispel (dispelHex), never by an ordinary lift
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
// Partial TF: converts up to n differing slots toward a form; order is priority-weighted with a seeded roll.
function transformToward(c, formId, n) {
  const changed = [];
  for (let step = 0; step < n; step++) {
    const cand = differingSlots(c, formId);
    if (!cand.length) break;
    const slot = cand[randInt(Math.min(3, cand.length))];
    transformPart(c, slot, formTarget(c, formId, slot)); changed.push(slot);
  }
  return changed;
}
// The deck goes with the body: c.deck is null for your own (built from your parts as usual) or a list of card ids (the foe's deck, as player cards).
// Swapping stores each side's deck on the other, so a swap back restores yours. opts.names: the names swap too (the imp's Deal).
const maxLust = c => LUST_MAX;   // max Lust (fixed for now; things may change it later)
function swapBodies(a, b, opts) {
  SWAP_KEYS.forEach(k => { const t = a[k]; a[k] = b[k]; b[k] = t; });
  if (opts && opts.names) { const t = a.name; a.name = b.name; b.name = t; }
  if (opts && opts.kinks) { const t = a.kinks; a.kinks = b.kinks || []; b.kinks = t || []; }
  a.hp = clamp(a.hp, 1, derive(a).maxHp); b.hp = clamp(b.hp, 1, derive(b).maxHp);
}
// ---- thieves: one per swap SCENARIO at a time (only "imp" for now). state.thieves[scenarioId] is that thief's NPC record, state.thiefKey points at the one in focus
// (the one you are hunting or that a scene is about). The record: { scenario, by (enemy id), name (their own true name, the one you now carry; null if unnamed),
// wearsName (the name they go by now: your old one), originalName (your name before the swap), variant, rec (the body they wear: your old body, frozen as swapped,
// and rec.deck is your old deck), loc, kinks, named, flags: {}, met (fights/talks), seen (sightings), rel: { affection, stage, flags } (room for a future per-NPC relationship file) }.
const curThief = () => (state && state.thieves && state.thieves[state.thiefKey]) || null;
const thiefAt = loc => Object.keys(state.thieves || {}).map(k => state.thieves[k]).filter(t => t.loc === loc);
// Presentation (what a body reads as, from its visible parts): masculine / feminine / neutral, scored like species. Weights are data (PRESENTATION in constants.js).
function presentationScore(c) {
  const d = derive(c), b = c.body || {}; let s = 0;
  d.tags.forEach(t => { s += PRESENTATION.tags[t] || 0; });
  Object.keys(PRESENTATION.numbers).forEach(k => { const rows = PRESENTATION.numbers[k], v = b[k] == null ? 0 : b[k]; const r = rows.find(x => v < x[0]); s += r ? r[1] : 0; });
  return s;
}
const presentationOf = c => { const s = presentationScore(c); return s >= PRESENTATION.threshold ? "m" : s <= -PRESENTATION.threshold ? "f" : "n"; };
const presentedPro = c => ({ m: "he", f: "she", n: "they" })[presentationOf(c)];
// A body swap (the Imp's deal for now). opts.scenario (default: the foe id) picks the thief slot. opts.kinks: kinks swap too (default: they stay with you); the same choice is used again when you swap back.
// opts.named: the thief is a named NPC (you take his name, he takes yours and remembers it).
function doSwap(by, opts) {
  by = by || "imp"; opts = opts || {}; const def = ENEMIES[by], who = def ? def.name : "the other party", key = opts.scenario || by;
  if (settings.noTheft) { log("*(Body swaps are disabled in your content settings: nothing happens.)*"); return; }
  state.thieves = state.thieves || {};
  if (!state.thieves[key]) {   // they take the body they wore in the fight (a copy of the foe's real body); a bare call (dev, tests) builds one
    const rec = state.foe && state.foe.id === by && state.foe.body ? JSON.parse(JSON.stringify(state.foe.body)) : makeFoeBody(by);
    rec.deck = enemyDeck(by);   // their deck becomes yours (converted to player cards); yours is stored on their body for the swap back
    const npc = { scenario: key, by, name: null, wearsName: state.player.name, originalName: state.player.name, variant: rec.variant || null, rec, loc: pickThiefLoc(), kinks: !!opts.kinks, named: false, flags: {}, met: 0, seen: 0, rel: { affection: 0, stage: 0, flags: {} } };
    if (opts.named) { npc.named = true; npc.name = IMP_NAMES[randInt(IMP_NAMES.length)]; rec.name = npc.name; }   // the imp's name is now yours; he goes by your old one
    state.thieves[key] = npc;
  }
  const npc = state.thieves[key]; state.thiefKey = key;
  const before = state.player.corruption;
  swapBodies(state.player, npc.rec, { kinks: npc.kinks, names: npc.named });
  npc.loc = pickThiefLoc(); state.swapCount++;
  if (state.player.corruption !== before) state.corrLog.push({ n: state.player.corruption - before, src: "swap", t: state.turnCount });
  state.identity.byTheft = true; state.identity.theftAs = artOf(raceLabel(state.player));
  log(`*You are now ${artOf(raceLabel(state.player))}, and everything that was theirs is yours: the body, the purse, the deck, and the Corruption they were carrying. Your old body is walking away somewhere on the islands, with ${who} in it.*`);
  if (npc.named) log(`*(placeholder: the imp's name was ${npc.name}, and now it is yours. He leaves wearing your old body and answering to ${npc.originalName}.)*`);
  checkEnds();
}
function pickThiefLoc() { const ids = Object.keys(ISLANDS).filter(l => l !== state.loc && !islandLock(l)); return ids[randInt(ids.length)]; }
function doSwapBack(key) {
  const npc = key ? state.thieves[key] : curThief(); if (!npc) return;
  swapBodies(state.player, npc.rec, { kinks: npc.kinks, names: npc.named }); delete state.thieves[npc.scenario];
  state.thiefKey = Object.keys(state.thieves)[0] || null;
  if (!Object.keys(state.thieves).length) { state.identity.byTheft = false; state.identity.theftAs = null; }
  log("*You take your body back, and they go, empty-handed.*");
}

// ---------------------------------------------------------------- stat changes (the Corruption choke-point lives here)
function log(msg) { state.log.push(msg); if (state.log.length > 80) { state.log.shift(); if (state.leadFrom > 0) state.leadFrom--; } if (state.combat) (state.combat.log = state.combat.log || []).push(msg); }
function gainCorruption(n, src) {
  const kind = String(src).split(":")[0];
  if (CORR_SOURCES.indexOf(kind) < 0) throw new Error("Corruption may only rise from player choice, loss to a corrupting enemy, or body exchange; got: " + src);
  if (n <= 0) return;
  const c = state.player, before = c.corruption; c.corruption = clamp(before + n, 0, 100); n = c.corruption - before;
  state.corrLog.push({ n, src, t: state.turnCount });
  log(`*{c}Corruption +${n} (${kind === "choice" ? "your choice" : kind === "loss" ? "defeat" : "exchange"}).{/c}*`);
  checkEnds();
}
function cleanse(n) { state.player.corruption = clamp(state.player.corruption - n, 0, 100); log(`*{c}Corruption -${n}.{/c}*`); }
function addLust(c, n) { c.lust = clamp(c.lust + n, 0, 100); }   // lust never touches anything but lust
function addLibido(n) { const p = state.player, b = p.libido; p.libido = clamp(b + n, 0, 100);
  if (p.libido !== b) log(`*Libido ${n > 0 ? "+" : ""}${p.libido - b}. Your Lust now builds ${p.libido > b ? "faster" : "slower"} as the hours pass.*`); }
function addMental(n) { state.player.mental = clamp(state.player.mental + n, 0, 100); checkEnds(); }
function healPlayer(n) { const c = state.player; c.hp = clamp(c.hp + n, 0, derive(c).maxHp); }

// ---------------------------------------------------------------- time (it only moves forward; nothing is ever penalised for it)
const dayNow = () => Math.floor(state.clock / 24) + 1;
const hourNow = () => state.clock % 24;
function todOf(h) { for (const [n, a, b] of TOD) if (h >= a && h < b) return n; return "night"; }
const todNow = () => todOf(hourNow());
const pad2 = n => (n < 10 ? "0" : "") + n;
function timeText() { return `Day ${dayNow()}, ${todNow()} (${pad2(hourNow())}:00)`; }
function dateText(day) {   // placeholder calendar: real month names, no year
  let m = START_DATE.month, d = START_DATE.day + (day - 1);
  while (d > MONTHS[m][1]) { d -= MONTHS[m][1]; m = (m + 1) % 12; }
  return d + " " + MONTHS[m][0];
}
function advance(h) {
  h = Math.max(0, h || 0); state.clock += h;
  if (state.mode === "combat" || !h) return;
  const p = state.player; let gain = 0;   // Needy-style curses: Lust creeps up with the hours, but never past the curse's own cap
  (p.curses || []).forEach(id => { const k = CURSES[id]; if (k && k.hourLust && p.lust < k.hourLustCap) { const n = Math.min(k.hourLustCap - p.lust, k.hourLust * h); p.lust += n; gain += n; } });
  if (gain) log(`*Your curse keeps your Lust climbing: +${Math.round(gain)}.*`);
  // CoC hourlyCheck(): lust += lib * 0.04 per hour, unscaled (see the LIBIDO note in constants.js). Held to one decimal so it stays tidy.
  const add = (p.libido == null ? LIBIDO_BASE : p.libido) * LIB_HOURLY * h;
  p.lust = clamp(Math.round((p.lust + add) * 10) / 10, 0, 100);
}
// ---------------------------------------------------------------- overworld stats
function statOf(c, s) {   // base stat plus curse modifiers (never below 0)
  c = c || state.player; let v = (c.stats || {})[s] || 0;
  (c.curses || []).forEach(id => { const k = CURSES[id]; if (k && k.stats && k.stats[s]) v += k.stats[s]; });
  if (c === state.player) Object.keys(STATUSES).forEach(id => { if (hasStatus(id) && STATUSES[id].stats && STATUSES[id].stats[s]) v += STATUSES[id].stats[s]; });
  return Math.max(0, v);
}
const hasStatus = id => !!(state && state.status && state.status[id] > state.clock);   // timed statuses (STATUSES in constants.js): state.status[id] is the clock hour they end
function addStatus(id) { const S = STATUSES[id]; state.status[id] = state.clock + S.hours; log(`*${S.name}: ${S.text} (about ${S.hours} hours)*`); }
function addStat(s, n) {
  const p = state.player, before = p.stats[s]; p.stats[s] = clamp(before + n, 1, STAT_MAX);
  if (p.stats[s] !== before) log(`*${STAT_NAMES[s]} ${n > 0 ? "+" : ""}${p.stats[s] - before}.*`);
}
function checkChance(stat, dc) { return clamp((11 - (dc - statOf(state.player, stat))) / 10, 0, 1); }   // d10 + stat >= dc
function rollCheck(stat, dc) { const roll = randInt(10) + 1, total = roll + statOf(state.player, stat); return { roll, total, pass: total >= dc }; }
// ---------------------------------------------------------------- orientation: attraction nudges lust dealt AND taken against sexed enemies
function attractedTo(c, sex) {   // sex: "m" | "f" | null (unsexed enemies are neutral)
  if (!sex) return null;
  const kk = c.kinks || [];
  if (kk.includes("straight")) return sex !== sexOf(c);
  if (kk.includes("gay")) return sex === sexOf(c);
  const o = c.orient; return o === "both" || (o === "men" && sex === "m") || (o === "women" && sex === "f");
}
function orientMult(c, enemyDef) {   // an imposed orientation kink doubles the swing
  const a = attractedTo(c, enemyDef && enemyDef.sex), k = (c.kinks || []).some(x => KINKS[x] && KINKS[x].orient) ? 2 : 1;
  return a === null ? 1 : a ? 1 + ORIENT_MULT * k : 1 - ORIENT_MULT * k;
}
// ---------------------------------------------------------------- records (v0.7: ONE record)
// state.identity.orig is the hidden backend truth, and is never shown. The Records tab shows the in-character understanding derived from it:
// Corruption 80+ overwrites it for good (corrAs), body theft overwrites it until you swap back (theftAs), and an event can overwrite it (eventAs).
const artOf = race => (/^[aeiou]/i.test(race) ? "an " : "a ") + race;
function recordOverwritten() { return !!(state.identity && (state.identity.byCorr || state.identity.byTheft || state.identity.eventAs)); }
function checkOverwrite() {
  const id = state.identity; if (!id || id.byCorr || state.player.corruption < OVERWRITE_CORR) return;
  id.byCorr = true; id.corrAs = artOf(raceLabel(state.player)); log("*{c}Your record now says you were always like this. You almost believe it.{/c}*");
}
function recordLines() {
  const id = state.identity, o = id.orig, p = state.player;
  const as = (id.byCorr && id.corrAs) || (id.byTheft && id.theftAs) || id.eventAs || ORIGINS[o.origin].art;
  const rec = [`You started your journey as ${as}. You set off from Pencreak on ${o.date}.`,
    `Name: ${p.name || "(none)"}. Pronouns: ${p.pro}. Attracted to: ${ORIENTATIONS[p.orient]}.`];
  const now = [`You are ${artOf(raceLabel(p))}, ${heightText(p)} tall. It is ${timeText()}.`];
  return { record: rec, now };
}
function setCurrentRecord(o) {   // the current record is free to change at any time
  const p = state.player;
  if (o.name != null) p.name = String(o.name).slice(0, 24);
  if (o.pro && PRONOUNS[o.pro]) p.pro = o.pro;
  if (o.orient && ORIENTATIONS[o.orient]) p.orient = o.orient;
}

function checkEnds() {
  if (!state || state.mode === "end") return;
  const p = state.player; let id = null;
  checkOverwrite();
  if (p.corruption >= 100) id = "fallen"; else if (p.mental <= 0) id = "hollow";
  if (!id) return;
  if (settings.noBadEnds) {
    if (id === "fallen") p.corruption = 75; else p.mental = 25;
    log("*(Bad ends are disabled in your content settings: something drags you back from the edge.)*"); return;
  }
  state.mode = "end"; state.endId = id; state.combat = null; state.scene = null;
}
