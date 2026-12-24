
// ======================================================================
// ENGINE  (fixed mechanics: no content lives below this line)
// ======================================================================
let state = null;
let settings = { adultOk: false, hideExplicit: false, noTheft: false, noBadEnds: false, dev: false, theme: "pc98", proseFont: "pixel", units: "imperial", collapsed: {} };   // theme: "pc98" | "classic" (src/ui_pc98.js)
const VISIBLE = ["head", "covering", "arms", "lowerBody", "tail", "wings", "horns"];
const SWAP_KEYS = ["colors", "parts", "body", "organs", "capMods", "race", "goalOnce", "foeVariant", "height", "pro", "label", "hp", "lust", "corruption", "coin", "items", "curses", "libido", "variant", "hex", "moves", "learned", "deck", "gear", "deckGiven", "caps", "felt", "bounty", "wantedAs", "traits", "sigPool", "bredUntil", "bodyName", "bodyStats", "tfNudge", "reliefLockUntil", "heat", "preg"];   // traits: body traits (stank); bodyName: the name this body is known by (a convict's), for posters   // Libido goes with the body; kinks only if the swap says so (opts.kinks)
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


// ---------------------------------------------------------------- new game / save / migration
function newGame(opts) {
  opts = opts || {};
  const seed = (opts.seed != null ? opts.seed : (Date.now() ^ (Math.random() * 4294967296))) >>> 0;
  const sex = opts.sex || "m", origin = ORIGINS[opts.origin] ? opts.origin : "human", orient = ORIENTATIONS[opts.orient] ? opts.orient : "both";
  state = { tfPressure: {}, saveVersion: SAVE_VERSION, gameVersion: GAME_VERSION, rng: seed, seed, player: null, loc: null, area: null, mode: "explore", hand: null, noAmbush: false, clock: START_HOUR,
    combat: null, scene: null, flags: { islands_gated: true }, debt: 0, rescue: { uses: 0, lastUsed: 0 }, ambushAt: {}, found: {}, explored: {}, rumours: {}, seenText: {}, losses: {}, thieves: {}, thiefKey: null, npcs: {}, talk: null, visited: {}, firstVisitAt: {}, rep: {}, crew: [], income: {}, sentence: null, stocks: null, shipRecoverAt: null, npcGate: {}, areaCards: {}, fixedTaken: {}, reveal: [], banner: null, foe: null, aboard: false, voyage: null, depth: 0, delveStep: null, leadFrom: null, swapCount: 0, log: [], corrLog: [], lastEnd: null, endId: null, turnCount: 0, identity: null, status: {}, dealt: {}, devRoll: null };
  state.player = (typeof characterFromOpts === "function") ? characterFromOpts(opts) : makeCreature({ form: "human", sex, origin, orient, name: opts.name == null ? "Wanderer" : String(opts.name).slice(0, 24), pro: PRONOUNS[opts.pro] ? opts.pro : null, hpFrac: 1, mental: 70, coin: 20 });
  const p = state.player;
  START_GEAR.forEach(id => { const g = addGear(p, id); if (g) equipGear(p, g.u, true); });   // the starting deck: BASE_DECK plus the equipped item cards
  p.deckSeen = deckIds(p);
  if (!opts.create) {   // identity.orig is written at the end of character creation (or immediately when skipIntro / a finished New run)
    if (typeof applyCreateFlags === "function") applyCreateFlags(opts);
    state.identity = { orig: Object.assign({ name: p.name, pro: p.pro, orient: p.orient, origin: p.origin, sex: sexOf(p), date: dateText(1) }, origExtra(p)), byCorr: false, byTheft: false, theftAs: null, corrAs: null, eventAs: null };
    log(`*Formshift v${GAME_VERSION}.*`);
    if (opts.skipIntro) { advance(30); state.player.lust = 0; moveTo(START_ISLAND); }   // the crossing does not count as libido time: you arrive calm
    else runScene("intro_pencreak");
  }
  return state;
}
// Versioned saves. state.saveVersion is the save's format version (SAVE_VERSION in constants.js for a new game). On load, migrate() runs every step of MIGRATIONS
// in order, from the save's version up to SAVE_VERSION, then validate() repairs and defaults whatever is left. v0.5 was a clean reset: nothing older than v6 loads.
// To change the save format: add ONE step at the end ({ from: SAVE_VERSION, note, run }) and bump SAVE_VERSION by one. Steps must cope with saves that already have the new shape.
const LEGACY_HORNS = { bull: "bull_horns", demon: "demon_horns", imp: "imp_horns", stag: "antlers" };   // before the horns slot, these heads carried their horns
const saveBodies = s => [s.player, s.thief && s.thief.rec, s.foe && s.foe.body, s.combat && s.combat.body].concat(Object.keys(s.thieves || {}).map(k => s.thieves[k].rec)).filter(c => c && c.parts);
const MIGRATIONS = [
  { from: 6, note: "v0.6: curses became conditions; validate() drops ids that no longer exist; girth is derived, nothing stored to convert", run: s => s },
  { from: 7, note: "v0.7: libido, kinks, the ship, one record format", run: s => { s.player.libido = LIBIDO_BASE; s.player.kinks = []; s.aboard = false; s.voyage = null; s.foe = null; s.leadFrom = null; if (s.thief) s.thief.by = ENEMIES[s.thief.by] ? s.thief.by : "imp";
    if (s.identity) { s.identity.theftAs = null; s.identity.corrAs = null; s.identity.eventAs = null; } return s; } },
  { from: 8, note: "thieves keyed by swap scenario: state.thief (+ state.swappedWith) becomes thieves[scenario]", run: s => {
    if (!s.thieves) {
      s.thieves = {}; s.thiefKey = null;
      if (s.thief) { const t = s.thief, w = s.swappedWith, key = t.by || "imp";
        s.thieves[key] = { scenario: key, by: key, name: w ? w.name : null, wearsName: w ? w.originalPlayerName : (t.rec && t.rec.name) || "", originalName: w ? w.originalPlayerName : "", variant: w ? w.variant : (t.rec && t.rec.variant) || null, rec: t.rec, loc: t.loc, kinks: !!t.kinks, named: !!w, flags: {}, met: 0, seen: 0, rel: { affection: 0, stage: 0, flags: {} } };
        s.thiefKey = key; }
    }
    delete s.thief; delete s.swappedWith; return s; } },
  { from: 9, note: "islands locked until discovered: saves from before keep every island they had", run: s => {
    s.flags = s.flags || {};
    if (!s.flags.islands_gated) { s.flags.islands_gated = true; ["found_tsuzumi", "found_angus", "scalefall_open"].forEach(f => { s.flags[f] = true; }); } return s; } },
  { from: 10, note: "the horns slot: heads that carried horns hand them to the new slot", run: s => { saveBodies(s).forEach(c => { if (!c.parts.horns) c.parts.horns = LEGACY_HORNS[c.parts.head] || "none"; }); return s; } },
  { from: 11, note: "NPC records, conversations, visited sub-areas; Port Perryn's areas became sub-areas (docks -> southern_docks, underbridge -> underdock)", run: s => {
    s.npcs = s.npcs || {}; s.talk = null; s.visited = s.visited || {}; if (s.mode === "talk") s.mode = "explore";
    const PERRYN = { docks: "southern_docks", underbridge: "underdock" }; if (s.loc === "perryn" && PERRYN[s.area]) s.area = PERRYN[s.area];
    Object.keys(s.seenText || {}).forEach(k => { const m = /^area:perryn:(docks|underbridge)$/.exec(k); if (m) s.seenText["area:perryn:" + PERRYN[m[1]]] = true; });
    return s; } },
  { from: 12, note: "ashore event cards persist per area (areaCards) and fixed daily cards (fixedTaken); the old one-shot island hand is dropped", run: s => {
    s.areaCards = {}; s.fixedTaken = {}; if (s.hand && s.hand.kind === "events" && !s.voyage) s.hand = null; return s; } },
  { from: 13, note: "v0.9 combat: decks are built from the body; a foe's moveset rides on its body (c.moves) instead of a stored deck; a fight in progress is dropped", run: s => {
    const movesOf = by => ((ENEMIES[by] || {}).moves || []).slice();
    Object.keys(s.thieves || {}).forEach(k => { const t = s.thieves[k]; if (t.rec) { t.rec.moves = Array.isArray(t.rec.deck) && t.rec.deck.length ? movesOf(t.by) : []; delete t.rec.deck; } });
    const cur = s.thieves && s.thieves[s.thiefKey];
    if (s.player) { s.player.moves = Array.isArray(s.player.deck) && s.player.deck.length && cur ? movesOf(cur.by) : (s.player.moves || []); delete s.player.deck; delete s.player.deckSeen; }
    if (s.foe && s.foe.body) { s.foe.body.moves = movesOf(s.foe.id); delete s.foe.body.deck; }
    if (s.combat) { s.combat = null; if (s.mode === "combat") s.mode = "explore"; }
    s.reveal = []; return s; } },
  { from: 14, note: "v0.9.3: Mental replaces the Mind bar, Throb leaves the baseline, the St. Angus milk curse is gone (cow TF replaces it); a fight in progress is dropped", run: s => {
    const clean = c => { if (c && Array.isArray(c.curses)) c.curses = c.curses.filter(id => id !== "Milk-Heavy"); if (c) delete c.deckSeen; };
    clean(s.player); Object.keys(s.thieves || {}).forEach(k => clean(s.thieves[k].rec)); if (s.foe) clean(s.foe.body);
    if (s.lastEnd === "mind") s.lastEnd = "mental";
    if (s.combat) { s.combat = null; if (s.mode === "combat") s.mode = "explore"; }
    s.reveal = []; s.banner = null; return s; } },
  { from: 15, note: "v0.10: persistent decks. Each body's deck is snapshotted from what it derived to (item cards aside); gear becomes item instances; you get the starting Pistol in your pack; a fight in progress is dropped", run: s => {
    const prev = typeof state === "undefined" ? null : state; state = s;
    try {
      if (s.combat) { s.combat = null; if (s.mode === "combat") s.mode = "explore"; }
      const snap = c => { if (!c || !c.parts) return; if (!Array.isArray(c.deck) || !c.deck.length || typeof c.deck[0] === "string") c.deck = deriveDeck(c); c.gear = Array.isArray(c.gear) ? c.gear : []; delete c.deckSeen; };
      snap(s.player); Object.keys(s.thieves || {}).forEach(k => snap(s.thieves[k].rec)); if (s.foe) snap(s.foe.body);
      if (s.player && !s.player.gear.length) START_GEAR.forEach(id => addGear(s.player, id));
    } finally { state = prev; }
    s.reveal = []; s.banner = null; return s; } },
  { from: 16, note: "v0.10.2: clothing (you are wearing the starting Traveller's Clothes), a rear-looseness stat on every body (starts tight), and the pig hex's spread stage (starts at none)", run: s => {
    const prev = typeof state === "undefined" ? null : state; state = s;
    try {
      const fix = c => { if (c && c.body && c.body.analLoose == null) c.body.analLoose = 1; };
      fix(s.player); Object.keys(s.thieves || {}).forEach(k => fix(s.thieves[k].rec)); if (s.foe) fix(s.foe.body);
      const p = s.player;
      if (p) { p.gear = Array.isArray(p.gear) ? p.gear : []; let g = p.gear.find(x => x.id === "travel_clothes"); if (!g) g = addGear(p, "travel_clothes");
        if (g && !p.gear.some(x => x.on && ITEMS[x.id] && ITEMS[x.id].equip && ITEMS[x.id].equip.wear)) g.on = true;
        if (p.hex && p.hex.spread == null) p.hex.spread = 0; }
    } finally { state = prev; }
    return s; } },
  { from: 17, note: "v0.11: levels and XP on every body (level 1); afflictions you already carry count as felt; the pig hex sets an orientation (and Hog-Hungry) instead of the Gay kink, and its parts are the pig pirate's own", run: s => {
    const bodies = [s.player].concat(Object.keys(s.thieves || {}).map(k => s.thieves[k].rec), s.foe ? [s.foe.body] : []).filter(Boolean);
    bodies.forEach(c => { c.level = c.level || 1; c.xp = c.xp || 0; c.felt = c.felt || {}; (c.curses || []).forEach(id => { c.felt[id] = true; }); (c.kinks || []).forEach(k => { c.felt["kink:" + k] = true; });
      Object.keys(c.parts || {}).forEach(sl => { if (c.parts[sl] === "pig") c.parts[sl] = "pigpirate"; });
      if (c.pro === "it") c.pro = "he"; });
    const p = s.player;
    if (p) {
      const sex = p.parts && String(p.parts.genitals).endsWith("_f") ? "f" : "m", own = sex === "m" ? "men" : "women", other = sex === "m" ? "women" : "men";
      const h = p.hex;
      if (h) { h.curses = h.curses || []; h.prev = h.prev || {};
        if (h.kinkLocked === "gay" || h.kinkLocked === "straight") { h.prev.orient = h.prev.orient || p.orient; p.orient = h.kinkLocked === "gay" ? own : other; h.orientSet = p.orient; h.kinkLocked = null; }
        if (h.id === "pig") { ["Hair Trigger", "Hog-Hungry"].forEach(k => { if (!(p.curses || []).includes(k)) p.curses.push(k); if (!h.curses.includes(k)) h.curses.push(k); p.felt[k] = true; }); }
        h.replaced = []; }
      (p.kinks || []).forEach(k => { if (k === "gay") p.orient = own; if (k === "straight") p.orient = other; });   // an imposed orientation kink becomes the orientation itself
      p.kinks = (p.kinks || []).filter(k => k !== "gay" && k !== "straight");
    }
    s.xpGot = s.xpGot || {};
    return s; } },
  { from: 18, note: "v0.11.1: faction reputation and a crew list (both start empty); the otter deckhand is now Tam (same id)", run: s => { s.rep = s.rep || {}; s.crew = s.crew || []; return s; } },
  { from: 19, note: "v0.11.2: Tam's fund replaces the flat 20-coin gift (a save that gave it starts the fund at 20); joining his crew sets tam_crew", run: s => {
    s.flags = s.flags || {}; s.npcs = s.npcs || {};
    if (s.flags.tam_own_ship) { const r = s.npcs.otter_deckhand = s.npcs.otter_deckhand || {}; r.fund = Math.max(r.fund || 0, 20); delete s.flags.tam_own_ship; }
    if ((s.crew || []).includes("otter_deckhand")) s.flags.tam_crew = true;
    delete s.flags.tam_settled; return s; } },
  { from: 20, note: "v0.11.3: income streams; Tam's loan is now a standing income and he leaves play (a loan worked off on the crew counts as the crew outcome)", run: s => {
    s.flags = s.flags || {}; s.income = s.income || {}; const F = s.flags;
    if (F.tam_loan_crew) { delete F.tam_loan; F.tam_crew = true; s.crew = s.crew || []; if (!s.crew.includes("otter_deckhand")) s.crew.push("otter_deckhand"); }
    if (F.tam_loan_repay) { F.tam_loan = true; F.tam_away = true; s.income.tam_ship = { perDay: TAM_LOAN_INCOME, src: "Tam's ship" }; s.crew = (s.crew || []).filter(x => x !== "otter_deckhand"); }
    ["tam_loan_crew", "tam_loan_repay", "tam_loan_repaid"].forEach(k => delete F[k]);
    if (s.npcs && s.npcs.otter_deckhand) delete s.npcs.otter_deckhand.repaid;
    return s; } },
  { from: 21, note: "v0.11.4: talk counts ([if firsttalk]); gloryhole partners are NPCs (met flags inferred from canine / equine genitals you already have)", run: s => {
    s.flags = s.flags || {}; const F = s.flags, g = s.player && s.player.parts && s.player.parts.genitals || "";
    Object.values(s.npcs || {}).forEach(r => { if (r && r.talks == null && r.met) r.talks = r.met; });
    [["canine_", "retriever"], ["equine_", "clydesdale"]].forEach(([pre, n]) => { if (g.startsWith(pre) && !F["met_" + n]) { F["met_" + n] = true; F[n + "_gave"] = g.endsWith("_m") ? "cock" : "pussy"; } });
    return s; } },
  { from: 22, note: "v0.11.5: bounty lives on the body; sentences (prison, stocks); gloryhole met flags re-checked against every body you've had", run: s => {
    s.flags = s.flags || {}; s.sentence = s.sentence || null; const F = s.flags;
    if (s.player) { s.player.bounty = s.player.bounty || {}; s.player.wantedAs = s.player.wantedAs || {}; }
    const gens = []; const add = b => { if (!b || !b.parts) return; gens.push(b.parts.genitals || ""); if (b.hex && b.hex.prev) gens.push(b.hex.prev.genitals || ""); };
    add(s.player); Object.values(s.thieves || {}).forEach(t => add(t && t.rec));
    [["canine_", "retriever"], ["equine_", "clydesdale"]].forEach(([pre, n]) => { const g = gens.find(x => x.startsWith(pre));
      if (g) { F["met_" + n] = true; if (!F[n + "_gave"]) F[n + "_gave"] = g.endsWith("_m") ? "cock" : "pussy"; }
      else if (!F[n + "_took"]) { delete F["met_" + n]; delete F[n + "_gave"]; } });   // no canine / equine body anywhere and nothing recorded: that outcome never fired
    return s; } },
  { from: 23, note: "v0.11.6: bounties are ten times bigger", run: s => {
    const x10 = b => { if (b && b.bounty) Object.keys(b.bounty).forEach(f => { b.bounty[f] = Math.round(b.bounty[f] * 10); }); };
    x10(s.player); Object.values(s.thieves || {}).forEach(t => x10(t && t.rec));
    return s; } },
  { from: 24, note: "v0.11.7: body traits; convicts are named (Trixie, Alyssa, Mudge) and their bodies carry their names for the posters", run: s => {
    if (s.player) s.player.traits = s.player.traits || [];
    const nm = { convict_goblin: "Trixie", convict_fennec: "Alyssa" }, sp = { convict_goblin: "goblin", convict_fennec: "fennec" };
    Object.keys(nm).forEach(id => { const th = (s.thieves || {})["stocks_" + id]; if (!th) return;
      if (s.player && String((s.player.parts || {}).head || "").startsWith(sp[id])) s.player.bodyName = nm[id];   // still in her body
      else if (th.rec && String((th.rec.parts || {}).head || "").startsWith(sp[id])) th.rec.bodyName = nm[id]; });
    return s; } },
  { from: 25, note: "v0.11.8: clothing slots (your clothes split into shirt, trousers and smallclothes); stocks stints from day 5; convict bodies get their natures, stats and decks", run: s => {
    const prev = typeof state === "undefined" ? null : state; state = s;
    try {
      s.stocks = s.stocks || null;
      const bodies = [s.player].concat(Object.values(s.thieves || {}).map(t => t && t.rec)).filter(Boolean);
      bodies.forEach(c => { c.gear = Array.isArray(c.gear) ? c.gear : [];
        const hadOutfit = c.gear.some(x => x.on && x.id === "travel_clothes");
        c.gear.forEach(x => { const it = ITEMS[x.id]; if (x.on && it && it.equip && it.equip.wear) x.slot = it.equip.slot === "acc" ? "acc1" : it.equip.slot || "upper"; });
        if (hadOutfit && c === s.player) ["travel_trousers", "smallclothes"].forEach(id => { if (!c.gear.some(x => x.id === id)) { const g = addGear(c, id); if (g) { g.on = true; g.slot = ITEMS[id].equip.slot; } } });
        const cv = ["convict_goblin", "convict_fennec", "convict_gnoll"].find(id => NPCS[id] && NPCS[id].name === c.bodyName); if (!cv) return;
        const B = NPCS[cv].body || {}; c.traits = (B.traits || []).slice(); if (B.bodyStats) c.bodyStats = Object.assign({}, B.bodyStats); if (B.libido != null) c.libido = Math.max(c.libido || 0, B.libido);
        if (B.height) c.height = B.height; });   // (their genitals / numbers came from the old body block; v38 rebuilds organs from the old parts anyway)
    } finally { state = prev; }
    return s; } },
  { from: 26, note: "v0.11.9: convict bodies mutate toward their own cards (sigPool); any that went generic turn back; ship theft and chartering", run: s => {
    s.shipRecoverAt = s.shipRecoverAt || null;
    const bodies = [s.player].concat(Object.values(s.thieves || {}).map(t => t && t.rec)).filter(Boolean);
    bodies.forEach(c => { const cv = ["convict_goblin", "convict_fennec", "convict_gnoll"].find(id => NPCS[id] && NPCS[id].name === c.bodyName), D = cv && NPCS[cv].deck; if (!D || !c.deck) return;
      c.deck.forEach(inst => { const own = inst.from && D.includes(inst.from) ? inst.from : inst.id;
        if (!D.includes(own) || ["Strike", "Guard", "Focus"].includes(own)) return; if (inst.from) revertInst(inst); inst.sig = true; inst.src = "Signature"; });
      c.sigPool = (NPCS[cv].mutPool || D).filter(id => !["Strike", "Guard", "Focus"].includes(id)); });
    return s; } },
  { from: 27, note: "v0.12: NPCs are unlocked by meeting events; anyone you already met counts as unlocked", run: s => {
    s.npcGate = s.npcGate || {};
    Object.keys(NPCS).forEach(id => { const r = (s.npcs || {})[id]; if (NPCS[id].unlock && r && ((r.met || 0) > 0 || (r.talks || 0) > 0)) s.npcGate[id] = "unlocked"; });
    return s; } },
  { from: 28, note: "v0.12.1: the Crown officer, Pell and Ned can't be lost (and need no meeting); anyone lost that way is back", run: s => {
    s.npcGate = s.npcGate || {};
    ["crown_officer", "lantern_fixer"].forEach(id => { delete s.npcGate[id]; });   // no gate at all now
    if (s.npcGate.perryn_local === "lost") delete s.npcGate.perryn_local;   // can meet him again
    return s; } },
  { from: 29, note: "v0.13: numeric body values (belly, cock girth, ball multiplier, permanent hole stretch, temporary gape) on every body; size categories read from height; units setting", run: s => {
    saveBodies(s).forEach(c => { if (c.body) fillBodyDefaults(c); });
    return s; } },
  { from: 30, note: "v0.14: lasting effects (curses with durations, daily body fx, ticks) and worn gear with tags, stats, fit and cursed locks: every body gets curseT / tickAt clocks; curses you already carry start their clock now", run: s => {
    saveBodies(s).forEach(c => { fillWearDefaults(c); });
    return s; } },
  { from: 31, note: "v0.15: gambling debt (state.debt) and per-enemy ambush cooldown clocks (state.ambushAt)", run: s => { s.debt = s.debt || 0; s.ambushAt = s.ambushAt || {}; return s; } },
  { from: 32, note: "v0.16: places (found landmarks, explore counters) and read rumours", run: s => { s.found = s.found || {}; s.explored = s.explored || {}; s.rumours = s.rumours || {}; return s; } },
  { from: 33, note: "v0.17: drop the cut Phase B/C curses and generic TF cards; rename Milk-Swollen; clear a wagered ship (those stakes are gone)", run: s => {
    const dropC = new Set(["Size-Drained", "Hypersensitive", "Musk Aura", "Honest to a Fault", "Swelling Belly", "Broodmother", "Crown Brand", "Nuki's Servant"]);
    const renameC = { "Milk-Swollen": "lactation_placeholder" };
    const dropK = new Set(["Take Their Shape", "Settle Into It", "Feverish Change", "Wicked Pull", "Goblin Surge", "Fennec Surge", "Gnoll Surge", "Otter Surge", "Pig Surge", "Seal Surge", "Eel Surge", "Walrus Surge", "Shiver", "Mother's Ward"]);
    const clean = c => {
      if (!c) return;
      if (Array.isArray(c.curses)) c.curses = c.curses.map(id => renameC[id] || id).filter(id => !dropC.has(id));
      if (c.curseT) Object.keys(c.curseT).forEach(id => { if (renameC[id]) { c.curseT[renameC[id]] = c.curseT[id]; delete c.curseT[id]; } else if (dropC.has(id)) delete c.curseT[id]; });
      if (Array.isArray(c.deck)) c.deck = c.deck.filter(i => i && !dropK.has(i.id));
      if (Array.isArray(c.moves)) c.moves = c.moves.filter(id => !dropK.has(id));
      if (Array.isArray(c.learned)) c.learned = c.learned.filter(id => !dropK.has(id));
    };
    saveBodies(s).forEach(clean);
    if (s.flags) delete s.flags.ship_wagered;
    return s; } },
  { from: 34, note: "v0.18: walrus shared slots (covering, arms, tail) become seal parts on a walrus-ish body; lowerBody stays if already walrus bulk", run: s => {
    const map = { covering: "seal", arms: "seal", tail: "seal" };
    saveBodies(s).forEach(c => {
      if (!c || !c.parts) return;
      if (c.parts.head !== "walrus" && c.parts.horns !== "walrus") return;
      Object.keys(map).forEach(sl => { if (c.parts[sl] === "walrus") c.parts[sl] = map[sl]; });
    });
    return s; } },
  { from: 35, note: "v0.19: token first-time XP: what a save already did counts as paid, so it is not paid again", run: s => {
    s.xpGot = s.xpGot || {};
    Object.keys(s.visited || {}).forEach(k => { s.xpGot["area:" + k] = true; s.xpGot["landmark:" + k] = true; });
    Object.keys(s.found || {}).forEach(k => { s.xpGot["found:" + k] = true; });
    Object.keys(s.rumours || {}).forEach(k => { s.xpGot["rumour:" + k] = true; });
    Object.keys(s.npcs || {}).forEach(k => { if (s.npcs[k] && s.npcs[k].talks > 0) s.xpGot["talk:" + k] = true; });
    Object.keys(s.flags || {}).forEach(k => { if (/^found_|_open$/.test(k)) s.xpGot["destination:" + k] = true; });
    if (s.loc) s.xpGot["island:" + s.loc] = true;
    return s; } },
  { from: 36, note: "v0.20: stats on a 0-100 scale: base x6, level gains and body / drain modifiers x5, default caps stored per body", run: s => {
    saveBodies(s).forEach(c => {
      if (c.statsScaled) return;   // (a body only ever converts once)
      const mul = (o, k) => { if (o) Object.keys(o).forEach(x => { if (typeof o[x] === "number") o[x] = Math.round(o[x] * k); }); };
      mul(c.stats, 6); mul(c.lvStats, 5); mul(c.bodyStats, 5);
      c.caps = Object.assign(CAP_KEYS.reduce((m, k) => { m[k] = STAT_CAP_DEFAULT; return m; }, {}), c.caps || {});
      c.statsScaled = true;
    });
    return s; } },
  { from: 37, note: "v0.21: the body standard (docs/BODY_SYSTEM.md): organs (cocks / balls / pussy / breast rows / anus) and frame (weight / tone / hips) replace the genitals, torso, chest and ass slots and the old numbers on every body (yours, swap records, foe bodies); the hex's saved genitals, the size thief's haul and the gloryhole flags become organ records / refs; foe variants move to foeVariant", run: s => {
    const prev = typeof state === "undefined" ? null : state; state = s;
    try {
      const legacyOrgans = (g, n) => upgradeLegacyBody({ parts: { genitals: g, torso: "lean" }, body: Object.assign({ ass: 3 }, n) }).organs;
      saveBodies(s).forEach(c => {
        const h = c.hex;
        if (h && h.prev && h.prev.genitals) { const pv = h.prev, O = legacyOrgans(pv.genitals, { cockLen: pv.cockLen, vagDepth: pv.vagDepth, vagLoose: pv.vagLoose, ballMult: pv.ballMult });
          h.prev = { cocks: O.cocks, balls: O.balls, pussy: O.pussy, orient: pv.orient }; }
        if (h && h.part != null) { h.type = legacyOrganRef(h.part).split(":")[1]; delete h.part; }
        upgradeLegacyBody(c);
        if (c.variant && !VARIANTS[c.variant]) { c.foeVariant = c.variant; delete c.variant; }   // the old field held an enemy's variants-entry id
      });
      if (s.stolen && s.stolen.genitals) { const O = legacyOrgans(s.stolen.genitals, { cockLen: s.stolen.cockLen }); s.stolen = { cocks: O.cocks, balls: O.balls }; }
      const F = s.flags || {}; ["retriever_took", "clydesdale_took"].forEach(k => { if (F[k] && !String(F[k]).includes(":")) F[k] = legacyOrganRef(F[k]); });
    } finally { state = prev; }
    return s; } },
  { from: 38, note: "v0.22: femininity (c.fem offset, derived score) and ball swell (balls.swell / bonus): old bodies get the defaults; the Gloryhole equine / canine organ types now belong to the horse / dog species; swap and foe bodies included", run: s => {
    saveBodies(s).forEach(c => { if (c.fem == null) c.fem = 0; const B = c.organs && c.organs.balls; if (B && (B.bonus == null)) B.bonus = 0; });
    return s; } },
  { from: 39, note: "v0.23: dimorphism is trait-driven: the lion_maned / horse_stallion heads become the traits lion_mane / horse_mane on a plain lion / horse head (presentation no longer picks a sexed head)", run: s => {
    const swap = { lion_maned: ["lion", "lion_mane"], horse_stallion: ["horse", "horse_mane"] };
    saveBodies(s).forEach(c => { const hit = swap[c.parts && c.parts.head]; if (!hit) return;
      c.parts.head = hit[0]; c.traits = c.traits || []; if (!c.traits.includes(hit[1])) c.traits.push(hit[1]); });
    return s; } },
  { from: 40, note: "v0.24: NPC names stay hidden until learnName (rec.named / knownFlag); talking no longer reveals them. Existing conversations keep the names already seen.",
    run(s) {
      Object.keys(s.npcs || {}).forEach(id => { const r = s.npcs[id]; if (r && r.talks) r.named = true; });
      return s; } },
  { from: 41, note: "v0.25: kinks renamed (paws -> footpaws; gay / straight fixations -> fixate_same / fixate_opposite); areas became zones (old area ids map to the new ones through AREA_ALIAS); the placeholder core upgrades (island range) and the Scalefall hull follow what an old save had already reached",
    run(s) {
      const KR = { paws: "footpaws", gay: "fixate_same", straight: "fixate_opposite" }, kr = a => (a || []).map(k => KR[k] || k).filter((k, i, arr) => arr.indexOf(k) === i);
      saveBodies(s).forEach(c => { if (c.kinks) c.kinks = kr(c.kinks); });
      Object.keys(s.thieves || {}).forEach(k => { if (s.thieves[k].kinks) s.thieves[k].kinks = kr(s.thieves[k].kinks); });
      const fix = k => { const [i, a] = String(k).split(":"); return a && AREA_ALIAS[i] && AREA_ALIAS[i][a] ? i + ":" + AREA_ALIAS[i][a] : k; };
      ["found", "explored", "visited", "areaCards"].forEach(t => { const old = s[t] || {}, n = {}; Object.keys(old).forEach(k => { const f = fix(k); if (!(f in n) || f === k) n[f] = old[k]; }); s[t] = n; });
      if (s.loc && s.area && AREA_ALIAS[s.loc] && AREA_ALIAS[s.loc][s.area]) s.area = AREA_ALIAS[s.loc][s.area];
      s.hand = null;
      const f = s.flags = s.flags || {};
      if (f.found_jungle) f.core_upgrade_1 = true;   // the jungle is range 1: a save that already knew it keeps the way
      if (f.scalefall_open) f.hull_reinforced = true;   // Scalefall needs a reinforced hull: a save that already knew the way has one
      return s; } },
  { from: 42, note: "v0.26: Mental merged into Will (c.mental becomes c.strain, Will lost: (70 - Mental) x MENTAL_TO_WILL); level gains become mind-side picks (c.levelPicks) that no longer swap with the body; deck cards record an origin (inst.o); a fight in progress is dropped",
    run(s) {
      saveBodies(s).forEach(c => {
        if (c === s.player) c.strain = Math.max(0, Math.round((70 - (c.mental == null ? 70 : c.mental)) * MENTAL_TO_WILL * 100) / 100);
        delete c.mental;
        const left = Object.assign({}, c.lvStats || {}), picks = [];   // the old automatic gains, in the order they came (one LEVEL_STATS step per level), as picks
        for (let lv = 2; lv <= (c.level || 1); lv++) { const st = LEVEL_STATS[(lv - 2) % LEVEL_STATS.length], n = Math.min(LEVEL_STAT_GAIN, left[st] || 0); if (n > 0) { picks.push({ [st]: n }); left[st] -= n; } }
        Object.keys(left).forEach(st => { if (left[st] > 0) picks.push({ [st]: left[st] }); });
        c.levelPicks = picks; c.levelPending = 0; delete c.lvStats;
        (c.deck || []).forEach(i => { if (i && CARDS[i.id]) i.o = originOf(i); }); (c.gear || []).forEach(g => { if (g.card) g.card.o = "item"; });
      });
      if (s.combat) { s.combat = null; if (s.mode === "combat") s.mode = "explore"; }
      return s;
    } },
  { from: 43, note: "v0.27: species templates replace mutation pools, DECK_RULES and the TF: cards; species Strike / Surge cards retired; Demon Tease is Infernal Invitation (CARD_RENAME)",
    run(s) {
      renameCards(s, CARD_RENAME_V43);
      saveBodies(s).forEach(c => { (c.deck || []).forEach(i => {
        const m = /^(pool|rule):[^:]*:(.+)$/.exec(i.mut || "");   // old pool / rule keys -> the template entry for that card, if one still holds it
        if (m) { const es = poolEntries().filter(x => x.tpl && x.card === m[2]), e = es.find(x => x.tpl === i.mut.split(":")[1]) || es.find(x => entryOk(x, c)) || es[0]; if (e) { i.mut = e.key; i.form = e.form; } else { delete i.mut; delete i.form; } }
        if (!CARDS[i.id]) { if (i.from && CARDS[i.from]) revertInst(i); else { i.id = "Strike"; delete i.from; delete i.mut; delete i.form; } }   // a retired card turns back
        i.o = originOf(i); }); });
      if (s.combat) { s.combat = null; if (s.mode === "combat") s.mode = "explore"; }
      return s;
    } },
  { from: 44, note: "v0.27: more card renames and cuts (CARD_RENAME); a card whose template entry is gone keeps working",
    run(s) {
      renameCards(s, CARD_RENAME_V44);
      saveBodies(s).forEach(c => (c.deck || []).forEach(i => {
        if (!CARDS[i.id]) { if (i.from && CARDS[i.from]) revertInst(i); else { i.id = "Strike"; delete i.from; delete i.mut; delete i.form; } }
        if (i.mut && !/^(curse|body|kit|sig):/.test(i.mut) && !entryByKey(i.mut)) { const e = poolEntries().find(x => x.tpl && x.card === i.id); if (e) { i.mut = e.key; i.form = e.form; } else { delete i.mut; delete i.form; } }
        i.o = originOf(i); }));
      if (s.combat) { s.combat = null; if (s.mode === "combat") s.mode = "explore"; }
      return s;
    } },
  { from: 45, note: "v0.28: draw cards reworked, near-duplicates merged (CARD_RENAME); same fix-up as v44",
    run: s => MIGRATIONS.find(m => m.from === 44).run(s) },
  { from: 46, note: "v0.29: Swarm Poke is Quick Strike, Grog Bottle is Hip Flask (CARD_RENAME); Will numbers are Will itself",
    run(s) {
      renameCards(s);
      if (s.combat) { s.combat = null; if (s.mode === "combat") s.mode = "explore"; }
      return s;
    } },
  { from: 47, note: "v0.30: the rescue state (state.rescue) replaces the stranger_u1..u12 flags; the Lamp Stair event is cut",
    run(s) {
      const f = s.flags || (s.flags = {}); let n = 0;
      for (let k = 1; k <= 12; k++) { if (f["stranger_u" + k]) n = k; delete f["stranger_u" + k]; }
      s.rescue = { uses: n, lastUsed: Math.floor((s.clock || 0) / 24) + 1 };
      delete f.lamp_left_lit; delete f.done_p_lamp_stair;
      if (s.hand && JSON.stringify(s.hand).includes("p_lamp_stair")) s.hand = null;
      if (s.scene && JSON.stringify(s.scene).includes("p_lamp_stair")) { s.scene = null; if (s.mode === "scene") s.mode = "explore"; }
      return s;
    } }
];
// CARD_RENAME applied to a save: every card name a body carries (deck instances, gear cards, moves, learned, own pools) and pool keys that end in a card name.
// CARD_RENAME_OLD: the renames up to v0.28, frozen. Old migrations use it so a later rename that reuses an old name (Quick Strike, v0.29) is not undone.
// v0.29 reuses the old name Quick Strike, so the older steps use frozen maps: the v43 step still turns the old Quick Strike into Snap Kick (and Swarm Poke straight into
// Quick Strike, in the same pass); later steps leave Quick Strike alone. Grog Bottle is carried to Hip Flask before the unknown-card fix-up can drop it.
const CARD_RENAME_V43 = Object.assign({}, CARD_RENAME, { "Quick Strike": "Snap Kick" });
const CARD_RENAME_V44 = Object.assign({}, CARD_RENAME);
function renameCards(s, R) {
  R = R || CARD_RENAME, nm = id => R[id] || id, key = k => { if (!k) return k; const i = k.lastIndexOf(":"); return i < 0 ? k : k.slice(0, i + 1) + nm(k.slice(i + 1)); };
  const inst = i => { if (!i) return; i.id = nm(i.id); if (i.from) i.from = nm(i.from); if (i.was) i.was = nm(i.was); if (i.mut) i.mut = key(i.mut); };
  saveBodies(s).forEach(c => { (c.deck || []).forEach(inst); (c.gear || []).forEach(g => { inst(g.card); if (g.skill) g.skill = nm(g.skill); });
    ["moves", "learned", "sigPool", "deckSeen"].forEach(k => { if (Array.isArray(c[k])) c[k] = c[k].map(nm); }); });
  return s;
}
function fillWearDefaults(c) { c.curseT = c.curseT || {}; c.tickAt = c.tickAt || {}; }
// LEGACY (migration 29 only, old-shape bodies): the v0.13 body numbers and their defaults. validate uses fixOrgans.
function fillBodyDefaults(c) {
  const b = c.body, t = c.parts && c.parts.torso;
  if (b.belly == null) b.belly = bellyFor(t); if (b.girthMult == null) b.girthMult = 1; if (b.gapeV == null) b.gapeV = 0;
  ["stretchV", "stretchA", "stretchM"].forEach(k => { if (b[k] == null) b[k] = 0; });
}
// a repaired (bad or missing) part falls back to the plain human one, never to whatever content file happens to load first
const DEFAULT_PARTS = { horns: "none" };
const defaultPart = slot => FORMS.human.parts[slot] || DEFAULT_PARTS[slot] || Object.keys(PARTS[slot])[0];
// validate's body repair (the current shape, docs/BODY_SYSTEM.md): frame numbers defaulted and floored, organ records whole, unknown organ types back to human, balls only with a cock.
function fixOrgans(c) {
  c.body = Object.assign({ weight: 25, tone: 45, belly: 0, hips: 3, ass: 3, stretchV: 0, stretchA: 0, stretchM: 0, gapeV: 0 }, c.body || {});
  ["weight", "tone", "belly", "hips", "ass"].forEach(k => { c.body[k] = clampEndow(k, Number(c.body[k]) || 0); });
  const O = c.organs = Object.assign({ cocks: [], balls: null, pussy: null, breastRows: [], anus: { loose: 1 } }, c.organs || {});
  O.cocks = (Array.isArray(O.cocks) ? O.cocks : []).filter(Boolean).map(k => Object.assign(k, { type: ORGANS.cock[k.type] ? k.type : "human", len: clampEndow("len", k.len || 6), girth: clampEndow("girth", k.girth || 1.2) }));
  if (!O.cocks.length) O.balls = null; else if (O.balls) O.balls = Object.assign({ count: 2 }, O.balls, { size: clampEndow("balls", O.balls.size || 1.7) });
  if (O.pussy) Object.assign(O.pussy, { type: ORGANS.pussy[O.pussy.type] ? O.pussy.type : "human", depth: clampEndow("depth", O.pussy.depth || 6), loose: clampEndow("loose", O.pussy.loose || 2) });
  O.breastRows = (Array.isArray(O.breastRows) ? O.breastRows : []).filter(Boolean); if (!O.breastRows.length) O.breastRows.push({ size: 0 });
  O.anus = Object.assign({ loose: 1 }, O.anus); O.anus.loose = clamp(Math.round(O.anus.loose) || 1, ANAL_LIMITS[0], ANAL_LIMITS[1]);
  c.colors = c.colors || {};
}
function migrate(s) {
  if (!s || typeof s !== "object") throw new Error("bad save");
  let v = s.saveVersion || 1;
  if (v > SAVE_VERSION) throw new Error("save is from a newer version");
  while (v < SAVE_VERSION) { const m = MIGRATIONS.find(x => x.from === v); if (!m) throw new Error("this save is from an older version (v" + v + ") and cannot be loaded"); s = m.run(s); v++; s.saveVersion = v; }
  return validate(s);
}
function validate(s) {   // defaulting loader: repair unknown part ids / missing fields rather than crash. The helpers it calls (maxLust, capModOf, derive) read the GLOBAL state,
  // which is null when a save is loaded from the main menu: point it at the save while repairing (this was the "Continue / Load does nothing" bug).
  const prev = state; state = s; try { return validateSave(s); } finally { state = prev; }
}
function validateSave(s) {
  s.debt = Math.max(0, s.debt || 0); s.ambushAt = s.ambushAt || {}; s.found = s.found || {}; s.explored = s.explored || {}; s.rumours = s.rumours || {};
  const fixBody = c => { c.gear = Array.isArray(c.gear) ? c.gear.filter(g => ITEMS[g.id]) : []; if (!Array.isArray(c.deck) || !c.deck.length) c.deck = baselineDeck(); c.deck = c.deck.filter(i => i && CARDS[i.id]); while (c.deck.length < DECK_SIZE) c.deck.push(mkInst("Strike", "Baseline")); VISIBLE.forEach(slot => { if (!PARTS[slot][c.parts[slot]]) c.parts[slot] = defaultPart(slot); }); c.items = c.items || {}; c.kinks = (c.kinks || []).filter(id => KINKS[id]); c.libido = c.libido == null ? LIBIDO_BASE : clamp(c.libido, 0, 100); c.curses = (c.curses || []).filter(id => CURSES[id]); c.moves = (c.moves || []).filter(id => CARDS[id]); c.learned = (c.learned || []).filter(id => CARDS[id]);
    fixOrgans(c); c.level = Math.max(1, Math.round(c.level) || 1); c.xp = Math.max(0, c.xp || 0);
    c.levelPicks = Array.isArray(c.levelPicks) ? c.levelPicks.filter(P => P && typeof P === "object") : []; c.levelPending = Math.max(0, Math.round(c.levelPending) || 0); c.strain = Math.max(0, Number(c.strain) || 0); delete c.mental; delete c.lvStats;
    c.deck.forEach(i => { if (!i.o) i.o = originOf(i); }); c.felt = c.felt || {};
    if (!PRONOUNS[c.pro]) c.pro = "they"; fillWearDefaults(c);
    c.stats = Object.assign({ might: STAT_BASE_DEFAULT, grace: STAT_BASE_DEFAULT, wit: STAT_BASE_DEFAULT, will: STAT_BASE_DEFAULT, charm: STAT_BASE_DEFAULT, luck: STAT_BASE_DEFAULT }, c.stats || {}); c.caps = Object.assign(CAP_KEYS.reduce((m, k) => { m[k] = STAT_CAP_DEFAULT; return m; }, {}), c.caps || {}); c.orient = ORIENTATIONS[c.orient] ? c.orient : "both"; c.origin = ORIGINS[c.origin] ? c.origin : "human"; c.name = c.name || ""; };
  s.thieves = s.thieves || {}; Object.keys(s.thieves).forEach(k => { const t = s.thieves[k]; if (!t || !t.rec || !t.rec.parts) delete s.thieves[k]; });   // a thief with no body record cannot be hunted or swapped back
  s.thiefKey = s.thieves[s.thiefKey] ? s.thiefKey : null;
  Object.keys(s.thieves).forEach(k => { const t = s.thieves[k]; if (!ENEMIES[t.by] && !t.npc) t.by = "imp"; t.flags = t.flags || {}; t.rel = t.rel || { affection: 0, stage: 0, flags: {} }; fixBody(t.rec); });
  s.pregDue = Array.isArray(s.pregDue) ? s.pregDue.filter(id => SCENES[id]) : [];
  fixBody(s.player); if (s.foe && s.foe.body) fixBody(s.foe.body); if (s.combat && s.combat.body) fixBody(s.combat.body);
  s.tfPressure = s.tfPressure || {}; s.flags = s.flags || {}; s.depth = Math.max(0, Math.round(s.depth) || 0); s.delveStep = s.delveStep && typeof s.delveStep === "object" ? s.delveStep : null; s.firstVisitAt = s.firstVisitAt || {}; Object.keys(s.visited || {}).forEach(k => { if (s.visited[k] && s.firstVisitAt[k] == null) s.firstVisitAt[k] = s.clock || 0; }); s.losses = s.losses || {}; s.corrLog = s.corrLog || []; s.log = s.log || []; s.rng = s.rng >>> 0;
  s.clock = s.clock >= 0 ? s.clock : START_HOUR; s.hand = s.hand || null; s.rescue = s.rescue || { uses: 0, lastUsed: 0 };
  s.income = s.income || {}; s.rep = s.rep || {}; s.crew = Array.isArray(s.crew) ? s.crew.filter(id => NPCS[id]) : [];
  s.seenText = s.seenText || {}; s.npcs = s.npcs || {}; s.visited = s.visited || {}; s.areaCards = s.areaCards || {}; s.fixedTaken = s.fixedTaken || {};
  Object.keys(s.areaCards).forEach(k => { const r = s.areaCards[k]; if (r && Array.isArray(r.cards)) r.cards = r.cards.filter(c => c && EVENTS[c.id]); });   // drop cards for cut events
  if (s.hand && s.hand.kind === "events" && Array.isArray(s.hand.cards)) s.hand.cards = s.hand.cards.filter(id => EVENTS[typeof id === "string" ? id : id && id.id]);
  if (s.talk && !(DIALOGUE[s.talk.npc] && DIALOGUE[s.talk.npc][s.talk.conv])) s.talk = null; if (s.mode === "talk" && !s.talk) s.mode = "explore"; if (s.mode !== "talk") s.talk = null;
  s.status = s.status || {}; s.reveal = s.reveal || []; s.banner = null; s.dealt = s.dealt || {}; s.devRoll = null; s.aboard = !!s.aboard; s.foe = s.foe || null; s.leadFrom = s.leadFrom == null ? null : s.leadFrom;
  if (s.voyage && (!ISLANDS[s.voyage.dest] || !ISLANDS[s.voyage.from])) s.voyage = null;
  if (s.voyage) s.loc = null;
  if (s.loc && !ISLANDS[s.loc]) s.loc = START_ISLAND; if (s.loc && !ISLANDS[s.loc].areas[s.area]) s.area = ISLANDS[s.loc].dock || Object.keys(ISLANDS[s.loc].areas)[0];
  if (!s.loc && !s.voyage && s.mode === "explore") { s.loc = START_ISLAND; s.area = ISLANDS[START_ISLAND].dock; }
  s.identity = s.identity || { orig: Object.assign({ name: s.player.name, pro: s.player.pro, orient: s.player.orient, origin: s.player.origin, sex: sexOf(s.player), date: dateText(1) }, origExtra(s.player)), byCorr: false, byTheft: false, theftAs: null, corrAs: null, eventAs: null };
  s.player.corruption = clamp(s.player.corruption, 0, 100); s.player.lust = clamp(s.player.lust, 0, maxLust(s.player));
  return s;
}
// ---- save slots (localStorage): "auto" plus SAVE_SLOTS manual slots. Each slot is its own key (SLOT_PREFIX + id); SLOT_META_KEY holds the
// list shown in the menu: { id: { name, truename, day, hour, loc, ts, v } }. The old single save (SAVE_KEY) moves into the autosave slot once.
const SLOT_PREFIX = "formshift_slot_", SLOT_META_KEY = "formshift_slots", SAVE_SLOTS = 6;
const slotIds = () => ["auto"].concat(Array.from({ length: SAVE_SLOTS }, (_, i) => String(i + 1)));
function slotMetaAll() { try { return JSON.parse(localStorage.getItem(SLOT_META_KEY) || "{}") || {}; } catch (e) { return {}; } }
function metaOf(s) {   // from a raw save object (works for any save, not just the live one)
  const p = (s && s.player) || {}, loc = s && s.voyage ? "At sea" : s && s.loc && ISLANDS[s.loc] ? ISLANDS[s.loc].name || s.loc : (s && s.loc) || "";
  const clock = (s && s.clock) || 0;
  return { name: p.bodyName || p.name || "", truename: p.name || "", day: Math.floor(clock / 24) + 1, hour: ((clock % 24) + 24) % 24, loc, ts: Date.now(), v: (s && s.saveVersion) || 0 };
}
function migrateOldSave() {
  try { const old = localStorage.getItem(SAVE_KEY), M = slotMetaAll(); if (!old || M.auto) return;
    localStorage.setItem(SLOT_PREFIX + "auto", old); M.auto = Object.assign(metaOf(JSON.parse(old)), { ts: Date.now() }); localStorage.setItem(SLOT_META_KEY, JSON.stringify(M)); } catch (e) {}
}
function writeSlot(id, quiet) {
  if (!state || state.mode === "end") { if (!quiet) log("*You can't save a finished run.*"); return false; }
  try { localStorage.setItem(SLOT_PREFIX + id, JSON.stringify(state)); const M = slotMetaAll(); M[id] = metaOf(state); localStorage.setItem(SLOT_META_KEY, JSON.stringify(M));
    if (!quiet) log("*Game saved.*"); return true; } catch (e) { if (!quiet) log("*Save failed: " + e.message + "*"); return false; }
}
const readSlot = id => { try { return localStorage.getItem(SLOT_PREFIX + id); } catch (e) { return null; } };
function deleteSlot(id) { try { localStorage.removeItem(SLOT_PREFIX + id); const M = slotMetaAll(); delete M[id]; localStorage.setItem(SLOT_META_KEY, JSON.stringify(M)); } catch (e) {} }
const latestSlot = () => { const M = slotMetaAll(); return slotIds().filter(id => M[id] && readSlot(id)).sort((a, b) => M[b].ts - M[a].ts)[0] || null; };
// Load a save from text (a slot or an imported file): checks it looks like a Formshift save, then runs the save-version migrations.
function loadSaveText(raw) {
  let s; try { s = JSON.parse(raw); } catch (e) { return "That file isn't a save."; }
  if (!s || typeof s !== "object" || !s.player || typeof s.player !== "object" || typeof s.saveVersion !== "number") return "That file isn't a Formshift save.";
  if (s.saveVersion > SAVE_VERSION) return "That save is from a newer version.";
  try { state = migrate(s); SCOPE = null; log("*Game loaded.*"); return null; } catch (e) { return "Could not load save: " + e.message; }
}
function saveGame(id) { return writeSlot(id || "auto"); }
function loadGame(id) {   // log() needs a live state, which a fresh page does not have yet: report through alert then
  const say = m => { if (state) log("*" + m + "*"); else if (typeof alert === "function") alert(m); };
  id = id || latestSlot(); const raw = id && readSlot(id); if (!raw) { say("No save found."); return false; }
  const err = loadSaveText(raw); if (err) say(err); return !err; }
const autosave = () => { if (state && state.mode === "explore") writeSlot("auto", true); };
