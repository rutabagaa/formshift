
// ======================================================================
// ENGINE  (fixed mechanics: no content lives below this line)
// ======================================================================
let state = null;
let settings = { adultOk: false, hideExplicit: false, noTheft: false, noBadEnds: false };
const VISIBLE = ["head", "covering", "arms", "lowerBody", "tail", "wings"];
const SWAP_KEYS = ["parts", "height", "pro", "label", "hp", "lust", "corruption", "mental", "scrip", "items", "curses"];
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
function makeCreature(o) {
  const f = FORMS[o.form], sex = o.sex || "m";
  const parts = Object.assign({}, f.parts, {
    torso: o.torso || f.torso, chest: sex === "f" ? (o.form === "demon" ? "full" : "modest") : "flat",
    genitals: f.species + "_" + sex, ass: f.parts.lowerBody === "stag" ? "taur" : "biped"
  });
  const c = { label: f.name, pro: o.pro || (sex === "f" ? "she" : "he"), parts, height: o.height || f.height,
    hp: 1, lust: o.lust || 0, corruption: o.corruption || 0, mental: o.mental == null ? 70 : o.mental, scrip: o.scrip == null ? 10 : o.scrip, items: {}, curses: [] };
  c.hp = Math.round(derive(c).maxHp * (o.hpFrac || 1));
  return c;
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
  if (c.corruption >= 40) tags.add("corrupt");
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
  const m = {};
  derive(c).passives.forEach(p => { if (checkCond(p.cond, c)) Object.keys(p.mods || {}).forEach(k => { m[k] = (m[k] || 0) + p.mods[k]; }); });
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
  if (k.scripGte != null && c.scrip < k.scripGte) return false;
  if (k.spGte && !((derive(c).species[k.spGte[0]] || 0) >= k.spGte[1])) return false;
  if (k.hasCurse && !((c.curses || []).length > 0)) return false;
  if (k.item && !(c.items[k.item] > 0)) return false;
  if (k.notItem && c.items[k.notItem] > 0) return false;
  if (k.flag && !(state.flags || {})[k.flag]) return false;
  if (k.notFlag && (state.flags || {})[k.notFlag]) return false;
  if (k.enemyLustGte != null && !(state.combat && state.combat.enemy.lust >= k.enemyLustGte)) return false;
  if (k.anyOf && !k.anyOf.some(x => checkCond(x, c))) return false;
  if (k.allOf && !k.allOf.every(x => checkCond(x, c))) return false;
  return true;
}

// ---------------------------------------------------------------- prose parser (tiny tag language)
function raceLabel(c) {
  const d = derive(c), keys = Object.keys(d.species);
  if (!keys.length) return "human";
  const lab = k => (k === "stag" && d.tags.has("taur") ? "stag-taur" : SPECIES_LABEL[k]);
  if (keys.length === 1) return lab(keys[0]);
  keys.sort((a, b) => d.species[b] - d.species[a] || (a < b ? -1 : 1));
  return lab(keys[0]) + " with " + keys.slice(1).map(lab).join(" and ") + " traits";
}
function heightText(c) { const cm = derive(c).heightCm; return (cm / 100).toFixed(2).replace(/0$/, "") + " m"; }
function condTrue(name, c) { return hasTag(c, name); }
function prose(s, ctx) {
  ctx = ctx || {}; const c = ctx.c || state.player; const pro = PRONOUNS[ctx.pro || c.pro] || PRONOUNS.they;
  let out = String(s);
  out = out.replace(/\[x\]([\s\S]*?)(?:\[\|\]([\s\S]*?))?\[\/x\]/g, (m, a, b) => (settings.hideExplicit ? (b || "") : a));
  const re = /\[if (!?)([^\]\s]+)\]((?:(?!\[if )[\s\S])*?)(?:\[else\]((?:(?!\[if )[\s\S])*?))?\[\/if\]/g;
  let prev;
  do { prev = out; out = out.replace(re, (m, neg, cond, a, b) => ((condTrue(cond, c) !== !!neg) ? a : (b || ""))); } while (out !== prev);
  const nouns = { face: "head", covering: "covering", hands: "arms", legs: "lowerBody", tail: "tail", wings: "wings", sex: "genitals", chest: "chest", ass: "ass" };
  out = out.replace(/\[(\w+)\]/g, (m, t) => {
    const lower = t.toLowerCase(); let v;
    if (pro[lower]) v = pro[lower];
    else if (nouns[t]) v = PARTS[nouns[t]][c.parts[nouns[t]]].noun;
    else if (t === "height") v = heightText(c);
    else if (t === "build") v = PARTS.torso[c.parts.torso].name.replace(" build", "");
    else if (t === "race") v = raceLabel(c);
    else if (t === "name") v = c.name || "you";
    else return m;
    return t[0] !== lower[0] ? v[0].toUpperCase() + v.slice(1) : v;
  });
  return out;
}

// ---------------------------------------------------------------- appearance ("Look at yourself"): stable paragraph order
function describeBody(c) {
  c = c || state.player;
  const P = slot => PARTS[slot][c.parts[slot]], r = s => prose(s, { c }), d = derive(c);
  const race = raceLabel(c), art = /^[aeiou]/i.test(race) ? "an" : "a";
  const taurLine = d.tags.has("taur") ? ` Your animal half stretches about ${(d.heightCm * 1.15 / 100).toFixed(2)} m from chest to rump.` : "";
  const paras = [];
  paras.push(r(`You are ${art} ${race}, standing about [height] tall.${taurLine} ${P("torso").desc}`));
  paras.push(r([P("head").desc, P("covering").desc].join(" ")));
  paras.push(r([P("arms").desc, P("wings").desc].filter(Boolean).join(" ")));
  paras.push(r(P("chest").desc));
  paras.push(r([P("lowerBody").desc, P("tail").desc, P("ass").desc].filter(Boolean).join(" ")));
  const g = settings.hideExplicit
    ? `Below the waist you are [if male]male[else]female[/if]-bodied, ${SPECIES_LABEL[P("genitals").species]} in shape, and you will leave the details to yourself.`
    : P("genitals").desc + TAUR_GENITAL_NOTE;
  paras.push(r(g));
  const mood = [];
  if (c.lust >= 60) mood.push("You are flushed and acutely aware of every brush of air on your skin.");
  if (c.corruption >= 40) mood.push("There is a heat under you that was never there before, patient and pleased with itself.");
  if (c.mental < 30) mood.push("Your thoughts keep slipping away from you, like soap in a bath.");
  if (mood.length) paras.push(mood.join(" "));
  return paras;
}

// ---------------------------------------------------------------- transformation & body exchange
function setPart(c, slot, id) {
  c.parts[slot] = id;
  if (slot === "lowerBody") c.parts.ass = PARTS.lowerBody[id].tags.indexOf("taur") >= 0 ? "taur" : "biped";
  c.hp = Math.min(c.hp, derive(c).maxHp);
}
function transformPart(c, slot, id, announce) {
  setPart(c, slot, id);
  if (announce !== false) log("*" + prose(PARTS[slot][id].tf, { c }) + "*");
  if (c === state.player) checkTfThresholds();
}
function formTarget(c, formId, slot) { return slot === "genitals" ? FORMS[formId].species + "_" + sexOf(c) : FORMS[formId].parts[slot]; }
function differingSlots(c, formId) { return TF_PRIORITY[formId].filter(slot => c.parts[slot] !== formTarget(c, formId, slot)); }
// ---- curses (permanent, carried in c.curses; swapped with the body)
function curseAllowed(id, c) { const k = CARDS[id]; return !!k && !!k.curse && (!k.needTag || hasTag(c || state.player, k.needTag)); }
function addCurse(pool) {
  const p = state.player, ids = (Array.isArray(pool) ? pool : [pool]).filter(id => curseAllowed(id, p) && p.curses.indexOf(id) < 0);
  if (!ids.length) return null;
  if (p.curses.length >= MAX_CURSES) { log("*You are carrying as many curses as a body can hold; this one slides off.*"); return null; }
  const id = ids[randInt(ids.length)]; p.curses.push(id); log(`*Curse gained: ${id}. (${CARDS[id].text})*`); return id;
}
function removeCurse(id) {
  const cs = state.player.curses; if (!cs.length) return null;
  const k = id === "any" || cs.indexOf(id) < 0 ? cs.length - 1 : cs.indexOf(id); const gone = cs.splice(k, 1)[0];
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
function swapBodies(a, b) {
  SWAP_KEYS.forEach(k => { const t = a[k]; a[k] = b[k]; b[k] = t; });
  a.hp = clamp(a.hp, 1, derive(a).maxHp); b.hp = clamp(b.hp, 1, derive(b).maxHp);
}
function makeThiefBody() {
  const mine = Object.keys(derive(state.player).species).sort((x, y) => derive(state.player).species[y] - derive(state.player).species[x])[0];
  const pool = Object.keys(FORMS).filter(f => FORMS[f].species !== mine);
  const form = pool[randInt(pool.length)], sex = rand() < 0.5 ? "m" : "f";
  const c = makeCreature({ form, sex, lust: 15, corruption: 10, mental: 60, scrip: 18, pro: rand() < 0.2 ? "they" : null });
  return c;
}
function doSwap() {
  if (settings.noTheft) {
    state.player.scrip = Math.max(0, state.player.scrip - 20); addMental(-5);
    log("*(Body theft is disabled in your content settings: it picks your pocket instead, and is gone.)*"); return;
  }
  if (!state.thief) state.thief = { rec: makeThiefBody(), loc: LOCATIONS[state.loc] ? pickThiefLoc() : "seam" };
  const before = state.player.corruption;
  swapBodies(state.player, state.thief.rec);
  state.thief.loc = pickThiefLoc(); state.swapCount++;
  if (state.player.corruption !== before) state.corrLog.push({ n: state.player.corruption - before, src: "swap", t: state.turnCount });
  log(`*You are now ${raceLabel(state.player)}, and everything that was theirs is yours: the body, the purse, the heat in your blood, and the Corruption they were carrying. Your old life is walking away somewhere in the Seam, the Sump, or the Thornwood.*`);
  checkEnds();
}
function pickThiefLoc() { const ids = Object.keys(LOCATIONS).filter(l => l !== state.loc); return ids[randInt(ids.length)]; }
function doSwapBack() {
  if (!state.thief) return;
  swapBodies(state.player, state.thief.rec); state.thief = null;
  log("*You take your body back, and the thief goes, empty-handed.*");
}

// ---------------------------------------------------------------- stat changes (the Corruption choke-point lives here)
function log(msg) { state.log.push(msg); if (state.log.length > 80) state.log.shift(); }
function gainCorruption(n, src) {
  const kind = String(src).split(":")[0];
  if (CORR_SOURCES.indexOf(kind) < 0) throw new Error("Corruption may only rise from player choice, loss to a corrupting enemy, or body exchange; got: " + src);
  if (n <= 0) return;
  const c = state.player, before = c.corruption; c.corruption = clamp(before + n, 0, 100); n = c.corruption - before;
  state.corrLog.push({ n, src, t: state.turnCount });
  log(`*Corruption +${n} (${kind === "choice" ? "your choice" : kind === "loss" ? "defeat" : "exchange"}).*`);
  checkEnds();
}
function cleanse(n) { state.player.corruption = clamp(state.player.corruption - n, 0, 100); log(`*Corruption -${n}.*`); }
function addLust(c, n) { c.lust = clamp(c.lust + n, 0, 100); }   // lust never touches anything but lust
function addMental(n) { state.player.mental = clamp(state.player.mental + n, 0, 100); checkEnds(); }
function healPlayer(n) { const c = state.player; c.hp = clamp(c.hp + n, 0, derive(c).maxHp); }

function checkEnds() {
  if (!state || state.mode === "end") return;
  const p = state.player; let id = null;
  if (p.corruption >= 100) id = "fallen"; else if (p.mental <= 0) id = "hollow"; else if ((state.losses.constable || 0) >= 3) id = "conscripted";
  if (!id) return;
  if (settings.noBadEnds) {
    if (id === "fallen") p.corruption = 75; else if (id === "hollow") p.mental = 25; else { state.losses.constable = 0; p.scrip = 0; }
    log("*(Bad ends are disabled in your content settings: something drags you back from the edge.)*"); return;
  }
  state.mode = "end"; state.endId = id; state.combat = null; state.scene = null;
}
