// ---------------------------------------------------------------- src/player.js: stat changes, time, overworld stats, orientation, records, ends

// ---------------------------------------------------------------- stat changes (the Corruption choke-point lives here)
function log(msg) { state.log.push(msg); if (state.talk && state.mode === "talk") (state.talk.lines = state.talk.lines || []).push(msg); if (state.log.length > 80) { state.log.shift(); if (state.leadFrom > 0) state.leadFrom--; } if (state.combat) (state.combat.log = state.combat.log || []).push(msg); }
function logSys(msg) { log("~" + msg); }   // muted time-pass / flavour: a leading ~ makes logLine use p.sys, at any length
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
function addLust(c, n) { const b = c.lust, top = maxLust(c); c.lust = clamp(Math.round((c.lust + n) * 100) / 100, 0, top); if (b < top && c.lust >= top && c === state.player && !state.combat) deckBreak(c, "lust"); }   // max Lust out of a fight: the threshold roll (in a fight, the loss rolls it)
function addLibido(n) { const p = state.player, b = p.libido; p.libido = clamp(b + n, 0, capOf(p, "libido"));
  if (p.libido !== b) log(`*Libido ${n > 0 ? "+" : ""}${p.libido - b}. Your Lust now builds ${p.libido > b ? "faster" : "slower"} as the hours pass.*`); }
// ---- income streams (INCOME): state.income[id] = { perDay, src } pays perDay coin a day, with a log line, until stopped. Data-driven: fx income
// { id, perDay, src } starts or replaces one, incomeSet { id, perDay } changes the amount, incomeStop { id } ends it; cond incomeActive: id.
function setIncome(id, perDay, src) { state.income = state.income || {}; const was = state.income[id]; state.income[id] = { perDay: perDay, src: src || (was && was.src) || id }; }
function stopIncome(id) { if (state.income) delete state.income[id]; }
function payIncome(days) {
  Object.keys(state.income || {}).forEach(id => { const I = state.income[id], n = Math.round((I.perDay || 0) * days); if (!n) return;
    state.player.coin = Math.max(0, state.player.coin + n); log(`*${US.incomePaid(prose(I.src), n)}*`); });
}
// ---- afflictions you have felt: a curse (or kink) is listed only once it has done something at least once. c.felt travels with the body (curses do).
function feel(c, id) { if (!c || !id) return; c.felt = c.felt || {}; c.felt[id] = true; }
const felt = (c, id) => !!(c.felt && c.felt[id]);
function feelStat(c, s) { (c.curses || []).forEach(id => { const k = CURSES[id]; if (k && k.stats && k.stats[s]) feel(c, id); }); }
// ---- climaxes: the one hook every climax goes through (relief, a lust loss in a fight, a sex scene that spends your Lust, or fx { k: "climax" }).
// One per moment: a lust loss and the loss scene right after it count once.
function onClimax(c, why) {
  if (c !== state.player) return; const key = state.clock + ":" + state.turnCount; if (state.lastClimax === key) return; state.lastClimax = key;
  hexSpread(c); swellReset(c);   // a climax shrinks swollen balls back (balls.swell)
}
// ---- levels and XP (both belong to the mind: a swap leaves them with you). Placeholder curve: XP_BASE at level 1, XP_STEP more per level.
const xpNeed = lv => XP_BASE + XP_STEP * ((lv || 1) - 1);
function gainXp(c, n, why, label) {   // label: a short reason, shown as a muted "(+5 XP: first conversation)" line; else "+N XP."
  c = c || state.player; if (!(n > 0)) return; c.level = c.level || 1; c.xp = (c.xp || 0) + n;
  if (c === state.player) log(`*${label ? US.xpFirst(n, label) : US.xpGain(n)}*`);
  while (c.xp >= xpNeed(c.level) && c.level < LEVEL_MAX) {
    c.xp -= xpNeed(c.level); c.level++; c.levelPicks = (c.levelPicks || []).slice();
    if (c === state.player) c.levelPending = (c.levelPending || 0) + 1;   // the player chooses (openLevelUp); anyone else takes the next stat in LEVEL_STATS
    else c.levelPicks.push({ [LEVEL_STATS[(c.level - 2) % LEVEL_STATS.length]]: LEVEL_PICK_BIG });
    c.hp = Math.min(derive(c).maxHp, c.hp + LEVEL_HP);
    if (c === state.player) log(`*${US.levelUpPick(c.level, LEVEL_HP)}*`);
  }
}
// ---- level picks: on the mind (c.levelPicks, oldest first, each { stat: n }). A body swap leaves them with you, on top of the new body's stats.
const pickStat = (c, s) => (c.levelPicks || []).reduce((v, P) => v + (P[s] || 0), 0);
function levelPick(c, stats) {   // fx { k: "levelPick", s }: s is one stat (the big boost) or two (the spread); spends one waiting pick
  c = c || state.player; const list = [].concat(stats || []).filter(s => STATS.includes(s));
  if (!(c.levelPending > 0) || !list.length || list.length > 2 || (list.length === 2 && list[0] === list[1])) return false;
  const P = {}; list.forEach(s => { P[s] = list.length === 1 ? LEVEL_PICK_BIG : LEVEL_PICK_SPREAD; });
  c.levelPicks = (c.levelPicks || []).concat([P]); c.levelPending--;
  if (c === state.player) log(`*${US.levelPicked(list.map(s => STAT_NAMES[s] + " +" + P[s]).join(", "))}*`);
  return true;
}
function levelDrain(c, n) {   // fx { k: "levelDrain", n }: lose n levels; each takes a waiting pick first, else the newest pick
  c = c || state.player; let done = 0;
  for (let k = 0; k < (n || 1) && (c.level || 1) > 1; k++) { if (c.levelPending > 0) c.levelPending--; else (c.levelPicks = (c.levelPicks || []).slice()).pop(); c.level--; done++; }
  if (!done) return 0;
  c.xp = Math.min(c.xp || 0, xpNeed(c.level) - 1); c.hp = Math.min(c.hp, derive(c).maxHp);
  if (c === state.player) log(`*${US.levelDrained(done, c.level)}*`);
  return done;
}
// The level-up choice is a generated scene: a big boost to one stat, or "spread it" then two stats. Opened from the sheet while a pick waits.
function levelScenes() {
  if (SCENES.level_up) return;
  const big = STATS.map(s => ({ text: US.levelBig(STAT_NAMES[s], LEVEL_PICK_BIG), fx: [{ k: "levelPick", s }] }));
  SCENES.level_up = { text: US.levelUpText, choices: big.concat([{ text: US.levelSpread(LEVEL_PICK_SPREAD), next: "level_up_spread" }, { text: US.levelLater }]) };
  SCENES.level_up_spread = { text: US.levelSpreadText, choices: STATS.map(s => ({ text: STAT_NAMES[s], next: "level_up_spread_" + s })).concat([{ text: US.levelBack, next: "level_up" }]) };
  STATS.forEach(a => { SCENES["level_up_spread_" + a] = { text: US.levelSpreadText2(STAT_NAMES[a]),
    choices: STATS.filter(b => b !== a).map(b => ({ text: US.levelPair(STAT_NAMES[a], STAT_NAMES[b], LEVEL_PICK_SPREAD), fx: [{ k: "levelPick", s: [a, b] }] })).concat([{ text: US.levelBack, next: "level_up_spread" }]) }; });
}
function openLevelUp() { if (!state || !(state.player.levelPending > 0) || state.mode !== "explore") return false; levelScenes(); runScene("level_up"); if (typeof render === "function") render(); return true; }
// one-time XP (a choice's or outcome's xp field): paid once per key for the whole run
function gainXpOnce(key, n, label) { state.xpGot = state.xpGot || {}; if (!n || state.xpGot[key]) return false; state.xpGot[key] = true; gainXp(state.player, n, key, label); return true; }
const firstXp = (key, kind, why) => gainXpOnce(kind + ":" + key, XP_FIRST[kind], why || US.xpWhy[kind]);   // automatic firsts: talk:<npc>, visit:<loc:area>, found:<loc:area>, rumour:<id>, island:<id>, destination:<flag>
const proLabel = id => { const P = PRONOUNS[id] || PRONOUNS.they; return P.he + "/" + P.him; };   // "he/him": how pronouns show anywhere in the UI
// a pronoun change from a TF or curse. why: the line to log (null logs nothing); the new pronouns are always named in it
function setPro(c, pro, why) {
  if (!PRONOUNS[pro] || c.pro === pro) return false;
  c.pro = pro; if (c === state.player && why != null) log(`*${why} Your pronouns are now ${proLabel(pro)}.*`);
  return true;
}
// the rear hole: a sex scene stretches it (n steps), and it closes back up over time (ANAL_RECOVER_H per step, see advance)
function stretchRear(c, n) {
  const A = c.organs.anus, was = A.loose || 1; A.loose = clamp(was + (n || 1), ANAL_LIMITS[0], ANAL_LIMITS[1]); A.t = state.clock;
  if (c === state.player && A.loose !== was) log(`*${US.rearStretch(ANAL_WORDS[A.loose])}*`);
}
// Mental merged into Will: a "mental" fx outside a fight moves c.strain (Will lost until restored). +n gives back n x MENTAL_TO_WILL, -n strains it.
function addMental(n) { addStrain(-n * MENTAL_TO_WILL); }
function addStrain(n, floor) {   // floor: this never takes Will below WILL_BREAK (a lost fight is not a bad end on its own)
  const p = state.player, before = statOf(p, "will"), was = p.strain || 0; let s = Math.max(0, was + n);
  if (floor && n > 0) s = Math.min(s, Math.max(was, was + before - WILL_BREAK));
  p.strain = Math.round(s * 100) / 100;
  if (before > WILL_BREAK && statOf(p, "will") <= WILL_BREAK) deckBreak(p, "mental");
  checkEnds();
}
function healPlayer(n) { const c = state.player; c.hp = clamp(c.hp + n, 0, derive(c).maxHp); }

// ---------------------------------------------------------------- time (it only moves forward; nothing is ever penalised for it)
const dayNow = () => Math.floor(state.clock / 24) + 1;
const hourNow = () => state.clock % 24;
function todOf(h) { for (const [n, a, b] of TOD) if (h >= a && h < b) return n; return "night"; }
const todNow = () => todOf(hourNow());
const pad2 = n => (n < 10 ? "0" : "") + n;
function timeText() { const w = typeof weatherNow === "function" && state && (state.loc || state.voyage) ? weatherNow() : "clear"; return `Day ${dayNow()}, ${todNow()} (${pad2(hourNow())}:00)` + (w !== "clear" ? ", " + WEATHER[w] : ""); }
function dateText(day) {   // placeholder calendar: real month names, no year
  let m = START_DATE.month, d = START_DATE.day + (day - 1);
  while (d > MONTHS[m][1]) { d -= MONTHS[m][1]; m = (m + 1) % 12; }
  return d + " " + MONTHS[m][0];
}
// ---- pregnancy / eggs (docs/BODY_SYSTEM.md "Pregnancy"). c.preg = { kind: "live" | "eggs", by (species / npc id), hours (elapsed), stage (index in PREGNANCY[kind].stages) } sits ON THE BODY
// (a SWAP_KEYS entry), so it goes with the body through swapBodies: it belongs to the body whoever wears it, your own or a thief's. PREGNANCY (constants.js) is the one data table.
const pregOf = c => (c && c.preg && PREGNANCY[c.preg.kind]) ? c.preg : null;
function pregStage(c) {   // the current stage def (PREGNANCY[kind].stages[i]) of a pregnant body, else null
  const P = pregOf(c); if (!P) return null; const D = PREGNANCY[P.kind], f = Math.min(1, P.hours / D.hours); let i = 0;
  D.stages.forEach((s, j) => { if (f >= s.at) i = j; }); return Object.assign({ i }, D.stages[i]);
}
function setPregnant(c, kind, by, hours) {   // fx { k: "pregnant", kind, by }; kind "none" clears. A body carries one at a time (a second call is ignored). Returns true when set.
  if (!c) return false; if (kind === "none") { delete c.preg; return true; }
  if (!PREGNANCY[kind] || pregOf(c)) return false;
  c.preg = { kind, by: by || null, hours: hours || 0, stage: 0 }; c.preg.stage = pregStage(c).i; return true;
}
function pregTick(c, h, key) {   // key: the thief slot for a stolen body (null: the player's own)
  const P = pregOf(c); if (!P) return; const D = PREGNANCY[P.kind]; P.hours += h;
  if (P.hours >= D.hours) {   // the end of the timeline: the placeholder event fires for your own body; a stolen body just resolves (th.flags.pregDone = kind, th.flags.pregBy = by)
    const by = P.by, kind = P.kind; delete c.preg;
    if (!key) { state.flags.preg_by = by || ""; state.flags.preg_kind = kind; state.pregDue = (state.pregDue || []).concat(D.scene); }
    else if (state.thieves[key]) { state.thieves[key].flags.pregDone = kind; state.thieves[key].flags.pregBy = by || ""; }
    return;
  }
  const st = pregStage(c); if (st.i !== P.stage) { P.stage = st.i; if (!key && st.log) log("*" + prose(st.log) + "*"); }
}
function pregAdvance(h) { pregTick(state.player, h, null); Object.keys(state.thieves || {}).forEach(k => pregTick(state.thieves[k].rec, h, k)); }
function firePregDue() {   // from curHand (explore mode): run the next queued term scene (preg_birth / preg_lay)
  while (state.pregDue && state.pregDue.length) { const id = state.pregDue.shift(); if (SCENES[id]) { runScene(id); return true; } }
  return false;
}
function advance(h) {
  h = Math.max(0, h || 0); const day0 = dayNow(); state.clock += h;
  if (state.mode === "combat" || !h) return;
  if (dayNow() !== day0) deckDaily(state.player);   // the daily roll: held forms work on the deck a little
  const p = state.player, lust0 = p.lust; let gain = 0;
  swellTick(p, h);   // balls with a swell trait grow by the hour
  planExpire(p);   // an optional timed plan fx runs out
  pregAdvance(h);
  bountyProgress();   // a bounty lead that waits on a cond
   // pregnancy / eggs on your body and on every stolen body
  { const b = p.body, A = p.organs.anus; while (A.loose > ANAL_LIMITS[0] && state.clock - (A.t || 0) >= ANAL_RECOVER_H) { A.loose--; A.t = (A.t || 0) + ANAL_RECOVER_H; }
    while ((b.gapeV || 0) > 0 && state.clock - (b.gapeVT || 0) >= GAPE_RECOVER_H) { b.gapeV--; b.gapeVT = (b.gapeVT || 0) + GAPE_RECOVER_H; } }   // the rear closes back up, a step per ANAL_RECOVER_H; so does a gaping pussy (gapeV), a step per GAPE_RECOVER_H
  if (dayNow() !== day0) payIncome(dayNow() - day0);   // income streams pay once a day
  stocksTick();   // the Crown stocks: stints come and go with the hours
  if (state.flags.ship_stolen && state.shipRecoverAt && state.clock >= state.shipRecoverAt) recoverShip("office");   // a reported ship, brought in
  if (dayNow() !== day0) (p.curses || []).forEach(id => { const k = CURSES[id]; if (k && k.dayLibido) { feel(p, id); addLibido(k.dayLibido * (dayNow() - day0)); } });   // curses that wear your Libido up with the days (the pig hex)
  // Needy-style curses: Lust creeps up with the hours, but never past the curse's own cap   // Needy-style curses: Lust creeps up with the hours, but never past the curse's own cap
  (p.curses || []).forEach(id => { const k = CURSES[id]; if (k && k.hourLust && p.lust < k.hourLustCap) { const n = Math.min(k.hourLustCap - p.lust, k.hourLust * h); p.lust += n; gain += n; feel(p, id); } });
  if (gain) log(`*Your curse keeps your Lust climbing: +${Math.round(gain)}.*`);
  // CoC hourlyCheck(): lust += lib * 0.04 per hour, unscaled (see the LIBIDO note in constants.js). Held to one decimal so it stays tidy.
  bodyNatures(p, h, day0); wearTick(p, h, day0); gearSweep(p);
  const H = inHeat(p) && traitRule(p, "heat");
  const add = (H ? H.libido : p.libido == null ? LIBIDO_BASE : p.libido) * LIB_HOURLY * h + (H ? H.lustHourly * h : 0);
  const top = maxLust(p); p.lust = clamp(Math.round((p.lust + add) * 10) / 10, 0, top);
  if (lust0 < top && p.lust >= top) deckBreak(p, "lust");
}
// ---------------------------------------------------------------- overworld stats
// The worn body's own natures, hour by hour: a libido floor (Trixie, unless bred), heat starting / ending (Alyssa), clothes shed (Mudge)
function bodyNatures(p, h, day0) {
  if (!p.traits) return;
  const F = traitRule(p, "libidoFloor"); if (F && !(p.bredUntil > state.clock)) p.libido = Math.max(p.libido || 0, F);
  const H = traitRule(p, "heat"); if (H && dayNow() !== day0) { const was = ((day0 - 1) % H.every) < H.days, now = inHeat(p); if (now && !was) log("*" + prose(H.startText) + "*"); if (was && !now) log("*" + prose(H.endText) + "*"); }
  const S = traitRule(p, "strips"); if (S) for (let i = 0; i < h; i++) if (rand() < S.chance && stripOne(p, null, S.text)) break;
}
function fightStatOf(c, s) {   // fight-scoped drain / buff on the fighter sheet; 0 out of combat
  const cb = state && state.combat; if (!cb) return 0;
  const F = c === state.player ? cb.me : (c === cb.body ? cb.enemy : null);
  return (F && F.fightStats && F.fightStats[s]) || 0;
}
function statOf(c, s) {   // base stat plus modifiers, held between 0 and the stat's cap (statCap): no fixed ceiling in code
  c = c || state.player; let v = (c.stats || {})[s] || 0;
  (c.curses || []).forEach(id => { const k = CURSES[id]; if (k && k.stats && k.stats[s] && activeCurse(c, id)) v += k.stats[s]; });
  v += gearStat(c, s);   // worn gear (equip.stats): a sidegrade, one stat up and another down
  v += pickStat(c, s);   // level picks (they belong to the mind)
  if (s === "will") v -= Math.round(c.strain || 0);   // Will lost outside fights (Mental merged into Will): rest or a healer brings it back
  v += bodyStatMod(c, s);   // the body itself: its main species (SPECIES_STATS), its build (torso stats), its traits, and a preset body's own bodyStats
  if (c === state.player) Object.keys(STATUSES).forEach(id => { const st = statusInfo(id).stats; if (hasStatus(id) && st && st[s]) v += st[s]; });
  v += fightStatOf(c, s);   // fight-scoped drain / buff (cleared when the fight ends)
  // The body's penalties (species, build, traits, bodyStats) can weaken a stat but never take it to 0 on their own: the mind keeps at least 1
  // unless strain or a fight drain uses it up. So a swap or body copy (Trixie's body: Will -25) can't leave you at 0 Will and end the run as hollow.
  const drained = (s === "will" ? Math.round(c.strain || 0) : 0) + Math.max(0, -fightStatOf(c, s));
  if (v < 1 && bodyStatMod(c, s) < 0 && ((c.stats || {})[s] || 0) + pickStat(c, s) - drained >= 1) v = 1;
  // Caps: in a fight there is no upper cap (fight buffs stack freely). Out of combat the cap is capOf, shifted by the main species' SPECIES_STATS
  // (bull +20 Might: a mind at 100 can reach 120; goblin -10 Might: caps at 90). Floor 0.
  const fighting = !!(state && state.combat && (c === state.player || c === state.combat.body));
  const hi = fighting ? Infinity : capOf(c, s) + (((SPECIES_STATS[mainSpecies(c)] || {})[s]) || 0);
  return clamp(v, 0, hi);
}
// Caps: every stat (and "lust" = max Lust, "libido") has a per-character base cap c.caps[key] (default STAT_CAP_DEFAULT) plus capMods from the body's parts,
// its main species (SPECIES_CAPS), traits, active curses, worn gear (equip.capMods), statuses and flags (FLAG_CAPS). The fx { k: "cap", s, n } moves the base cap.
function capModOf(c, key) {
  if (!c || !c.parts) return 0; let v = 0;
  Object.keys(c.parts).forEach(sl => { const d = PARTS[sl] && PARTS[sl][c.parts[sl]]; if (d && d.capMods && d.capMods[key]) v += d.capMods[key]; });
  if (c.capMods && c.capMods[key]) v += c.capMods[key];   // the body's own (a variant's capMods)
  const sp = SPECIES_CAPS[mainSpecies(c)]; if (sp && sp[key]) v += sp[key];
  (c.traits || []).forEach(t => { const m = (TRAITS[t] || {}).capMods; if (m && m[key]) v += m[key]; });
  (c.curses || []).forEach(id => { const k = CURSES[id]; if (k && k.capMods && k.capMods[key] && activeCurse(c, id)) v += k.capMods[key]; });
  wornGear(c).forEach(g => { const m = ITEMS[g.id].equip.capMods; if (m && m[key]) v += m[key]; });
  if (c === state.player) {
    Object.keys(Object.assign({}, STATUSES, state.status || {})).forEach(id => { const m = statusInfo(id).capMods; if (hasStatus(id) && m && m[key]) v += m[key]; });
    Object.keys(FLAG_CAPS).forEach(f => { if (state.flags && state.flags[f] && FLAG_CAPS[f][key]) v += FLAG_CAPS[f][key]; });
  }
  return v;
}
const baseCap = (c, key) => ((c && c.caps && c.caps[key] != null) ? c.caps[key] : STAT_CAP_DEFAULT);
const capOf = (c, key) => Math.max(0, baseCap(c, key) + capModOf(c, key));
function addCap(key, n) {
  const p = state.player; if (!CAP_KEYS.includes(key) || !n) return;
  p.caps = Object.assign({}, p.caps); p.caps[key] = Math.max(0, baseCap(p, key) + n);
  log(`*${STAT_NAMES[key] || (key === "lust" ? "Lust" : "Libido")} cap ${n > 0 ? "+" : ""}${n}.*`);
}
function statusUntil(id) {   // timed statuses: state.status[id] is the end hour, or { until, ... } for instance overrides (lingering drain caps)
  const rec = state && state.status && state.status[id];
  return rec == null ? 0 : (typeof rec === "number" ? rec : (rec.until || 0));
}
const hasStatus = id => statusUntil(id) > state.clock;
function statusInfo(id) {
  const S = STATUSES[id] || {}, rec = state && state.status && state.status[id], extra = rec && typeof rec === "object" ? rec : {};
  return { name: extra.name || S.name || id, text: extra.text || S.text || "", hours: extra.hours || S.hours, drain: extra.drain || S.drain,
    capMods: Object.assign({}, S.capMods || {}, extra.capMods || {}), stats: Object.assign({}, S.stats || {}, extra.stats || {}), until: statusUntil(id) };
}
function addStatus(id, extra) {
  const S = STATUSES[id] || {}, hours = (extra && extra.hours) || S.hours || DRAIN_STATUS_HOURS;
  state.status[id] = extra ? Object.assign({ until: state.clock + hours }, extra) : state.clock + hours;
  const I = statusInfo(id);
  log(`*${I.name}: ${I.text} (about ${hours} hours)*`);
}
function isDrainStatus(id) { return !!(statusInfo(id).drain || (STATUSES[id] && STATUSES[id].drain)); }
function clearDrainStatuses() {   // rest, a clear-headed tonic, or the healer's draught
  let n = 0; Object.keys(state.status || {}).forEach(id => { if (hasStatus(id) && isDrainStatus(id)) { delete state.status[id]; n++; } });
  if (n) log("*" + US.clearDrain + "*");
  return n;
}
function addStat(s, n, quiet) {
  const p = state.player, before = p.stats[s]; p.stats[s] = Math.max(0, Math.min(before + n, Math.max(capOf(p, s), before)));   // a gain stops at the cap; a loss always lands
  const d = p.stats[s] - before;
  if (d && !quiet) log(`*${STAT_NAMES[s]} ${d > 0 ? "+" : ""}${d}.*`);
  return d;
}
function checkChance(stat, dc) { return clamp((CHECK_DIE + 1 - (dc - statOf(state.player, stat))) / CHECK_DIE, 0, 1); }   // d100 + stat >= dc
function rollCheck(stat, dc) { feelStat(state.player, stat); const roll = randInt(CHECK_DIE) + 1, total = roll + statOf(state.player, stat); return { roll, total, pass: total >= dc }; }
// ---------------------------------------------------------------- orientation: attraction nudges lust dealt AND taken against sexed enemies
// target: a body (scored by femOf), a femininity number, "m" / "f" (the old checks: FEM_OF_SEX), or null (unsexed: neutral -> null).
// Orientation men / women / both map onto ranges of the target's score (ORIENT_FEM); the straight / gay kinks compare the target with YOUR own presentation side.
function attractedTo(c, target) {
  if (target == null) return null;
  const f = typeof target === "object" ? femOf(target) : typeof target === "number" ? target : FEM_OF_SEX[target]; if (f == null) return null;
  const kk = c.kinks || [], mine = femOf(c) < 0 ? ORIENT_FEM.men : ORIENT_FEM.women, other = femOf(c) < 0 ? ORIENT_FEM.women : ORIENT_FEM.men;
  const fx = kk.map(x => KINKS[x] && KINKS[x].orient).find(Boolean);   // an imposed fixation kink (fixate_same / fixate_opposite) sets the orientation
  if (fx === "straight") return femRange(f, other);
  if (fx === "gay") return femRange(f, mine);
  return femRange(f, ORIENT_FEM[c.orient] === undefined ? null : ORIENT_FEM[c.orient]);
}
// A foe's / NPC's side for kink-line lookups (K.lines.m / .f): "m" or "f" by its score, null without a body.
const foeSexOf = b => (b && b.organs ? (femOf(b) < 0 ? "m" : "f") : null);
function orientMult(c, foeBody) {   // an imposed orientation kink doubles the swing
  const a = attractedTo(c, foeBody || null), k = (c.kinks || []).some(x => KINKS[x] && KINKS[x].orient) ? 2 : 1;
  return a === null ? 1 : a ? 1 + ORIENT_MULT * k : 1 - ORIENT_MULT * k;
}
// ---------------------------------------------------------------- records (v0.7: ONE record)
// state.identity.orig is the hidden backend truth, and is never shown. The Records tab shows the in-character understanding derived from it:
// Corruption 80+ overwrites it for good (corrAs), body theft overwrites it until you swap back (theftAs), and an event can overwrite it (eventAs).
const artOf = race => (/^[aeiou]/i.test(race) ? "an " : "a ") + race;
function recordOverwritten() { return !!(state.identity && (state.identity.byCorr || state.identity.byTheft || state.identity.eventAs)); }
const origExtra = p => ({ gender: genderOf(p), species: raceLabel(p) });   // stored with identity.orig at creation: the starting gender and species (new saves; older ones fall back to sex / origin)
function checkOverwrite() {
  const id = state.identity; if (!id || id.byCorr || state.player.corruption < OVERWRITE_CORR) return;
  id.byCorr = true; id.corrAs = artOf(raceLabel(state.player)); log("*{c}Your record now says you were always like this. You almost believe it.{/c}*");
}
function recordLines() {
  const id = state.identity, p = state.player;
  if (!id || !id.orig) return { record: [US.create.noRecord], now: [] };
  const o = id.orig;
  const g = id.orig.gender || ({ m: "male", f: "female" })[o.sex] || "", sp = o.species || (ORIGINS[o.origin] || ORIGINS.human).label, was = artOf((g ? g + " " : "") + sp), is = artOf(genderOf(p) + " " + raceLabel(p));   // the ORIGINAL, never the current body (identity is not a swap key)
  const over = (id.byCorr && id.corrAs) || id.eventAs;   // only a deliberate overwrite (Corruption 80+, an event) rewrites the record; a body swap no longer does
  const rec = [over ? US.recStarted(over, o.date) : was !== is ? US.recChanged(was, is, o.date) : US.recStarted(was, o.date),
    `Name: ${p.name || "(none)"}. Pronouns: ${proLabel(p.pro)}. Attracted to: ${ORIENTATIONS[p.orient]}.`].concat(perceivedName(p) !== (p.name || "") ? [US.knownAs(perceivedName(p))] : []);   // the record keeps your true name
  const now = [`You are ${artOf(raceLabel(p))}, ${sizeOf(p).id} in size. It is ${timeText()}.`];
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
  if (p.corruption >= 100) id = "fallen"; else if ((p.strain || 0) > 0 && !state.combat && statOf(p, "will") <= 0) id = "hollow";
  if (!id) return;
  if (settings.noBadEnds) { softenEnd(id); log("*(Bad ends are disabled in your content settings: something drags you back from the edge.)*"); return; }
  badEnd(id);
}
// ---- Bad ends: ONE path (fx { k: "badEnd", id }, and the engine's own ends above). Dormaus-style: the bad end plays out FIRST (its text goes into the log),
// and only after it does the end screen offer: "Load a save" (primary), "Continue" (only if the bad end defines more: "<scene id>", a continuation scene),
// and "Save me, someone!" (the Feathered Stranger; shows the cost). Rescue uses state.rescue = { uses, lastUsed } (RESCUE_BASE in constants.js): the first is free,
// then 50, 100, 200... doubling, no cap; uses fall by 1 per in-game day. Can't pay: the button stays, and pressing it logs "*Nobody comes. Game over: load a save.*".
// A bad end's own rescue scene (its lead-in line) plays first, else the plain RESCUE_SCENE; then you are back in play, softened. noBadEnds never gets here (no charge).
const rescueUses = () => { const R = state.rescue || { uses: 0, lastUsed: 0 }; return Math.max(0, R.uses - Math.max(0, dayNow() - R.lastUsed)); };
const rescueCost = () => { const u = rescueUses(); return u === 0 ? 0 : RESCUE_BASE * Math.pow(2, u - 1); };
function softenEnd(id) {   // an engine end's cause eased, so being pulled back (a setting or the Stranger) does not end the run again at once
  const p = state.player;
  if (id === "fallen") p.corruption = 75; else if (id === "hollow") p.strain = Math.max(0, (p.strain || 0) - (WILL_LOW + 2 - statOf(p, "will")));
}
function badEnd(id) {
  if (!state || state.mode === "end") return;
  const e = BAD_ENDS[id] || {};
  state.combat = null; state.scene = null; state.endMore = false; state.endNoRescue = false;
  if (e.text) log(prose(e.text, { id: "badend:" + id }));   // the bad end plays out in the transcript before any choice
  state.mode = "end"; state.endId = id;
}
function endContinue() {   // the optional continuation scene of a bad end; when it ends, the end screen comes back
  const e = BAD_ENDS[state.endId]; if (state.mode !== "end" || !e || !e.more) return;
  state.mode = "explore"; state.endMore = true;
  runScene(e.more, null, true);
  endMoreCheck();
}
function endMoreCheck() {   // called from render(): a continuation that has finished hands back to the end screen
  if (state && state.endMore && state.mode === "explore") { state.endMore = false; state.mode = "end"; }
}
function endRescue() {   // "Save me, someone!"
  if (state.mode !== "end") return;
  const id = state.endId, p = state.player, cost = rescueCost();
  if ((p.coin || 0) < cost) { if (!state.endNoRescue) { log(US.noRescue); state.endNoRescue = true; } return; }
  state.rescue = { uses: rescueUses() + 1, lastUsed: dayNow() };
  if (cost > 0) { p.coin -= cost; state.flags.stranger_paid = true; } else delete state.flags.stranger_paid;   // the scene's "a few coins lighter" line reads this flag
  softenEnd(id); state.endNoRescue = false; state.endMore = false; state.mode = "explore"; state.endId = null;
  runScene((BAD_ENDS[id] && BAD_ENDS[id].rescue) || RESCUE_SCENE, null, true);
}
function endItems() {   // the end screen's buttons, shared by both layouts
  const e = BAD_ENDS[state.endId] || {}, cost = rescueCost(), can = (state.player.coin || 0) >= cost;
  const items = [{ id: "load", text: US.loadSave, ok: true, badges: [], cls: "cont" }];
  if (e.more) items.push({ id: "endmore", text: US.endContinue, ok: true, badges: [], cls: "" });
  items.push({ id: "rescue", text: US.saveMe, ok: true, badges: [can ? (cost ? US.rescueCostN(cost) : US.rescueFree) : US.rescueCantPay(cost)], cls: "" });
  items.push({ id: "new", text: US.newRun, ok: true, badges: [], cls: "" });
  return items;
}

// Body stat mods: everything here belongs to the BODY, so a swap brings a whole new stat line. Species: SPECIES_STATS (constants.js), by main species.
function bodyStatMod(c, s) {
  if (!c || !c.parts) return 0; let v = 0;
  const sp = mainSpecies(c); v += ((SPECIES_STATS[sp] || {})[s]) || 0;
  const T = PARTS.torso[buildOf(c)]; v += ((T && T.stats) || {})[s] || 0;   // the build word's stats (derived from weight / tone)
  (c.traits || []).forEach(t => { v += (((TRAITS[t] || {}).stats) || {})[s] || 0; });
  return v + (((c.bodyStats || {})[s]) || 0);
}
// A body trait rule: the first trait on this body with that field (relief, heat, strips, forceWin, libidoFloor, maxLust)
const traitRule = (c, k) => { const t = (c.traits || []).find(x => TRAITS[x] && TRAITS[x][k]); return t ? TRAITS[t][k] : null; };
