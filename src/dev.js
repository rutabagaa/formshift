// ======================================================================
// DEV TOOLS: the dev launcher panel and the #dev=... URL hooks. Only functions and FS.dev live here (the boot block is in boot.js).
// Open the launcher: Settings > Dev mode, then the Debug button > "Dev launcher", or load the file with #dev=launcher.
// URL hooks (commands joined with &, arguments with :):
//   #dev=fight:orc            fight any enemy (id, or its name with underscores: orc_brute)
//   #dev=island:tsuzumi:swamp jump to an island (and an area, or "ship")      #dev=area:underbridge
//   #dev=event:t_shrine       start any event (land events jump to their island first)      #dev=scene:lose_fennec
//   #dev=form:otter           whole-body form      #dev=part:tail:otter   one part (slot:part id)
//   #dev=set:lust=70,libido=40,corr=30,mental=60,coin=99,hp=20,might=8,day=3,hour=14   set numbers
//   #dev=roll:cursed&choose:0   force the next hidden roll (event:p_gloryhole&roll:cursed&choose:0; ids: normal normal_coin size_thief canine equine cursed; c_drink: grog cider seawater dud corvid)
//   #dev=unlock (every island found)   #dev=status:drunk   itemcards (every carried item becomes a card: #dev=item:grog_bottle:2&itemcards&fight:orc)   look:pack
//   #dev=event:p_gloryhole&roll:cursed&choose:0   force the next hidden roll, then pick choice 0 (gloryhole ids: normal normal_coin size_thief canine equine cursed; c_drink: grog cider seawater dud corvid)
//   #dev=status:drunk
//   #dev=kink:footpaws  unkink:footpaws  curse:Rut  uncurse:Rut  item:sea_charm  advance:6  ambush:imp  ship  launcher
//   #dev=look:body|measure|records|pack   lookenemy:fennec   (an enemy with variants takes one: fight:imp:smooth, lookenemy:imp:hooved)
//   e.g. #dev=island:perryn:underbridge&set:lust=60,libido=30&kink:footpaws&fight:fennec
// Older preset names still work: creation hand ambush combat look lookmeasure lookrecords ship kink lookenemy.
// ======================================================================
function devSlug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""); }
function devFind(table, key, what, nameOf) {   // exact id, then case-insensitive id, then the slug of the display name, then a unique id prefix
  const ids = Object.keys(table); key = String(key == null ? "" : key);
  let hit = ids.find(i => i === key) || ids.find(i => i.toLowerCase() === key.toLowerCase()) || ids.find(i => nameOf && devSlug(nameOf(table[i])) === devSlug(key));
  if (!hit) { const pre = ids.filter(i => i.toLowerCase().startsWith(key.toLowerCase())); if (key && pre.length === 1) hit = pre[0]; }
  if (!hit) throw new Error(`unknown ${what} "${key}". Known: ${ids.join(", ")}`);
  return hit;
}
function devReset() { state.combat = null; state.scene = null; state.hand = null; state.voyage = null; state.mode = "explore"; state.noAmbush = false; }
function devJump(island, area) {
  island = devFind(ISLANDS, island, "island", I => I.name); devReset(); moveTo(island);
  { const L = ISLANDS[island].lock; if (L && L.cond && L.cond.flag) state.flags[L.cond.flag] = true; }   // jumping to a locked island discovers it
  if (area === "ship") { boardShip(); return; }
  if (area) { state.area = devFind(ISLANDS[island].areas, area, "area of " + island, A => A.name); }
}
function devArea(area) {
  if (!state.loc) throw new Error("not on an island");
  devReset(); state.area = devFind(ISLANDS[state.loc].areas, area, "area of " + state.loc, A => A.name);
}
function devEvent(id) {
  id = devFind(EVENTS, id, "event", E => E.title); const ev = EVENTS[id]; devReset();
  if (ev.at === "sea") {   // a voyage between the route's islands (or Perryn and St Angus)
    const r = ev.route || [], from = r[0] || "perryn", dest = r[1] || (from === "perryn" ? "stangus" : "perryn");
    state.aboard = true; state.loc = null; state.voyage = { from, dest, rest: 2, stage: 1 };
  } else if (ev.at && (![].concat(ev.at).includes(state.loc) || (ev.area && state.area !== ev.area))) { devJump([].concat(ev.at)[0], ev.area); }
  runScene("ev_" + id);
}
function devScene(id) { id = devFind(SCENES, id, "scene"); devReset(); runScene(id); }
function devFight(id, variant) { id = devFind(ENEMIES, id, "enemy", E => E.name); devReset(); startCombat(id, variant ? { body: makeFoeBody(id, variant) } : null); }   // variant: e.g. fight:imp:smooth
function devAmbushHand(id, variant) { id = devFind(ENEMIES, id, "enemy", E => E.name); devReset(); if (!state.loc) devJump(START_ISLAND); debugAmbush(id, variant); }
function debugAmbush(enemy, variant) {
  const list = ((state.voyage ? SEA : ISLANDS[state.loc].areas[state.area]).ambush || { list: [] }).list, hit = list.find(x => x.enemy === enemy);
  state.hand = { kind: "ambush", enemy, body: makeAmbushBody(enemy, variant), escape: hit && hit.escape && checkCond(hit.escape.cond) ? hit.escape : null };
}
function devForm(id) {
  id = devFind(FORMS, id, "form", F => F.name); const p = state.player, f = FORMS[id];
  Object.keys(f.parts).forEach(s => setPart(p, s, f.parts[s])); setPart(p, "torso", f.build);
  if (f.height) { p.height = f.height; delete p.sizeCat; }
  const fr = f.frame || {}; p.body.hips = fr.hips != null ? fr.hips : TF_SIZE_FRAME_DEFAULT.hips; p.body.ass = fr.ass != null ? fr.ass : TF_SIZE_FRAME_DEFAULT.ass;   // and the goal form's hips / ass   // the one-click form also takes the form's height (it used to keep yours)
  cocksOf(p).forEach((k, i) => setCockType(p, i, cockTypeFor(f.species), true)); if (pussyOf(p)) setPussyType(p, pussyTypeFor(f.species), true); log(`*(dev) Body set to ${f.name}.*`);
}
function devPart(slot, id) {
  slot = (slot === "cock" || slot === "pussy") ? slot : devFind(PARTS, slot, "slot"); const p = state.player;
  if (slot === "cock" || slot === "pussy") { id = devFind(ORGANS[slot], id, slot + " type", P => P.name); organFx(p, { k: "organ", op: "type", what: slot, which: "all", type: id }); return; }   // "cock:otter": every cock to that type
  id = devFind(PARTS[slot], id, "part of " + slot, P => P.name); transformPart(p, slot, id);
}
// DEV_SETTERS.mental takes the old Mental scale (70 = no Will strain)
const DEV_SETTERS = { lust: (p, v) => { p.lust = clamp(v, 0, maxLust(p)); }, libido: (p, v) => { p.libido = clamp(v, 0, capOf(p, "libido")); }, corr: (p, v) => { p.corruption = clamp(v, 0, 100); }, corruption: (p, v) => { p.corruption = clamp(v, 0, 100); },
  mental: (p, v) => { p.strain = Math.max(0, (70 - clamp(v, 1, 100)) * MENTAL_TO_WILL); }, coin: (p, v) => { p.coin = Math.max(0, v); }, hp: (p, v) => { p.hp = clamp(v, 1, derive(p).maxHp); } };
function devSet(map) {
  const p = state.player;
  Object.keys(map).forEach(k => {
    const v = +map[k]; if (!Number.isFinite(v)) throw new Error(`set: "${k}" needs a number`);
    if (DEV_SETTERS[k]) DEV_SETTERS[k](p, v);
    else if (STATS.includes(k)) p.stats[k] = Math.max(0, v);
    else if (k === "day") state.clock = (Math.max(1, v) - 1) * 24 + hourNow();
    else if (k === "hour") state.clock = (dayNow() - 1) * 24 + clamp(v, 0, 23);
    else throw new Error(`set: unknown field "${k}" (lust libido corr mental coin hp day hour ${STATS.join(" ")})`);
  });
  if (state.combat) { updateTakeover(); flushTakeoverLog(); }
}
function devKink(id, on) {
  const p = state.player; id = devFind(KINKS, id, "kink", K => K.name); const K = KINKS[id];
  if (!on) { p.kinks = p.kinks.filter(x => x !== id); return; }
  if (K.orient) p.kinks = p.kinks.filter(x => !KINKS[x].orient);
  if (!p.kinks.includes(id)) p.kinks.push(id);
  if (state.combat) { updateTakeover(); flushTakeoverLog(); }
}
function devCurse(id, on) {
  const p = state.player; id = devFind(CURSES, id, "curse");
  if (!on) { p.curses = p.curses.filter(x => x !== id); return; }
  if (!p.curses.includes(id)) p.curses.push(id);
}
function devItem(id, n) { id = devFind(ITEMS, id, "item", I => I.name); const p = state.player; p.items[id] = Math.max(0, (p.items[id] || 0) + (n == null ? 1 : n)); }

function devCommand(cmd) {   // one "name:arg:arg" command
  const [name, ...a] = cmd.split(":"); const need = () => { if (!state || !state.player) throw new Error("no game running"); };
  need();
  switch (name) {
    case "island": return devJump(a[0], a[1]);
    case "area": return devArea(a[0]);
    case "event": return devEvent(a[0]);
    case "scene": return devScene(a[0]);
    case "fight": return devFight(a[0], a[1]);
    case "ambush": return devAmbushHand(a[0], a[1]);
    case "form": return devForm(a[0]);
    case "part": return devPart(a[0], a[1]);
    case "set": { const m = {}; (a.join(":") || "").split(",").filter(Boolean).forEach(kv => { const [k, v] = kv.split("="); m[k.trim()] = v; }); return devSet(m); }
    case "kink": return devKink(a[0], true);
    case "unkink": return devKink(a[0], false);
    case "curse": return devCurse(a[0], true);
    case "uncurse": return devCurse(a[0], false);
    case "item": return devItem(a[0], a[1] == null ? 1 : +a[1]);
    case "advance": return advance(+a[0] || 1);
    case "ship": if (!state.aboard) { if (!state.loc) devJump(START_ISLAND); devReset(); state.area = ISLANDS[state.loc].dock; boardShip(); } return;
    case "roll": need(); state.devRoll = a[0]; return;   // force the next hidden roll to this outcome id (ignores conds)
    case "choose": return chooseScene(+a[0] || 0);        // pick choice N (0-based) of the open scene
    case "status": return addStatus(a[0]);
    case "unlock": Object.keys(ISLANDS).forEach(i => { const L = ISLANDS[i].lock; if (L && L.cond && L.cond.flag) state.flags[L.cond.flag] = true; });
      RANGE_FLAGS.concat(["hull_reinforced", "sea_plane", "nuki_direct", "nuki_task_1", "nuki_task_2"]).forEach(f => { state.flags[f] = true; }); log("*(dev) every island is unlocked.*"); return;   // #dev=unlock
    case "itemcards": state.devItemCards = true; return;   // every item you carry becomes a card in the next fights
    case "launcher": return;   // handled after render
    case "look": case "lookenemy": return;   // handled after render
    default: throw new Error(`unknown dev command "${name}"`);
  }
}
function devPreset(mode) {   // the older fixed screenshot states
  const p = state.player; p.stats.charm = 36; p.stats.grace = 36; p.stats.wit = 30; p.coin = 34;
  if (mode === "hand") { moveTo("tsuzumi"); state.clock = 24 + 19; state.flags.dragon_noticed = true; state.hand = { kind: "events", cards: ["t_floor", "t_show", "t_passage"] }; }
  if (mode === "ambush") { moveTo("perryn"); state.area = "underdock"; state.clock = 24 + 14; debugAmbush("goblin_m"); }
  if (mode === "combat") { moveTo("perryn"); state.area = "underdock"; state.clock = 24 + 20; p.lust = 38; startCombat("imp"); playCard(0); }
  if (mode === "ship") { state.clock = 24 + 17; boardShip(); }
  if (mode === "kink") { moveTo("tsuzumi"); state.area = "swamp"; state.clock = 24 + 20; p.lust = 62; p.libido = 30; p.kinks = ["musk", "fixate_opposite"]; p.stats.charm = 24; startCombat("orc"); }
  if (mode === "lookenemy") { moveTo("perryn"); state.area = "underdock"; state.clock = 24 + 14; debugAmbush("fennec"); }
}
const DEV_PRESETS = ["hand", "ambush", "combat", "ship", "kink", "lookenemy", "look", "lookmeasure", "lookrecords"];
function devBoot(spec) {
  settings.adultOk = true; urlDev = true;
  const cmds = decodeURIComponent(spec || "").split("&").map(s => s.trim()).filter(Boolean);
  if (cmds[0] === "creation") { showCreation(); return; }
  sessionOpts = { seed: 11, name: "Mara", pro: "she", orient: "both", origin: "elf", sex: "f", skipIntro: true }; newGame(sessionOpts);
  const preset = DEV_PRESETS.includes(cmds[0]) ? cmds.shift() : null;
  if (preset) devPreset(preset);
  let after = null;
  cmds.forEach(c => {
    try { devCommand(c); } catch (e) { log(`*(dev) ${c}: ${e.message}*`); if (typeof console !== "undefined") console.error("dev hook:", c, e.message); }
    if (/^(launcher|look|lookenemy)(:|$)/.test(c)) after = c;
  });
  render();
  const mode = preset || "";
  if (mode === "lookenemy") { showFoeLook("fennec", state.hand.body); return; }
  if (/^look/.test(mode)) { showLook({ look: "body", lookmeasure: "measure", lookrecords: "records" }[mode]); return; }
  if (after) {
    const [n, arg, a2] = after.split(":");
    if (n === "launcher") devLauncher();
    else if (n === "look") showLook({ body: "body", measure: "measure", records: "records", pack: "pack" }[arg] || "body");
    else if (n === "lookenemy") { const id = devFind(ENEMIES, arg || (state.combat && state.combat.enemyId), "enemy", E => E.name); showFoeLook(id, a2 ? makeFoeBody(id, a2) : state.hand && state.hand.body || state.combat && state.combat.body || makeAmbushBody(id)); }
  }
}

// ---- the launcher panel (an overlay; every control applies immediately and the game behind it re-renders)
function devLauncher() {
  const p = state.player, opts = (pairs, sel) => pairs.map(([v, l]) => `<option value="${esc(v)}"${v === sel ? " selected" : ""}>${esc(l)}</option>`).join("");
  const islandOpts = opts(Object.keys(ISLANDS).map(i => [i, ISLANDS[i].name]), state.loc);
  const evGroups = {}; Object.keys(EVENTS).forEach(id => { const g = [].concat(EVENTS[id].at || "common")[0]; (evGroups[g] = evGroups[g] || []).push([id, `${EVENTS[id].title} (${id})`]); });
  const eventOpts = Object.keys(evGroups).map(g => `<optgroup label="${esc(g)}">${opts(evGroups[g])}</optgroup>`).join("");
  const partSlots = VISIBLE.slice();
  const num = (id, v, lo, hi) => `<input type="number" id="dv_${id}" value="${Math.round(v * 10) / 10}" min="${lo}" max="${hi}" step="any">`;
  const field = (id, label, v, lo, hi) => `<label class="dvf">${label} ${num(id, v, lo, hi)}</label>`;
  const html = `<style>.dvl fieldset{border:1px solid var(--c-dev-border);border-radius:var(--radius-6px);margin:8px 0;padding:6px 10px}.dvl legend{color:var(--c-dev-accent);font-size:12px;letter-spacing:1px}.dvl select,.dvl input[type=number]{background:var(--c-dev-bg);color:var(--c-dev-fg);border:1px solid var(--c-dev-border);padding:2px 4px;font-size:13px}.dvl input[type=number]{width:64px}#overlay .dvl label.dvf{display:inline-block;margin:2px 8px 2px 0;font-size:12px}#overlay .dvl label.dvc{display:inline-block;margin:2px 10px 2px 0;font-size:12px}.dvl button{font-size:12px;padding:3px 8px}</style>
    <div class="dvl"><h2>Dev launcher</h2><div class="small" id="dvMsg" style="font-family:var(--font-inline)">Ready. Tip: every action here also works as a URL hook, e.g. #dev=fight:orc (see src/dev.js).</div>
    <fieldset><legend>JUMP</legend><select id="dv_island">${islandOpts}</select> <select id="dv_area"></select> <button data-dv="jump">Go</button> <button data-dv="ship">Board ship</button> <button data-dv="sea">Set sail (any)</button></fieldset>
    <fieldset><legend>EVENT / SCENE</legend><select id="dv_event">${eventOpts}</select> <button data-dv="event">Start event</button><br>
      <select id="dv_scene">${opts(Object.keys(SCENES).filter(s => !/^ev_/.test(s)).map(s => [s, s]))}</select> <button data-dv="scene">Run scene</button></fieldset>
    <fieldset><legend>FIGHT</legend><select id="dv_enemy">${opts(Object.keys(ENEMIES).map(e => [e, `${ENEMIES[e].name} (${e})`]))}</select> <button data-dv="fight">Fight</button> <button data-dv="ambush">Ambush hand</button> <button data-dv="lookenemy">Look at foe</button></fieldset>
    <fieldset><legend>TRANSFORM</legend><select id="dv_form">${opts(Object.keys(FORMS).map(f => [f, FORMS[f].name]))}</select> <button data-dv="form">Whole body</button><br>
      <select id="dv_slot">${opts(VISIBLE.concat(["torso", "cock", "pussy"]).map(s => [s, s]))}</select> <select id="dv_part"></select> <button data-dv="part">Apply part</button></fieldset>
    <fieldset><legend>NUMBERS</legend>${field("lust", "Lust", Math.round(p.lust), 0, 100)}${field("libido", "Libido", Math.round(p.libido), 0, 100)}${field("corr", "Corruption", Math.round(p.corruption), 0, 100)}${field("mental", "Mental", Math.round(70 - (p.strain || 0) / MENTAL_TO_WILL), 1, 100)}${field("hp", "HP", Math.round(p.hp), 1, 999)}${field("coin", "Coin", p.coin, 0, 99999)}<br>
      ${STATS.map(s => field("st_" + s, STAT_NAMES[s], p.stats[s], 0, 200)).join("")}<br>${field("day", "Day", dayNow(), 1, 999)}${field("hour", "Hour", hourNow(), 0, 23)} <button data-dv="set">Apply numbers</button> <button data-dv="adv6">+6h</button> <button data-dv="adv1">+1h</button></fieldset>
    <fieldset><legend>KINKS</legend>${Object.keys(KINKS).map(k => `<label class="dvc"><input type="checkbox" data-dvk="${k}"${p.kinks.includes(k) ? " checked" : ""}> ${esc(KINKS[k].name)}</label>`).join("")}</fieldset>
    <fieldset><legend>CURSES</legend>${Object.keys(CURSES).map(c => `<label class="dvc"><input type="checkbox" data-dvc="${esc(c)}"${p.curses.includes(c) ? " checked" : ""}> ${esc(c)}</label>`).join("")}</fieldset>
    <fieldset><legend>ITEMS</legend><select id="dv_item">${opts(Object.keys(ITEMS).map(i => [i, ITEMS[i].name]))}</select> <button data-dv="give">+1</button> <button data-dv="take">-1</button> <span class="small" id="dvItems"></span></fieldset>
    <button id="ovClose">Close</button></div>`;
  overlay(html, () => {
    const msg = t => { $("dvMsg").textContent = t; }, val = id => $("dv_" + id).value;
    const fillAreas = () => { const I = ISLANDS[val("island")]; $("dv_area").innerHTML = opts(Object.keys(I.areas).map(a => [a, I.areas[a].name]), state.loc === val("island") ? state.area : I.dock); };
    const fillParts = () => { const sl = val("slot"), T = ORGANS[sl] || PARTS[sl]; $("dv_part").innerHTML = opts(Object.keys(T).map(i => [i, T[i].name])); };
    const items = () => { $("dvItems").textContent = Object.keys(state.player.items).filter(i => state.player.items[i] > 0).map(i => `${i} x${state.player.items[i]}`).join(", ") || "(none)"; };
    fillAreas(); fillParts(); items(); $("dv_island").onchange = fillAreas; $("dv_slot").onchange = fillParts;
    const run = (label, fn) => { try { fn(); msg("Done: " + label); } catch (e) { msg("Error: " + e.message); } render(); };
    const acts = {
      jump: () => devJump(val("island"), val("area")), ship: () => devCommand("ship"),
      sea: () => { devReset(); if (!state.loc) devJump(START_ISLAND); state.area = ISLANDS[state.loc].dock; boardShip(); const to = Object.keys(ISLANDS).find(i => i !== state.loc); sail(to); },
      event: () => devEvent(val("event")), scene: () => devScene(val("scene")), fight: () => devFight(val("enemy")), ambush: () => devAmbushHand(val("enemy")),
      lookenemy: () => { const id = val("enemy"); closeOverlay(); showFoeLook(id, makeAmbushBody(id)); }, form: () => devForm(val("form")), part: () => devPart(val("slot"), val("part")),
      set: () => { const m = { lust: val("lust"), libido: val("libido"), corr: val("corr"), mental: val("mental"), hp: val("hp"), coin: val("coin"), day: val("day"), hour: val("hour") }; STATS.forEach(s => { m[s] = val("st_" + s); }); devSet(m); },
      adv6: () => advance(6), adv1: () => advance(1), give: () => { devItem(val("item"), 1); items(); }, take: () => { devItem(val("item"), -1); items(); }
    };
    $("overlayBox").querySelectorAll("[data-dv]").forEach(b => { b.onclick = () => run(b.getAttribute("data-dv"), acts[b.getAttribute("data-dv")]); });
    $("overlayBox").querySelectorAll("[data-dvk]").forEach(b => { b.onchange = () => run("kink " + b.getAttribute("data-dvk"), () => devKink(b.getAttribute("data-dvk"), b.checked)); });
    $("overlayBox").querySelectorAll("[data-dvc]").forEach(b => { b.onchange = () => run("curse " + b.getAttribute("data-dvc"), () => devCurse(b.getAttribute("data-dvc"), b.checked)); });
    $("ovClose").onclick = closeOverlay;
  });
}
FS.dev = { devCommand, devBoot, devLauncher, devJump, devEvent, devScene, devFight, devForm, devPart, devSet, devKink, devCurse, devItem };
