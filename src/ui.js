
// ======================================================================
// UI  (DOM glue; the engine never touches the DOM)
// ======================================================================
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// Corruption is rare, and every place it is applied or shown goes through corr(): ONE css class, `.corr`.
// Engine strings may mark spans with {c}...{/c}; bare words (Corruption, corrupt, corrupted, corruption) are caught automatically.
const corr = s => String(s).replace(/\{c\}([\s\S]*?)\{\/c\}/g, '<span class="corr">$1</span>')
  .replace(/(^|[^\w>-])((?:Corruption|corruption|corrupt(?:ed|ion|ing)?))(?![\w-]*<\/span>)/g, (m, a, w) => a + '<span class="corr">' + w + "</span>");
const fmt = s => corr(esc(s)).replace(/\*([^*]+)\*/g, "<em>$1</em>").replace(/\n/g, "<br>");
const plain = s => String(s).replace(/\{\/?c\}/g, "");
let debugOn = false;

function bar(label, v, max, cls) {
  return `<div class="bar"><div class="lbl"><span${cls === "f-corr" ? ' class="corr"' : ""}>${label}</span><span>${v}/${max}</span></div><div class="track"><div class="fill ${cls}" style="width:${clamp(max ? (v / max) * 100 : 0, 0, 100)}%"></div></div></div>`;
}
function renderSheet() {
  const p = state.player, d = derive(p), mods = getMods(p);
  const tags = [...d.tags].filter(t => ["taur", "winged", "tailed", "passing", "mixed", "monstrous", "small", "large", "corrupt", "furred", "horned"].includes(t));
  const act = new Set(d.passives.filter(x => checkCond(x.cond, p)).map(x => x.id));
  $("sheet").innerHTML = `<h3>${esc(raceLabel(p))}</h3>
    ${bar("HP", p.hp, d.maxHp, "f-hp")}${bar("Lust", p.lust, 100, "f-lust")}${bar("Corruption", p.corruption, 100, "f-corr")}${bar("Mental", p.mental, 100, "f-mental")}
    <div class="small">Scrip: <b>${p.scrip}</b> &nbsp; Body: ${d.bodyType} &nbsp; Pronouns: ${p.pro}</div>
    <div style="margin:6px 0">${tags.map(t => `<span class="tag-pill${t === "corrupt" ? " corr" : ""}">${t}</span>`).join("")}</div>
    ${p.curses.length ? `<div class="small" style="margin-top:6px;color:#9fc45a">Curses: ${p.curses.map(esc).join(", ")}</div>` : ""}
    ${tfProgressHtml(p, d)}
    <h3 style="margin-top:12px">Measurements</h3>
    <div class="small" id="measure">${measurements(p).map(r => `<div class="mrow"><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join("")}</div>
    <div class="small">${Object.keys(p.items).filter(k => p.items[k] > 0).map(k => "&bull; " + esc(ITEMS[k].name)).join("<br>") || "No items."}</div>
    <h3 style="margin-top:12px">Passives</h3>
    <div class="small">${d.passives.length ? d.passives.map(x => `<div style="${act.has(x.id) ? "" : "opacity:.45"}">&bull; ${corr(esc(x.text))}</div>`).join("") : "None."}</div>
    <h3 style="margin-top:12px">Where</h3><div class="small"><b>${esc(LOCATIONS[state.loc].name)}</b><br>${esc(LOCATIONS[state.loc].desc)}</div>
    ${state.flags.thief_hint && state.thief ? `<div class="small" style="margin-top:6px">Rumour: the thief was last seen in <b>${esc(LOCATIONS[state.thief.loc].name)}</b>.</div>` : ""}
    <div style="margin-top:10px"><button id="btnLook2" style="width:100%">Look at yourself</button></div>`;
  $("btnLook2").onclick = showAppearance;
}
function tfProgressHtml(p, d) {
  const rows = Object.keys(FORMS).filter(f => f !== "human").map(f => {
    const have = d.species[f] || 0, press = state.tfPressure[f] || 0;
    const total = Object.keys(FORMS[f].parts).filter(sl => PARTS[sl][FORMS[f].parts[sl]].species === f).length;
    if (!have && !press) return "";
    const pips = Array.from({ length: total }, (_, i) => `<i class="${i < have ? "on" : ""}"></i>`).join("");
    return `<div class="tfrow" data-form="${f}"><span class="tfname">${esc(SPECIES_LABEL[f])}</span><span class="pips">${pips}</span><span class="small">${have}/${total} parts &middot; pressure ${press}/${TF_PRESSURE_THRESHOLD}${have >= ATTUNE_PARTS ? " &middot; <b>attuned</b>" : ""}</span></div>`;
  }).join("");
  return rows ? `<h3 style="margin-top:12px">Transformation progress</h3>${rows}` : "";
}
function renderLog() {
  const L = $("log");
  L.innerHTML = state.log.map(m => `<p class="${m.charAt(0) === "*" && m.length < 90 ? "sys" : ""}">${fmt(m)}</p>`).join("");
  L.scrollTop = L.scrollHeight;
}
function cardEl(id, i, cb) {
  const c = CARDS[id], type = cardType(id), sexual = isSexual(id), comp = isCompelled(id);
  const cant = cb.energy < c.cost || !!c.unplayable;
  const d = document.createElement("div");
  d.className = "card " + type + (c.unplayable ? " unplayable" : "") + (sexual ? " sexual" : "") + (cb.energy < c.cost ? " cant" : "") + (comp ? " compelled" : "");
  const tx = corr(esc(c.text)).replace(/\b(Retain|Exhaust|Unplayable|Clear your head)\b/g, '<span class="kw">$1</span>');
  d.title = id + " (" + TYPE_LABEL[type] + ", cost " + c.cost + "): " + c.text + (c.flavor ? "\n" + c.flavor : "") + (comp ? " Compelled: you must play this." : "");
  d.innerHTML = `<div class="cost">${c.cost}</div><div class="nm">${esc(id)}</div><div class="band">${TYPE_LABEL[type]}${comp ? " · compelled" : ""}</div><div class="art">${TYPE_GLYPH[type]}</div><div class="tx">${tx}</div><div class="src">${corr(esc(cardSource(id)))}</div>`;
  if (cb.flash && cb.flash.indexOf(i) >= 0) d.classList.add("fresh");
  d.onclick = () => { playCard(i); render(); };
  return d;
}
function renderCombat() {
  const cb = state.combat, show = state.mode === "combat" && cb;
  ["combatPanel", "combatLog", "handbar"].forEach(id => $(id).classList.toggle("hidden", !show));
  if (!show) return;
  const e = cb.enemy, def = ENEMIES[cb.enemyId], it = intentOf(cb), L = def.lust;
  const lustInfo = L.max <= 0 ? `<div class="small">Lust: immune. ${esc(L.note)}</div>`
    : bar("Enemy lust (full = lust victory)", e.lust, e.lustMax, "f-lust") + `<div class="small">${L.resist >= 0.5 ? "Resists lust" : L.resist < 0 ? "Weak to lust" : "Normal lust"}${L.likes.length ? " · likes: " + L.likes.join(", ") : ""}${L.dislikes.length ? " · dislikes: " + L.dislikes.join(", ") : ""}. ${esc(L.note)}</div>`;
  $("combatPanel").innerHTML = `<h3>${esc(e.name)}${e.block ? " &nbsp;(guard " + e.block + ")" : ""}</h3>${bar("HP", e.hp, e.maxHp, "f-hp")}${lustInfo}<div class="intent">Next: ${esc(intentText(it))}</div>`;
  const lines = (cb.log || []).slice(-40);
  $("combatLog").innerHTML = `<h3>Combat log</h3>` + lines.map(m => `<p class="${/^You play /.test(m) ? "me" : ""}">${fmt(m)}</p>`).join("");
  $("combatLog").scrollTop = $("combatLog").scrollHeight;
  $("energyOrb").textContent = cb.energy; $("blockTxt").textContent = "block " + cb.block;
  const ts = takeoverStats(cb), lvl = cb.takeLevel || 0;
  $("tkMeter").innerHTML = `Lust takeover <b>${lvl}/${TAKEOVER_MAX}</b> &middot; ${ts.swapped}/${ts.total} cards in hand + draw swapped<div class="pips">${Array.from({ length: TAKEOVER_MAX }, (_, i) => `<i class="${i < lvl ? "on" : ""}"></i>`).join("")}</div>`;
  $("pileTxt").innerHTML = `<span>draw ${cb.draw.length}</span><span>discard ${cb.discard.length}</span><span>exhaust ${cb.exhaust.length}</span><span>turn ${cb.turn}</span>`;
  const hand = $("hand"); hand.innerHTML = "";
  cb.hand.forEach((id, i) => hand.appendChild(cardEl(id, i, cb)));
  cb.flash = [];
  const avail = hand.clientWidth, n = cb.hand.length, cardW = 100, gap = 6;
  if (avail > 0 && n > 1 && n * cardW + (n - 1) * gap > avail) {   // more cards than fit: overlap them, never scroll
    const over = Math.ceil((n * cardW + (n - 1) * gap - avail) / (n - 1));
    [...hand.children].forEach((c, i) => { c.style.marginLeft = i ? "-" + over + "px" : "0"; });
  }
  $("endTurn").onclick = () => { endTurn(); render(); };
}
function renderActions() {
  const A = $("actions"); let h = "";
  const btn = (txt, why, id, cls, corrN) => `<button class="abtn ${cls || ""}" data-id="${id}" ${why ? "disabled" : ""}>${esc(txt)}${corrN ? ` <span class="corr">[+${corrN} Corruption]</span>` : ""}${why ? `<span class="why">${esc(why)}</span>` : ""}</button>`;
  if (state.mode === "end") {
    const e = BAD_ENDS[state.endId];
    A.innerHTML = `<h3>${esc(e.title)}</h3><p class="small">${corr(esc(e.text))}</p><button class="abtn" data-id="new">Start a new run</button>`;
  } else if (state.mode === "combat") {
    A.innerHTML = `<h3>Combat</h3><p class="small">${corr("Play cards, then press End Turn. Lust victory: fill their lust bar. Lust loss: your Lust reaches 100. Neither changes Corruption.")} As your Lust climbs, ordinary cards turn into lust cards.</p><button class="abtn" data-id="surrender">Surrender (take the loss scene)</button>`;
  } else if (state.mode === "scene") {
    A.innerHTML = `<h3>Choose</h3>` + sceneChoices().map(c => btn(c.text, c.ok ? null : c.why, "c" + c.i, "choice", c.corr)).join("");
  } else {
    const acts = locationActions(), tr = travelOptions();
    A.innerHTML = `<h3>${esc(LOCATIONS[state.loc].name)}</h3>` + acts.map(a => btn(a.text, a.why, a.kind === "hunt" ? "hunt" : "a" + a.i)).join("") +
      btn("Masturbate: relieve lust (now " + Math.round(state.player.lust) + ")", null, "relieve", "relieve") +
      `<h3 style="margin-top:12px">Travel</h3>` + tr.map(t => btn("Go to " + t.name, t.why, "t" + t.dest)).join("");
  }
  if (debugOn) A.innerHTML += debugHtml();
  A.querySelectorAll("button[data-id]").forEach(b => { b.onclick = () => onAction(b.getAttribute("data-id")); });
  if (debugOn) wireDebug();
}
function onAction(id) {
  if (id === "new") return startNew();
  if (id === "surrender") surrender();
  else if (id === "hunt") doHunt();
  else if (id === "relieve") doRelieve();
  else if (id[0] === "c") chooseScene(+id.slice(1));
  else if (id[0] === "a") doAction(+id.slice(1));
  else if (id[0] === "t") travel(id.slice(1));
  render();
}
function render() {
  if (!state) return;
  renderSheet(); renderLog(); renderCombat(); renderActions();
}

// ---- overlays
function overlay(html, wire) { $("overlayBox").innerHTML = html; $("overlay").classList.remove("hidden"); if (wire) wire(); }
function closeOverlay() { $("overlay").classList.add("hidden"); }
function showAppearance() {
  const d = derive(state.player);
  overlay(`<h2>You, looked at closely</h2>${describeBody().map(p => `<p>${fmt(p)}</p>`).join("")}
    <div class="small" style="font-family:system-ui"><b>Measurements</b>${measurements().map(r => `<div class="mrow"><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join("")}</div>
    <p class="small" style="font-family:system-ui">Tags: ${[...d.tags].join(", ")}</p><button id="ovClose">Close</button>`, () => { $("ovClose").onclick = closeOverlay; });
}
function settingsHtml() {
  return `<label><input type="checkbox" id="sHide" ${settings.hideExplicit ? "checked" : ""}> Hide explicit text (scenes fade to black; appearance is reduced to a summary)</label>
    <label><input type="checkbox" id="sTheft" ${settings.noTheft ? "checked" : ""}> Disable body theft (the Skin-thief only robs you; no encounters)</label>
    <label><input type="checkbox" id="sBad" ${settings.noBadEnds ? "checked" : ""}> Disable bad ends (you are pulled back from the edge)</label>`;
}
function readSettings() { settings.hideExplicit = $("sHide").checked; settings.noTheft = $("sTheft").checked; settings.noBadEnds = $("sBad").checked; saveSettings(); }
function showSettings() {
  overlay(`<h2>Content settings</h2>${settingsHtml()}<p class="small">Stored in this browser only. They apply immediately.</p><button id="ovClose">Done</button>`,
    () => { $("ovClose").onclick = () => { readSettings(); closeOverlay(); render(); }; });
}
function showGate() {
  overlay(`<h2>Formshift: adults only (18+)</h2>
    <p>Formshift is a fictional, adult game with explicit sexual content, transformation, body-swapping, and furry and unrealistic anatomy. Every character in it is an adult. It contains bad ends and loss scenes.</p>
    ${settingsHtml()}
    <label>Start as: <select id="sSex"><option value="m">a man</option><option value="f">a woman</option></select></label>
    <label><input type="checkbox" id="sAge"> I am 18 or older and want to continue.</label>
    <button id="ovEnter" disabled>Enter</button>`, () => {
    $("sAge").onchange = () => { $("ovEnter").disabled = !$("sAge").checked; };
    $("ovEnter").onclick = () => { readSettings(); settings.adultOk = true; saveSettings(); sessionSex = $("sSex").value; closeOverlay(); startNew(); };
  });
}
let sessionSex = "m";
function startNew() { newGame({ sex: sessionSex }); render(); }

// ---- debug (hidden behind the Debug toggle)
function debugHtml() {
  return `<div class="panel debugbox" style="margin-top:12px"><h3>Debug</h3>
    <div class="small">Shift form:</div>${Object.keys(FORMS).map(f => `<button data-dbg="form:${f}">${f}</button>`).join(" ")}
    <div class="small" style="margin-top:6px">Stats / items:</div>
    <button data-dbg="lust:+20">Lust +20</button> <button data-dbg="corr:+20">Corr +20</button> <button data-dbg="mental:-20">Mental -20</button> <button data-dbg="scrip:+50">+50 scrip</button> <button data-dbg="papers">Papers</button>
    <div class="small" style="margin-top:6px">Fight:</div>${Object.keys(ENEMIES).map(f => `<button data-dbg="fight:${f}">${f}</button>`).join(" ")}</div>`;
}
function wireDebug() {
  $("actions").querySelectorAll("[data-dbg]").forEach(b => b.onclick = () => {
    const [k, v] = b.getAttribute("data-dbg").split(":"), p = state.player;
    if (k === "form") { const f = FORMS[v], sex = sexOf(p); Object.keys(f.parts).forEach(s => setPart(p, s, f.parts[s])); setPart(p, "genitals", f.species + "_" + sex); setPart(p, "torso", f.torso); log(`*(debug) Body set to ${f.name}.*`); }
    else if (k === "lust") p.lust = clamp(p.lust + 20, 0, 99);
    else if (k === "corr") { p.corruption = clamp(p.corruption + 20, 0, 99); }
    else if (k === "mental") p.mental = clamp(p.mental - 20, 1, 100);
    else if (k === "scrip") p.scrip += 50;
    else if (k === "papers") p.items.papers = 1;
    else if (k === "fight") { if (state.mode !== "combat") startCombat(v); }
    render();
  });
}

// ---- boot
if (typeof document !== "undefined" && !window.__FS_NOBOOT) {
  loadSettings();
  $("btnLook").onclick = () => state && showAppearance();
  $("btnSave").onclick = () => { if (state) { saveGame(); render(); } };
  $("btnLoad").onclick = () => { loadGame(); render(); };
  $("btnNew").onclick = () => { if (confirm("Start a new run? Unsaved progress is lost.")) startNew(); };
  $("btnSettings").onclick = showSettings;
  $("btnDebug").onclick = () => { debugOn = !debugOn; render(); };
  showGate();
}
if (typeof window !== "undefined") {
  window.FS = { get state() { return state; }, get settings() { return settings; }, set settings(v) { settings = v; }, newGame, startCombat, playCard, endTurn, surrender, chooseScene, sceneChoices, doAction, doHunt, travel,
    explore, runScene, applyFx, describeBody, prose, derive, getMods, buildDeck, handSize, transformToward, transformPart, setPart, swapBodies, makeCreature, makeThiefBody, raceLabel, gainCorruption, addLust, addMental,
    saveGame, loadGame, migrate, updateTakeover, revertTakeover, takeoverLevel, takeoverStats, girthOf, ballOf, flareOf, bandOf, waistOf, hipsOf, bustOf, corr, fmt, doRelieve, relieveText, growBody, measurements, heightText, weightLb, cardType, cardSource, TYPE_LABEL, TYPE_GLYPH, syncChest,  checkEnds, checkCond, intentOf, enemyLustMult, locationActions, travelOptions, isSexual, rand, render: typeof document !== "undefined" ? render : null,
    DATA: { TAKEOVER_LOSS, TAKEOVER_STEP, TAKEOVER_MAX, GENITAL_SHAPE, BAND_BY_BUILD, RELIEVE, ENDOW_BASE, ENDOW_LIMITS, CUPS, COMBAT_MENTAL_FLOOR, ATTUNE_PARTS, TF_CURSES, TF_PRESSURE_THRESHOLD, MAX_CURSES, CARDS, PARTS, FORMS, ENEMIES, SCENES, LOCATIONS, STAT_CARDS, BASE_DECK, BAD_ENDS, ITEMS, SAVE_VERSION, SAVE_KEY }, addCurse, removeCurse, applyPressure, checkTfThresholds, addLustFn: addLust, applyCardFxFn: applyCardFx, endTurnFn: endTurn, playCardFn: playCard };
}
