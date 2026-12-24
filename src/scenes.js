// ---------------------------------------------------------------- src/scenes.js: scenes, choices, rolls and effects

// ---------------------------------------------------------------- scenes & effects
function sceneDef(id, v) {
  const base = SCENES[id]; let s = Object.assign({ _id: id }, base);
  if (base.variants && v != null && v >= 0) Object.assign(s, base.variants[v]);
  return s;
}
function pickVariant(base) { if (!base.variants) return -1; for (let i = 0; i < base.variants.length; i++) if (checkCond(base.variants[i].cond)) return i; return -1; }
function runScene(id, src, chain) {   // chain: a follow-on scene of the same event (keeps the lead-in marker)
  const base = SCENES[id]; if (!base) throw new Error("missing scene " + id);
  if (!chain) state.leadFrom = state.log.length;
  const v = pickVariant(base), s = sceneDef(id, v), sc = sceneScope(id);
  if (sc || !chain) SCOPE = sc;   // who the scene is about (see curScope); a chained scene with none of its own keeps the last one
  if (sc && sc.npc && !chain && NPCS[sc.npc]) meetNpc(sc.npc);   // form memory (src/npc.js)
  const fx = s.fx || [], srcK = src === "loss" ? "loss" : "auto";
  applyFx(fx.filter(f => f.k === "learnName"), srcK);   // learnName first, so [npcname] in this scene's text already shows the name (as in dialogue nodes)
  if (s.text) { const line = prose(s.text, { id: "scene:" + id }); if (s.sys) logSys("*" + line + "*"); else log(line); }
  state.mode = "explore"; state.scene = null;
  applyFx(fx.filter(f => f.k !== "learnName"), srcK);   // every other fx still runs after the text
  if (state.mode === "explore" && s.choices && s.choices.length) { state.mode = "scene"; state.scene = { id, v }; if (!chain && /^ev_/.test(id)) drunkAutoChoice(); }
  if (state.mode !== "scene") SCOPE = null;
}
// Drunk: with a small chance an event-start scene picks a random available non-Decline choice for you, and says so. (Chained scenes never do.)
const isDecline = ch => ch.decline || /^(Decline|Leave|Walk on|Walk away|Ignore|Refuse|Look away)\b/i.test(ch.text);
function drunkAutoChoice() {
  if (!hasStatus("drunk") || state.mode !== "scene" || rand() >= STATUSES.drunk.autoChoice) return;
  const all = allChoices(sceneDef(state.scene.id, state.scene.v)), ok = all.map((c, i) => ({ c, i })).filter(x => !isDecline(x.c) && choiceGate(x.c).ok);
  if (!ok.length) return;
  const pick = ok[randInt(ok.length)]; log(`*You are drunk, and the choice makes itself: "${pick.c.text}".*`); chooseScene(pick.i);
}
const choiceShown = c => !choiceGate(c).hidden;   // see choiceGate (body.js): cond + ifUnmet "show" | "hide"
function sceneChoices() {
  if (!state.scene) return [];
  const s = sceneDef(state.scene.id, state.scene.v);
  return allChoices(s).map((c, i) => ({ c, i })).filter(x => choiceShown(x.c)).map(({ c, i }) => ({ i, text: prose(c.text) + costTag(c), ok: choiceGate(c).ok, why: choiceGate(c).why || "Not available.", corr: (c.fx || []).concat(c.pass ? c.pass.fx || [] : [], c.fail ? c.fail.fx || [] : []).filter(f => f.k === "corr").reduce((s, f) => s + f.n, 0),
    check: c.check ? { stat: c.check.stat, dc: c.check.dc, label: STAT_NAMES[c.check.stat], pct: Math.round(checkChance(c.check.stat, c.check.dc) * 100) } : null, h: c.h || 0 }));
}
function allChoices(s) {   // static choices + generated ones (gen: "curseRemoval" lists each curse you carry; game: <id> lists that table's stakes)
  const out = [];
  if (s.gen === "board") { const p = posterText();   // the notice board: the Crown poster (if there is a bounty), then today's unread rumours
    if (p) out.push({ text: US.boardPoster, fx: [{ k: "poster" }], next: state.scene.id });
    boardRumours().forEach(id => out.push({ text: (RUMOURS[id].title || "Read a notice"), fx: [{ k: "rumour", id }], next: state.scene.id })); }
  if (s.game && GAMES[s.game]) GAMES[s.game].stakes.forEach(st => out.push(betChoice(GAMES[s.game], st)));
  if (s.gen === "bounties") { const p = posterText();   // the bounty board: the Crown poster on you (if any), the open contracts, then your own
    if (p) out.push({ text: US.boardPoster, fx: [{ k: "poster" }], next: state.scene.id });
    bountyBoardIds().forEach(id => out.push({ text: US.bountyBoardLine(bountyTitle(id), (bountyDef(id) || {}).reward || 0), fx: [{ k: "bountyCur", id }], next: "bounty_offer" }));
    bountyActive().forEach(id => out.push({ text: US.bountyActiveLine(bountyTitle(id)), fx: [{ k: "bountyCur", id }], next: "bounty_offer" })); }
  if (s.gen === "curseRemoval") state.player.curses.forEach(id => { if (CURSES[id].noRemove) return; const D = CURSES[id].dispel, cost = CURSES[id].removeCost || 12;
    if (D) out.push({ text: `Break the ${id} hex (${D.coin} coin and ${ITEMS[D.item].name})`, cond: { allOf: [{ coinGte: D.coin }, { item: D.item }] }, why: D.why, fx: [{ k: "coin", n: -D.coin }, { k: "item", id: D.item, n: -1 }, { k: "dispelHex", curse: id }] });
    else out.push({ text: `Lift ${id} (${cost} coin)`, cond: { coinGte: cost }, why: `You need ${cost} coin.`, fx: [{ k: "coin", n: -cost }, { k: "uncurse", id }] }); });
  if (s.gen === "curseRemoval") state.player.kinks.filter(id => !(state.player.hex && state.player.hex.kinkLocked === id)).forEach(id => { const cost = KINK_REMOVE_COST;
    out.push({ text: `Lift ${KINKS[id].name} (${cost} coin)`, cond: { coinGte: cost }, why: `You need ${cost} coin.`, fx: [{ k: "coin", n: -cost }, { k: "unkink", id }] }); });
  if (s.gen === "curseRemoval") cleansable(state.player).forEach(inst => { const lk = lockedBy(state.player, inst), cost = CARD_CLEANSE_COST;
    out.push({ text: `Cleanse ${inst.id} (${cost} coin)`, cond: lk ? { anyOf: [] } : { coinGte: cost }, why: lk ? `The ${lk} holds it.` : `You need ${cost} coin.`, fx: [{ k: "coin", n: -cost }, { k: "cleanseCard", u: inst.u }] }); });
  if (s.gen === "gearSkills") (state.player.gear || []).forEach(g => { const P = ITEMS[g.id].equip.pool || [], cost = GEAR_SKILL_COST;
    P.filter(sk => sk !== g.skill).forEach(sk => out.push({ text: `${ITEMS[g.id].name}: ${sk} (${cost} coin)`, cond: { coinGte: cost }, why: `You need ${cost} coin.`, fx: [{ k: "coin", n: -cost }, { k: "gearSkill", u: g.u, skill: sk }] })); });
  if (s.gen === "dailyVial" && TONIC_VIALS.length) {
    const vid = TONIC_VIALS[Math.max(0, (state.day || 1) - 1) % TONIC_VIALS.length];
    if (ITEMS[vid]) out.push({ text: US.dailyVial(ITEMS[vid].name, TONIC_VIAL_COST), next: "svc_tonics", cond: { coinGte: TONIC_VIAL_COST }, why: `You need ${TONIC_VIAL_COST} coin.`, fx: [{ k: "coin", n: -TONIC_VIAL_COST }, { k: "item", id: vid }] });
  }
  return out.concat(withExtraChoices(s, sellChoices(s)));   // sellChoices: src/trade.js (a vendor's sell field, the gen: "sell" list)
}
// FS.sceneChoice additions: before the last bare "leave" choice (no cond / fx / next), else after the static ones. `s` comes from sceneDef (s._id).
function withExtraChoices(s, more) {
  const base = (s.choices || []).slice(), X = ((s._id && SCENE_CHOICES[s._id]) || []).concat(more || []);
  if (!X || !X.length) return base;
  const last = base[base.length - 1], bare = last && !last.cond && !last.fx && !last.next && !last.gates;
  return bare ? base.slice(0, -1).concat(X, [last]) : base.concat(X);
}
const extraChoicesShown = sceneId => (SCENE_CHOICES[sceneId] || []).some(ch => choiceShown(ch) && choiceGate(ch).ok);   // cond: { extraChoices: sceneId }
function chooseScene(i) {
  if (state.mode !== "scene" || !state.scene) return false;
  const sc = sceneScope(state.scene.id); if (sc) SCOPE = sc;
  try { return chooseScene0(i); } finally { if (state.mode !== "scene") SCOPE = null; }
}
function chooseScene0(i) {
  const sid = state.scene.id, sv = state.scene.v, s = sceneDef(sid, sv), ch = allChoices(s)[i];
  if (!ch || !choiceGate(ch).ok) return false;
  state.scene = null; state.mode = "explore";
  if (ch.h) advance(ch.h);
  if (ch.check) {
    const r = rollCheck(ch.check.stat, ch.check.dc), br = r.pass ? ch.pass : ch.fail;
    log(`*${STAT_NAMES[ch.check.stat]} check (DC ${ch.check.dc}): rolled ${r.roll} + ${statOf(state.player, ch.check.stat)} = ${r.total}. ${r.pass ? "Success" : "Failure"}.*`);
    if (r.pass && (br && br.xp || ch.xp)) gainXpOnce(sid + ":" + i + ":pass", (br && br.xp) || ch.xp);   // xp on a check: paid on success, once
    if (br) { const bn = nextScene(br.next); if (br.text) log(prose(br.text)); applyFx(br.fx || [], "choice"); if (br.roll && state.mode !== "end") rollOutcome(br.roll);   // a check branch may roll an outcome list too
      if (bn && state.mode !== "combat" && state.mode !== "end") runScene(bn, null, true); }
    return true;
  }
  if (ch.bet) { playBet(ch, sid); return true; }
  const cn = nextScene(ch.next);   // branch lists are decided as you choose, before the fx change anything
  applyFx(ch.fx || [], "choice");
  if (ch.xp) gainXpOnce(sid + ":" + i, ch.xp);   // xp: N on a choice: one-time XP for the run
  if (ch.roll && state.mode !== "end") rollOutcome(ch.roll);
  if (cn && state.mode !== "combat" && state.mode !== "end") { if (cn === sid && !ch.check) { state.mode = "scene"; state.scene = { id: sid, v: sv }; } else runScene(cn, null, true); }   // a choice that points back at its own scene (a shop) keeps it open without repeating its text
  return true;
}
// A hidden weighted roll on a choice: ch.roll = [{ id, w, cond, unique, reason, text, fx, next }]. Uses the seeded RNG. Outcomes whose cond fails (or a unique one already fired) are left out and the
// rest renormalise. The odds and the result are logged in dev mode only. state.devRoll (the #dev=roll:<id> hook) forces an outcome and ignores conds.
function rollOutcome(list) {
  const ok = list.filter(o => !(o.unique && state.flags["rolled_" + o.id]) && checkCond(o.cond)), total = ok.reduce((s, o) => s + o.w, 0);
  let pick = state.devRoll && list.find(o => o.id === state.devRoll); state.devRoll = null;
  if (!pick) { let r = rand() * total; pick = ok.find(o => (r -= o.w) < 0) || ok[ok.length - 1]; }
  if (!pick) return;
  if (devMode()) log(`*(dev) roll: ${pick.id}. Odds: ${ok.map(o => `${o.id} ${Math.round(100 * o.w / total)}%`).join(", ")}.*`);
  if (pick.unique) state.flags["rolled_" + pick.id] = true;
  const pn = nextScene(pick.next);
  if (pick.text) log(prose(pick.text));
  applyFx(pick.fx || [], "choice");
  if (pick.xp) gainXpOnce("roll:" + pick.id, pick.xp);   // xp: N on an outcome: one-time XP
  if (pn && state.mode !== "combat" && state.mode !== "end") runScene(pn, null, true);
}
// ---- Gambling (Phase C). A scene with game: "<id>" lists that table's stakes (content/games/*.js) as choices; each carries bet: { game, stake }.
// Chance = the stake's (or table's) base + (stat - BET_STAT_MID) x statPer + streak x wins in a row (capped at 3), kept between BET_MIN and BET_MAX. The choice shows the odds in WORDS only.
// A coin stake wins pay x its coin (net coin x (pay - 1)) or loses it; win / lose carry { text, fx, next }. After a bet you stay at the table (the same scene) unless an outcome says next.
const oddsWords = c => (ODDS_WORDS.find(o => c < o[0]) || ODDS_WORDS[ODDS_WORDS.length - 1])[1];
function betChance(g, st) {
  let c = st.chance != null ? st.chance : g.chance;
  if (g.stat) c += (statOf(state.player, g.stat) - BET_STAT_MID) * (g.statPer || BET_STAT_PER);
  if (g.streak) c += Math.min(3, state.flags["streak_" + g.id] || 0) * g.streak;
  return clamp(c, BET_MIN, BET_MAX);
}
function betChoice(g, st) {
  const cond = { allOf: [st.cond || {}].concat(st.coin ? [{ coinGte: st.coin }] : [], st.needDebtLt ? [{ debtLt: st.needDebtLt }] : []) };
  return { text: `${st.text} (${oddsWords(betChance(g, st))})`, cond, why: st.why || (st.coin ? `You need ${st.coin} coin.` : "You can't put that up."), bet: { game: g.id, stake: st.id }, h: st.h || g.h || 1 };
}
function playBet(ch, sid) {
  const g = GAMES[ch.bet.game], st = g.stakes.find(x => x.id === ch.bet.stake), won = rand() < betChance(g, st), O = (won ? st.win : st.lose) || {};
  const k = "streak_" + g.id; state.flags[k] = won ? (state.flags[k] || 0) + 1 : 0;
  if (st.coin) state.player.coin = Math.max(0, state.player.coin + (won ? st.coin * ((st.pay || 2) - 1) : -st.coin));
  log(prose(O.text || (won ? g.win : g.lose) || ""));
  applyFx(O.fx || [], "choice");
  const pn = nextScene(O.next);
  if (state.mode === "combat" || state.mode === "end") return;
  runScene(pn || g.again || sid, null, true);
}
const coinGain = n => Math.max(1, Math.round(n * COIN_GAIN.mult * (1 - COIN_GAIN.spread + 2 * COIN_GAIN.spread * rand())));
function applyFx(list, src) {
  list.forEach(f => {
    if (state.mode === "end") return;
    const p = state.player;
    if (f.cond && !checkCond(f.cond, p)) return;
    switch (f.k) {
      case "corr":
        if (src !== "choice") throw new Error("Corruption fx is only allowed inside a player choice (scene fx source: " + src + ")");
        gainCorruption(f.n, "choice"); break;
      case "cleanse": cleanse(f.n); break;
      case "mental": addMental(f.n); break;
      case "levelPick": levelPick(p, f.s); break;
      case "levelDrain": levelDrain(p, f.n || 1); break;
      case "lust": if (f.npc) { npcChange(npcOf(f.npc), "lust", f.n); break; }   // npc: true (the scene's NPC) or an id: that NPC's lust track
        addLust(p, f.n > 0 && f.lib ? Math.round(f.n + p.libido / LIB_SCENE_DIV) : f.n); if (f.n <= -CLIMAX_SCENE_DROP && src !== "curse") onClimax(p, "scene"); break;   // lib:true = CoC "base + lib/10"; a big drop is a climax
      case "affection": npcChange(npcOf(f.npc), "affection", f.n); break;
      case "npcFlag": { const n = npcOf(f.npc); if (n && npcDef(n)) { if (f.off) delete npcRec(n).flags[f.f]; else npcRec(n).flags[f.f] = true; } break; }
      case "npcPro": { const n = npcOf(f.npc); if (n && npcDef(n)) npcRec(n).pro = f.pro || null; break; }   // pro: null goes back to the default / the body
      case "npcAway": { const n = npcOf(f.npc); if (n && npcDef(n)) npcRec(n).awayUntil = state.clock + 24 * (f.days || 1); break; }
      case "talk": startTalk(f.npc, f.conv, true); break;
      case "libido": addLibido(f.n); break;
      case "kink": addKink(f.id === "random" ? randomKink() : f.id); break;
      case "unkink": removeKink(f.id); break;
      case "record": state.identity.eventAs = f.art ? f.art : null; log(f.art ? "*Your record changes to match.*" : "*Your record goes back to what it was.*"); break;
      case "hp": p.hp = clamp(p.hp + f.n, 1, derive(p).maxHp); break;
      case "healFull": p.hp = derive(p).maxHp; break;
      case "coin": {   // flag: the amount is the number stored in that flag (a rolled price); pay: true takes it from you, exact
        const n = f.flag ? (+state.flags[f.flag] || 0) * (f.pay ? -1 : 1) : f.n;
        p.coin = Math.max(0, p.coin + (n > 0 && !f.exact && !f.flag ? coinGain(n) : n)); break; }
      case "dealRoll": {   // { k: "dealRoll", pool: [{ id, w }], price: [lo, hi], sell: [lo, hi], priceFlag, itemFlag }
        // Rolls a shady deal: one pool item, an asking price, and a resale price (stored as that item's value for this run, since merchants pay value x SELL_RATE).
        const it = weightedPick(f.pool.filter(x => ITEMS[x.id])), between = r => r[0] + randInt(r[1] - r[0] + 1);
        state.flags[f.itemFlag || "deal_item"] = it.id; state.flags[f.priceFlag || "deal_price"] = between(f.price);
        state.itemValues = state.itemValues || {}; state.itemValues[it.id] = between(f.sell) * 2; break; }
      case "dealRead": {   // { k: "dealRead", f, itemFlag, priceFlag }: stores "good" if a merchant would pay more than the asking price for the rolled item, else "bad"
        const id = state.flags[f.itemFlag || "deal_item"]; state.flags[f.f] = sellPrice(null, id) > (+state.flags[f.priceFlag || "deal_price"] || 0) ? "good" : "bad"; break; }
      case "dealBuy": {   // { k: "dealBuy", itemFlag }: gives the item this deal rolled
        const id = state.flags[f.itemFlag || "deal_item"]; if (ITEMS[id]) { p.items[id] = (p.items[id] || 0) + 1; log("*Gained: " + ITEMS[id].name + ".*"); } break; }
      case "dealCut": state.flags[f.flag] = Math.max(1, Math.round((+state.flags[f.flag] || 0) * (1 - f.pct))); break;   // { k: "dealCut", flag, pct }: a haggle lowers a stored price   // gains are randomised (COIN_GAIN); exact: true keeps a fixed sum
      case "stat": addStat(f.s, f.n); break;
      case "cap": addCap(f.s, f.n); break;   // fx { k: "cap", s: stat | "lust" | "libido", n }: moves that cap for good (the body's base cap)
      case "time": advance(f.n); break;
      case "pressure": applyPressure(f.form, f.n); break;   // TF pressure toward a form / variant / goal id (src/goals.js)
      case "item": if (ITEMS[f.id].equip) { const n = f.n == null ? 1 : f.n;   // gear: each copy is its own instance with a fresh card; losing one drops an unequipped copy (it keeps its state wherever it goes)
          for (let k = 0; k < n; k++) addGear(p, f.id);
          for (let k = 0; k < -n; k++) { const i = (p.gear || []).findIndex(g => g.id === f.id && !g.on); if (i >= 0) p.gear.splice(i, 1); }
          log(n > 0 ? `*Gained: ${ITEMS[f.id].name}.*` : `*Gave up: ${ITEMS[f.id].name}.*`); break; }
        { const n = f.n == null ? 1 : f.n; p.items[f.id] = Math.max(0, (p.items[f.id] || 0) + n); log(n > 0 ? `*Gained: ${ITEMS[f.id].name}.*` : `*Used: ${ITEMS[f.id].name}.*`); break; }
      case "status": addStatus(f.id); break;
      case "clearDrain": clearDrainStatuses(); break;
      case "stretch": if (!f.unless || !derive(p).tags.has(f.unless)) { if (f.hole) stretchHole(p, f.hole, f.n || 1); else stretchRear(p, f.n || 1); } break;   // fx { k: "stretch", n, hole: "vag" | "ass" | "mouth" } also raises that hole's capacity for good (STRETCH_STEP per n) and gapes it for a while; with no hole it is the old temporary rear stretch   // a sex scene that stretches your rear: looseness +n steps (it recovers with time); unless: a tag that means the scene used something else
      case "pro": setPro(p, f.pro, f.text ? prose(f.text) : ""); break;   // a TF or curse that changes your pronouns (logged)
      case "sizeThief": sizeThief(); break;
      case "returnInches": returnInches(); break;
      case "setGenitals": setGenitalsSet(f.set, f.sex); break;
      case "hexGenitals": hexGenitals(f); break;
      case "dispelHex": dispelHex(f.curse); break;
      case "grow": growBody(p, f.what, f.n, false, f.which); break;
      case "color": setColor(p, f.what, f.value || pickOne(f.pick)); break;   // fx { k: "color", what: skin|fur|hair|eyes|cock, value | pick: [...] }
      case "depth": { const D = delveHere(); if (D) { state.depth = Math.max(0, Math.min(D.max, Math.round(f.set != null ? f.set : (state.depth || 0) + (f.n || 0)))); if (state.delveStep) state.delveStep.moved = true; } break; }   // { k: "depth", n: delta } | { k: "depth", set: N }: shortcuts, being dragged deeper; an event that moves depth itself is not also auto-advanced
      case "discover": discover(f.area, f.island); break;   // fx { k: "discover", area, island? }: a landmark becomes known (and walkable)
      case "rumour": readRumour(f.id); break;
      case "poster": log(posterText() || US.boardEmpty); break;
      case "debt": { state.debt = Math.max(0, (state.debt || 0) + f.n); log(`*${state.debt ? US.debtNow(state.debt) : US.debtClear}*`); break; }   // fx { k: "debt", n }: what you owe Nuki (cond debtGte / debtLt)
      case "capacity": growHole(p, f.hole, f.n == null ? 1 : f.n); break;   // fx { k: "capacity", hole: "vag" | "ass" | "mouth", n }: the hole's permanent capacity +n steps (negative tightens), clamped
      case "curse": addCurse(f.pool || f.id); break;
      case "learn": if (learnCard(p, f.card)) log(`*New card: ${f.card}.*`); break;   // a card written into your deck for good (keepOnSwap cards stay with you in a swap)
      case "deckRoll": deckRoll(p, f.chance == null ? MUT_TICK : f.chance, null, f.why ? prose(f.why) : US.deckWhy.event); break;   // an event's mutation roll: each mutable card rolls `chance`
      case "cleanseCard": cleanseCard(p, f.u); break;
      case "deckFrom": deckFrom(p, f.enemy, f.n || 1); break;
      case "applyKit": applyKit(p, f.id, !!f.instant); break;   // an enemy's kit (its moves) into your deck: one card, or all at once (a forced respec)   // n deck cards turn into that enemy's own cards (the pig hex takes your moveset to his)
      case "climax": onClimax(p, "scene"); break;   // a scene where you climax without spending Lust (a Lust drop of CLIMAX_SCENE_DROP+ already counts)
      case "xp": if (f.key) gainXpOnce("fx:" + f.key, f.n, f.why); else gainXp(p, f.n, "fx", f.why); break;   // fx { k: "xp", n, key?, why? }: key = paid once per run; why = the muted reason shown
      case "tamFund": giveTamFund(f.n); break;
      case "income": setIncome(f.id, f.perDay, f.src); break;   // a named income stream: perDay coin a day, for good (src: who pays, shown in the log)
      case "incomeSet": if (state.income && state.income[f.id]) setIncome(f.id, f.perDay); break;
      case "incomeStop": stopIncome(f.id); break;   // give coin to Tam's fund (n or "rest")
      case "rep": state.rep = state.rep || {}; state.rep[f.f] = clamp((state.rep[f.f] || 0) + f.n, -100, 100); break;   // faction reputation (FACTIONS); quiet for now
      case "recruit": state.crew = state.crew || []; if (NPCS[f.npc] && !state.crew.includes(f.npc)) { state.crew.push(f.npc); log(`*${US.joinsCrew(npcName(f.npc))}*`); } break;   // crew groundwork: a list, nothing uses it yet   // XP straight away (quests: the hook for later)
      case "gearSkill": setGearSkill(p, f.u, f.skill); break;
      case "uncurse": removeCurse(f.id); break;
      case "uncurseAll": p.curses = p.curses.filter(curseLocked); p.kinks = p.kinks.filter(k => p.hex && p.hex.kinkLocked === k); log("*Every curse and kink that can be lifted is lifted.*"); break;
      case "bounty": addBounty(f.f, f.n, f.x); break;   // { f: faction (default crown), n: coin to add, x: multiply }
      case "clearBounty": clearBounty(f.f); break;      // { f } one faction, or all
      case "payBounty": { const n = bountyOf(f.f || "crown"); if (state.player.coin >= n) { state.player.coin -= n; clearBounty(f.f || "crown"); } break; }
      case "sentence": startSentence(f.kind, f.h, { release: f.release }); break;   // { kind, h, release }
      case "escapeSentence": escapeSentence(); break;
      case "prison": goToPrison(); break;
      case "stocksSwap": stocksSwap(); break;
      case "correctName": { const n = f.npc || (state.talk && state.talk.npc), d = NPCS[n]; if (!d) break; const ok = !d.stubbornName;   // "It's [truename]": this NPC uses your true name (unless stubborn)
        npcRec(n).nameFix = { as: perceivedName(state.player), ok }; log(npcLabel(n) + ": " + prose(ok ? d.nameFixedSay || US.nameFixed : d.nameStubbornSay || US.nameStubborn)); break; }
      case "stocksReport": { const cv = stocksPrisoner(); if (cv) state.flags["stocks_reported_" + cv] = true; stocksEndStint(); break; }   // flag stocks_reported_<npc>
      case "stocksDecline": stocksEndStint(); break;
      case "unlockNpc": unlockNpc(f.id); break;   // they join the sidebar
      case "learnName": learnNpcName(npcOf(f.npc != null ? f.npc : f.id)); break;   // { k: "learnName", npc }: show their real name from now on
      case "loseNpc": loseNpc(f.id); break;   // gone for this run
      case "shipReport": if (state.flags.ship_stolen && !state.shipRecoverAt) state.shipRecoverAt = state.clock + 24 * SHIP_RECOVER_DAYS; break;   // the harbour office will bring your ship in
      case "bred": bodyBred(p); break;   // a breeder body (Trixie trait bred): softens the libido; sometimes it takes
      case "stripClothes": stripOne(p, f.slot || null, f.text); break;   // shed a worn item (slot optional) back into the pack   // leaving them be: no more stocks card this stint
      case "trait": { const p = state.player, T = TRAITS[f.id]; p.traits = p.traits || []; if (T && !p.traits.includes(f.id)) { p.traits.push(f.id); if (T.tf) log("*" + prose(T.tf, { c: p }) + "*"); } break; }
      case "untrait": { const p = state.player, T = TRAITS[f.id]; if (T && (p.traits || []).includes(f.id)) { if (T.untf) log("*" + prose(T.untf, { c: p }) + "*"); p.traits = p.traits.filter(t => t !== f.id); } else p.traits = (p.traits || []).filter(t => t !== f.id); break; }
      case "flag": state.flags[f.f] = f.v === undefined ? true : f.v; break;   // v: store a value instead of true ([if flag:<f>:<v>])
      case "flagPart": state.flags[f.f] = !f.slot || f.slot === "genitals" ? primaryOrganRef(state.player) : partOf(state.player, f.slot); break;   // genitals: "cock:<type>" / "pussy:<type>"   // remember which part you have now (before a TF takes it)
      case "unlock": if (!state.flags[f.f]) { const cost = src === "choice" ? (f.cost != null ? f.cost : UNLOCK_COST[f.island] || 0) : 0; if (cost) { p.coin = Math.max(0, p.coin - cost); log(`*-${cost} coin.*`); } state.flags[f.f] = true; log(`*${US.unlockSail(ISLANDS[f.island].name)}*`); firstXp(f.f, "destination"); } break;   // discovering an island (its lock cond is this flag)
      case "unflag": delete state.flags[f.f]; break;
      case "rollFlag": if (rand() < f.chance) state.flags[f.f] = true; else delete state.flags[f.f]; break;   // set the flag with this chance, else clear it (used to roll an offer when a scene opens)
      case "tf": if (f.goal) runGoal(p, f.goal, { bonus: f.n || 0 }); else if (f.form === "random") randomForm(p, f.n); else transformToward(p, f.form, f.n); break;   // { goal, n }: a goal in item mode (n = bonus changes); { form, n }: n changes toward a form / variant (pick mode)
      case "randomTf": randomTf(p, f); break;   // { k: "randomTf", pool?, count? }: src/tfrandom.js
      case "sellAt": state.sellAt = f.scene; break;   // the vendor whose sell list is open (src/trade.js)
      case "sell": sellItem(f.id); break;
      case "hunter": hunterFx(f); break;   // { k: "hunter", act: "fight" | "pay" | "bluff" | "gone" }: the bounty hunter on your trail (src/bounty.js)
      case "organ": organFx(p, f); break;   // { k: "organ", op: add | remove | type, what: cock | pussy | balls | breasts, type, which, ... } (src/anatomy.js)
      case "cowgirl": cowgirlTf(p, f.n || 1); break;   // LEGACY alias of { k: "tf", form: "cowgirl", n } (the cowgirl goal, content/goals/cowgirl.js; src/goals.js)
      case "tfPart": transformPart(p, f.slot, f.id); break;
      case "swap": doSwap(f.by, { kinks: !!f.kinks, named: !!f.named, npc: f.npc, scenario: f.scenario, mindTaken: f.mindTaken }); break;   // { k:"swap", npc, scenario, named } an NPC's body (stocksSwap style); { by } an imp-style foe
      case "nights": { state.nights = state.nights || {}; const r = state.nights[f.id] = state.nights[f.id] || { n: 0, goal: null }; if (f.to != null) r.n = f.to; else r.n += f.add == null ? 1 : f.add; break; }   // { k:"nights", id, add (default 1) | to }
      case "nightsRoll": { state.nights = state.nights || {}; const r = state.nights[f.id] = state.nights[f.id] || { n: 0, goal: null }; r.goal = f.min + randInt(f.max - f.min + 1); break; }   // { k:"nightsRoll", id, min, max }: a hidden goal, read by cond { nightsDone: id }
      case "pregnant": { const th = f.scenario ? state.thieves[f.scenario] : null; if (f.scenario && !th) break; setPregnant(th ? th.rec : state.player, f.kind, f.by, f.hours); break; }   // { k:"pregnant", kind: "live"|"eggs"|"none", by, scenario? }: the body you wear now (or that thief's)
      case "bountyCur": state.bountyCur = f.id; break;   // { k:"bountyCur", id }: the contract the next scene talks about ([btarget] [breward] [bposter] [blead])
      case "bountyAccept": bountyAccept(f.id); break;   // { k:"bountyAccept", id? } (id: the current contract)
      case "bountyComplete": bountyComplete(f.outcome, f.id); break;   // { k:"bountyComplete", outcome: "turnin" | "bribe" | "release", id? }
      case "bountyAbandon": bountyAbandon(f.id); break;
      case "bountyFight": bountyFight(f.id); break;   // from a talk scene: draw on them (starts the fight)
      case "swapBack": doSwapBack(f.scenario, f.text); break;
      case "copyBody": copyBody(f); break;   // { foe | npc | variant | enemy, name, pronouns }: src/swap.js
      case "moveTo": moveTo(f.loc); break;
      case "roll": rollOutcome(f.list); break;   // a hidden weighted roll from inside fx (the bull's loss pool): same list format as a choice's roll
      case "rename": { const pool = (f.names || []).filter(n => n !== p.name), n = pool.length ? pool[randInt(pool.length)] : null;   // the original name stays in state.identity.orig
        if (n) { setCurrentRecord({ name: n }); log(`*${f.text ? prose(f.text).replace("[newname]", n) : "Your name is " + n + " now."}*`); } break; }
      case "badEnd": state.endMore = false; if (settings.noBadEnds) { log("*(Bad ends are disabled in your content settings: something drags you back from the edge.)*"); break; }
        badEnd(f.id); break;   // src/player.js: the rescue, or the end
      case "board": state.aboard = true; state.hand = null; break;
      case "combat":
        startCombat(f.enemy, { hunt: !!f.hunt, lead: true, noFlee: !!f.unfleeable }); break;
      case "plan":
        setPlan(p, f.to, f.hours || f.for || f.duration); break;   // { k: "plan", to: "feral"|"biped"|"taur"|"naga", hours? }: a normal TF fx; optional duration, nothing depends on it
    }
  });
}
