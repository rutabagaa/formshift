// ---------------------------------------------------------------- src/wear.js: lasting effects (curses, marks, passives) and worn gear: tags, mods, stats, blocks, fit, cursed items, ticks
// A curse (content/curses/) and a worn item's `equip` block share one vocabulary. Fields (all optional, FORMATS.md "Lasting effects and gear"):
//   mods, stats, cards          (curses always had these; gear now has mods and stats, and a `card` through `pool`)
//   bodyTags: [..]              derived tags while it applies: [if musky], { tag: "musky" }, NPC prejudice { musky: "disgust" }
//   needTag: "<tag>"            it only applies while the body has this tag (lactation_placeholder needs breasts)
//   blocks: ["relieve", "cock", "pussy"]   acts it shuts off: relieveWhy, and the cond `blocked`
//   look: "<prose>"             a line in the body description while it applies
//   days: N / until: <cond>     a curse that ends by itself after N days, or as soon as the cond holds (checked as time passes)
//   daily: [fx]                 body fx once a day (grow with min / max, capacity, corr, libido, lust, mental)
//   tick: { every, corr, lust, pressure: { form, n }, text }   every N hours: Corruption (player-choice kind), Lust, TF pressure
// Gear only: fit { tag, notTag, sizeMin, sizeMax, burst, why } (does it fit this body; burst: a TF that breaks the fit destroys it), cursed { release: cond, consume, text, why }
// (cannot be taken off until the cond holds; consume: { item } | { coin } is spent on release).
const activeCurse = (c, id) => { const C = CURSES[id]; return !!C && (!C.needTag || derive(c).tags.has(C.needTag)); };
const wornGear = c => ((c && c.gear) || []).filter(g => g.on && ITEMS[g.id] && ITEMS[g.id].equip);
// every lasting source on a body right now: { id, name, def } (an active curse, or a worn item's equip block)
function wearSources(c) {
  const out = []; (c.curses || []).forEach(id => { if (activeCurse(c, id)) out.push({ id, name: id, def: CURSES[id], curse: true }); });
  wornGear(c).forEach(g => out.push({ id: g.id, name: ITEMS[g.id].name, def: ITEMS[g.id].equip, gear: g })); return out;
}
const gearMods = c => wornGear(c).map(g => ITEMS[g.id].equip.mods).filter(Boolean);
const gearStat = (c, s) => wornGear(c).reduce((v, g) => v + (((ITEMS[g.id].equip.stats) || {})[s] || 0), 0);
function blockedBy(c, act) { const s = wearSources(c).find(x => (x.def.blocks || []).includes(act)); return s ? s.name : null; }
// ---- fit: gear may not fit a taur, a giant, a tiny body; a TF can break the fit
function gearFitWhy(c, E) {
  if (!E) return null;
  const F = E.fit || {}, t = derive(c).tags, z = SIZE_IDX[sizeOf(c).id], flags = planFlagsOf(c);
  const bad = (F.tag && [].concat(F.tag).some(x => !t.has(x))) || (F.notTag && [].concat(F.notTag).some(x => t.has(x)))
    || (F.flag && [].concat(F.flag).some(x => !flags.has(x))) || (F.notFlag && [].concat(F.notFlag).some(x => flags.has(x)))
    || (F.sizeMin && z < SIZE_IDX[F.sizeMin]) || (F.sizeMax && z > SIZE_IDX[F.sizeMax]);
  if (bad) return F.why || US.gearNoFit;
  // Default: noPants bodies cannot wear lower / under clothes unless the item is a skirt or wrap, or opts in with fit.allowFlag: "noPants".
  if (hasPlanFlag(c, "noPants") && (E.slot === "lower" || E.slot === "under") && !E.skirt && !E.wrap && !([].concat((F.allowFlag) || []).includes("noPants")))
    return US.gearNoPants;
  if (hasPlanFlag(c, "noBoots") && E.boots) return US.gearNoBoots;
  return null;
}
function curseLockOf(c, g) { const K = ITEMS[g.id].equip.cursed; return K && !checkCond(K.release || {}, c) ? K : null; }
function gearSweep(c) {   // after the body changed: what no longer fits comes off (or bursts)
  if (!c || state.mode === "combat") return;
  wornGear(c).forEach(g => { const E = ITEMS[g.id].equip, why = E.cursed ? null : gearFitWhy(c, E); if (!why) return;
    if (E.fit && E.fit.burst) { c.gear = c.gear.filter(x => x !== g); if (g.u) c.deck = c.deck.map(i => i.item === g.u ? mkInst(i.was || "Strike", "Baseline") : i); log(`*${prose(E.fit.burstText || US.gearBursts(ITEMS[g.id].name))}*`); }
    else { unequipGear(c, g.u); log(`*${prose(US.gearSlips(ITEMS[g.id].name))}*`); } if (c === state.player) c.deckSeen = deckIds(c); });
}
// ---- fx a lasting effect applies to the body
function bodyFx(p, list, why) {   // grow { what, n, max, min, which }: max / min read growValue (src/anatomy.js), in that number's own units
  list.forEach(f => {
    switch (f.k) {
      case "grow": { const v = growValue(p, f.what, f.which); if (f.n > 0 && f.max != null && v >= f.max) break; if (f.n < 0 && f.min != null && v <= f.min) break; growBody(p, f.what, f.n, false, f.which); break; }
      case "organ": organFx(p, f); break;
      case "color": setColor(p, f.what, f.value || pickOne(f.pick)); break;
      case "capacity": growHole(p, f.hole, f.n); break;
      case "corr": gainCorruption(f.n, "choice:" + why); break;
      case "libido": addLibido(f.n); break;
      case "lust": addLust(p, f.n); break;
      case "mental": addMental(f.n); break; } });
}
// ---- time: expiry, daily body fx, hourly ticks (called from advance)
function wearTick(p, h, day0) {
  if (!h) return; p.curseT = p.curseT || {}; p.tickAt = p.tickAt || {};
  (p.curses || []).slice().forEach(id => { const C = CURSES[id]; if (!C) return;
    if (C.days && p.curseT[id] == null) p.curseT[id] = state.clock - h;
    if ((C.days && state.clock - p.curseT[id] >= C.days * 24) || (C.until && checkCond(C.until, p))) {
      p.curses = p.curses.filter(x => x !== id); delete p.curseT[id]; log(`*${prose(C.endText || US.curseEnds(id))}*`); } });
  const days = dayNow() - day0;
  wearSources(p).forEach(s => { const D = s.def;
    if (days > 0 && D.daily) for (let i = 0; i < days; i++) { feel(p, s.id); bodyFx(p, D.daily, "wear:" + s.id); }
    const T = D.tick; if (!T) return; const key = s.id, last = p.tickAt[key] == null ? state.clock - h : p.tickAt[key], n = Math.floor((state.clock - last) / T.every);
    if (n <= 0) return; p.tickAt[key] = last + n * T.every; feel(p, s.id);
    if (T.text) log(`*${prose(T.text)}*`);
    if (T.corr) gainCorruption(T.corr * n, "choice:wear:" + s.id); if (T.lust) addLust(p, T.lust * n);
    if (T.pressure) applyPressure(T.pressure.form, T.pressure.n * n); });
  Object.keys(p.tickAt).forEach(k => { if (!wearSources(p).some(s => s.id === k)) delete p.tickAt[k]; });   // a source that is gone stops its clock
}
