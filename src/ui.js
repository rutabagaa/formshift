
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
let debugOn = false, urlDev = false;
// Dev mode (shows the transformation-progress panel and the Debug button): the Settings checkbox, or a #dev... URL hash.
const devMode = () => !!(settings.dev || urlDev);

function bar(label, v, max, cls) {
  return `<div class="bar"><div class="lbl"><span${cls === "f-corr" ? ' class="corr"' : ""}>${label}</span><span>${v}/${max}</span></div><div class="track"><div class="fill ${cls}" style="width:${clamp(max ? (v / max) * 100 : 0, 0, 100)}%"></div></div></div>`;
}
function statsHtml(p) {   // effective stats: base plus curse modifiers (a modified stat is outlined and explained on hover)
  return `<div class="stats">${STATS.map(s => { const v = statOf(p, s), mod = v - (p.stats[s] || 0);
    return `<div class="stat${mod ? " modded" : ""}" title="${esc(STAT_USE[s] + (mod ? " (base " + p.stats[s] + ", curses " + (mod > 0 ? "+" : "") + mod + ")" : ""))}"><span>${STAT_NAMES[s]}</span><b>${v}</b></div>`; }).join("")}</div>`;
}
function recordsHtml() {   // read-only, ONE record: what your character understands about themselves now (the original is hidden backend truth)
  const R = recordLines();
  return `<div class="rec cur" id="recCur"><b>Your record</b>${R.record.map(l => `<div>${esc(l)}</div>`).join("")}<div style="margin-top:6px">${R.now.map(l => `<div>${esc(l)}</div>`).join("")}</div></div>`;
}
function statusHtml() {
  const on = Object.keys(STATUSES).filter(hasStatus); if (!on.length) return "";
  return `<h3 style="margin-top:12px">Status</h3>` + on.map(id => `<div class="small curse" title="${esc(STATUSES[id].text)}"><b>${esc(STATUSES[id].name)}</b>: ${esc(STATUSES[id].text)} (${Math.max(1, Math.ceil(state.status[id] - state.clock))}h left)</div>`).join("");
}
function cursesHtml(p) {
  return p.curses.length ? `<h3 style="margin-top:12px">Curses</h3>` + p.curses.map(id => `<div class="small curse" title="${esc(CURSES[id].text)}"><b>${esc(id)}</b>: ${esc(CURSES[id].text)}</div>`).join("") : "";
}
function kinksHtml(p) {
  return (p.kinks || []).length ? `<h3 style="margin-top:12px">Kinks</h3>` + p.kinks.map(id => `<div class="small curse" title="${esc(KINKS[id].text)}"><b>${esc(KINKS[id].name)}</b>: ${esc(KINKS[id].text)}</div>`).join("") : "";
}
function whereHtml() {
  if (state.voyage) return `<b>At sea</b><br>${esc(prose(SEA.desc))}`;
  const I = ISLANDS[state.loc]; if (!I) return "<b>At sea</b>";
  if (state.aboard) return `<b>Your ship</b> &middot; docked at ${esc(I.name)}<br>${esc(prose(SHIP.desc))}`;
  return `<b>${esc(I.name)}</b> &middot; ${esc(I.areas[state.area].name)}<br>${esc(I.desc)}${islandNotes().map(n => `<div style="margin-top:4px">${esc(n)}</div>`).join("")}`;
}
function renderSheet() {
  const p = state.player, d = derive(p), mods = getMods(p);
  const tags = [...d.tags].filter(t => ["taur", "winged", "tailed", "passing", "mixed", "monstrous", "small", "large", "corrupt", "furred", "horned", "elf", "orc"].includes(t));
  const act = new Set(d.passives.filter(x => checkCond(x.cond, p)).map(x => x.id));
  const where = whereHtml();
  $("sheet").innerHTML = `<h3>${esc(p.name || "You")} <span class="small">the ${esc(raceLabel(p))}</span></h3>
    <div class="small" id="clockTxt">${esc(timeText())}</div>
    ${bar("HP", p.hp, d.maxHp, "f-hp")}${bar("Lust", p.lust, 100, "f-lust")}${bar("Corruption", p.corruption, 100, "f-corr")}${bar("Mental", p.mental, 100, "f-mental")}
    <div class="small">Coin: <b>${p.coin}</b> &nbsp; <span title="Libido makes Lust build faster as the hours pass (${(p.libido * LIB_HOURLY).toFixed(1)} an hour out of combat).">Libido: <b>${p.libido}</b></span> &nbsp; Body: ${d.bodyType} &nbsp; Pronouns: ${p.pro}</div>
    ${statsHtml(p)}
    <div style="margin:6px 0">${tags.map(t => `<span class="tag-pill${t === "corrupt" ? " corr" : ""}">${t}</span>`).join("")}</div>
    ${statusHtml()}${cursesHtml(p)}${kinksHtml(p)}
    ${devMode() ? tfProgressHtml(p, d) : ""}
    <div class="small" style="margin-top:8px">${Object.keys(p.items).filter(k => p.items[k] > 0).map(k => "&bull; " + esc(ITEMS[k].name)).join("<br>") || "No items."}</div>
    <h3 style="margin-top:12px">Passives</h3>
    <div class="small">${d.passives.length ? d.passives.map(x => `<div style="${act.has(x.id) ? "" : "opacity:.45"}">&bull; ${corr(esc(x.text))}</div>`).join("") : "None."}</div>
    <h3 style="margin-top:12px">Where</h3><div class="small">${where}</div>
    <div style="margin-top:10px"><button id="btnLook2" style="width:100%">Look at yourself</button></div>`;
  $("btnLook2").onclick = () => showLook();
}
function tfProgressHtml(p, d) {
  const rows = Object.keys(FORMS).filter(f => f !== "human").map(f => {
    const have = d.species[f] || 0, press = state.tfPressure[f] || 0;
    const total = Object.keys(FORMS[f].parts).filter(sl => PARTS[sl][FORMS[f].parts[sl]].species === f).length;
    if (!have && !press) return "";
    const pips = Array.from({ length: total }, (_, i) => `<i class="${i < have ? "on" : ""}"></i>`).join("");
    return `<div class="tfrow" data-form="${f}"><span class="tfname">${esc(SPECIES_LABEL[f])}</span><span class="pips">${pips}</span><span class="small">${have}/${total} parts &middot; pressure ${press}/${TF_PRESSURE_THRESHOLD}${have >= ATTUNE_PARTS ? " &middot; <b>attuned</b>" : ""}</span></div>`;
  }).join("");
  return rows ? `<h3 style="margin-top:12px">Transformation progress <span class="small">(dev)</span></h3>${rows}` : "";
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
  const kf = c.kink ? cardFlavor(id) : "";
  if (kf) d.title += "\n" + kf;
  d.innerHTML = `<div class="cost">${c.cost}</div><div class="nm">${esc(id)}</div><div class="band">${TYPE_LABEL[type]}${comp ? " · compelled" : ""}</div><div class="art">${TYPE_GLYPH[type]}</div><div class="tx">${tx}${kf ? `<div class="kf">${esc(kf)}</div>` : ""}</div><div class="src">${corr(esc(cardSource(id)))}</div>`;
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
  const att = attractedTo(state.player, def.sex), orientInfo = att === null ? "" : `<div class="small">${att ? "You are attracted to this enemy: lust dealt and taken x" + (1 + ORIENT_MULT).toFixed(1) + "." : "You are not attracted to this enemy: lust dealt and taken x" + (1 - ORIENT_MULT).toFixed(1) + "."}</div>`;
  $("combatPanel").innerHTML = `<h3>${esc(e.name)}${e.block ? " &nbsp;(guard " + e.block + ")" : ""}</h3>${bar("HP", e.hp, e.maxHp, "f-hp")}${lustInfo}${orientInfo}<div class="intent">Next: ${esc(intentText(it))}</div><button id="btnLookFoe" style="margin-top:6px">Look at ${esc(def.name)}</button>`;
  $("btnLookFoe").onclick = () => showFoeLook(cb.enemyId, cb.body);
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
// ---- event hand: its own container and classes (never shares #hand / .card with combat)
const RARITY_GLYPH = { common: "\u25C7", local: "\u2302", timed: "\u25F7", unique: "\u2605", ambush: "\u2694" };
const clip = s => (s.length > 120 ? s.slice(0, 118).replace(/\s+\S*$/, "") + "..." : s);
function eventCardEl(opts) {
  const d = document.createElement("div");
  d.className = "ecard " + opts.cls + (opts.disabled ? " cant" : "");
  d.innerHTML = `<div class="eh">${opts.h}h</div><div class="eband">${esc(opts.label)}</div><div class="et">${esc(opts.title)}</div><div class="eart">${RARITY_GLYPH[opts.cls]}</div>
    <div class="etx">${esc(opts.text)}</div><div class="ebad">${(opts.badges || []).map(b => `<span class="${/Corruption/.test(b) ? "corr" : ""}">${esc(b)}</span>`).join("")}</div><div class="esrc">${esc(opts.src)}</div>`;
  d.title = opts.title + " (" + opts.label + ", " + opts.h + " hours)";
  d.onclick = opts.onclick; return d;
}
function showFoeLook(id, body) {   // "Look at" a foe: third person, the same part model as you
  const L = foeLook(id, body);
  overlay(`<h2>${esc(L.name)}</h2><div class="small" style="font-family:var(--font-inline)" id="foeSub">${esc(L.species)}, ${esc(L.archetype)}, ${esc(L.sex)}</div>
    <div id="foeLook">${L.paras.map(p => `<p>${fmt(p)}</p>`).join("")}</div>
    <div class="small look-measure" style="font-family:var(--font-inline)">${L.parts.map(r => `<div class="mrow"><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join("")}</div>
    <div class="small look-measure" id="foeMeasure" style="font-family:var(--font-inline);margin-top:8px">${L.rows.map(r => `<div class="mrow"><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join("")}</div>
    <p class="small" style="font-family:var(--font-inline)" id="foeFlags">${L.flags.length ? "Flags: " + esc(L.flags.join(", ")) + "." : "No flags."}${devMode() ? " Reason: " + esc(L.reason) + "." : ""}</p>
    <button id="ovClose" style="margin-top:6px">Close</button>`, () => { $("ovClose").onclick = closeOverlay; });
}
function renderEvents() {
  const bar = $("eventbar"), h = state.mode === "explore" ? curHand() : null;
  bar.classList.toggle("hidden", !h);
  if (!h) return;
  const sea = !!state.voyage, I = state.loc ? ISLANDS[state.loc] : null, A = sea ? SEA : (I ? I.areas[state.area] : SEA);
  const place = sea ? `<b>At sea</b> &middot; ${esc(ISLANDS[state.voyage.from].short)} to ${esc(ISLANDS[state.voyage.dest].short)}` : h.kind === "ship" ? `<b>Your ship</b> &middot; docked at ${esc(I.name)}` : `<b>${esc(I.name)}</b> &middot; ${esc(A.name)}`;
  $("eventStrip").innerHTML = `${place} &nbsp;|&nbsp; ${esc(timeText())}` + (h.kind === "ambush" ? ` <span class="trouble">Trouble finds you.</span>` : "");
  const box = $("eventHand"); box.innerHTML = "";
  const srcName = sea ? "At sea" : I.name + " · " + A.name;
  if (h.kind === "ship") {
    SHIP.slots.forEach(s => box.appendChild(eventCardEl({ cls: "common", label: "Ship", title: s.name, h: 0, text: s.text, badges: ["Not built yet"], src: "Your ship", disabled: true, onclick: () => {} })));
    $("eventExtra").innerHTML = "";
  } else if (h.kind === "ambush") {
    const def = ENEMIES[h.enemy];
    box.appendChild(eventCardEl({ cls: "ambush", label: "Fight", title: "Fight: " + def.name, h: 1, text: clip(def.desc), badges: ["Fight"], src: srcName, onclick: () => { fightAmbush(); render(); } }));
    if (h.escape) box.appendChild(eventCardEl({ cls: "common", label: "Escape", title: h.escape.text.replace(/ \(.*\)$/, ""), h: h.escape.h || 1, text: "[placeholder: get away without a fight]", badges: [h.escape.text.replace(/^[^(]*\(/, "").replace(/\)$/, "")], src: "Only offered because you qualify", onclick: () => { escapeAmbush(); render(); } }));
    $("eventExtra").innerHTML = `<button id="btnLookAmb">Look at ${esc(def.name)}</button>`; $("btnLookAmb").onclick = () => showFoeLook(h.enemy, h.body);
  } else {
    h.cards.forEach((id, i) => { const e = EVENTS[id];
      box.appendChild(eventCardEl({ cls: e.r, label: RARITY_LABEL[e.r], title: e.title, h: e.h || 1, text: clip(e.text.replace(/\n[\s\S]*$/, "").replace(/^"[\s\S]*$/, "")), badges: (e.time ? [e.time.join("/") + " only"] : []).concat(eventBadges(id)),
        src: e.r === "common" ? (sea ? "At sea" : "Anywhere") : sea ? "On this route" : I.areas[e.area || state.area].name + (e.area ? "" : " (island)"), onclick: () => { pickEvent(i); render(); } })); });
    $("eventExtra").innerHTML = sea ? "" : `<button id="btnRest">Rest / wait (${REST_HOURS}h): redraw</button>`; if (!sea) $("btnRest").onclick = () => { rest(); render(); };
  }
}
// Scene progression as a row of pseudo-cards under the main text (events, intro, combat aftermath, Continue, a new run after a bad end).
// The side menu keeps travel, locations, the ship and Look at yourself.
function renderChoices() {
  const bar = $("choicebar"), box = $("choiceCards"), scene = state.mode === "scene", end = state.mode === "end";
  bar.classList.toggle("hidden", !(scene || end)); box.innerHTML = ""; if (!(scene || end)) return;
  const items = end ? [{ id: "new", text: "Start a new run", ok: true, badges: [], cls: "cont" }]
    : sceneChoices().map(c => ({ id: "c" + c.i, text: c.text, ok: c.ok, why: c.why, cls: c.text === "Continue" ? "cont" : "",
      badges: (c.check ? [`${c.check.label} check, DC ${c.check.dc}, ${c.check.pct}%`] : []).concat(c.h ? [`+${c.h}h`] : [], c.corr ? [`+${c.corr} Corruption`] : []) }));
  items.forEach(c => { const b = document.createElement("button"); b.className = "pcard " + c.cls; b.setAttribute("data-id", c.id); if (!c.ok) b.disabled = true;
    b.innerHTML = `<div class="ptx">${esc(c.text)}</div>${c.badges.length ? `<div class="pbad">${c.badges.map(x => `<span class="${/Corruption/.test(x) ? "corr" : ""}">${esc(x)}</span>`).join("")}</div>` : ""}${c.ok ? "" : `<div class="pwhy">${esc(c.why)}</div>`}`;
    b.onclick = () => onAction(c.id); box.appendChild(b); });
}
function renderActions() {
  const A = $("actions"); let h = "";
  const btn = (txt, why, id, cls, corrN) => `<button class="abtn ${cls || ""}" data-id="${id}" ${why ? "disabled" : ""}>${esc(txt)}${corrN ? ` <span class="corr">[+${corrN} Corruption]</span>` : ""}${why ? `<span class="why">${esc(why)}</span>` : ""}</button>`;
  if (state.mode === "end") {
    const e = BAD_ENDS[state.endId];
    A.innerHTML = `<h3>${esc(e.title)}</h3><p class="small">${corr(esc(e.text))}</p><p class="small">The choice is in the cards under the text.</p>`;
  } else if (state.mode === "combat") {
    A.innerHTML = `<h3>Combat</h3><p class="small">${corr("Play cards, then press End Turn. Lust victory: fill their lust bar. Lust loss: your Lust reaches 100. Neither changes Corruption.")} As your Lust climbs, ordinary cards turn into lust cards.</p>${canFlee() ? btn("Flee (your Grace + Luck " + (statOf(state.player, "grace") + statOf(state.player, "luck")) + " against theirs; failing loses the turn)", null, "flee") : `<p class="small">(placeholder: there is no running from this one.)</p>`}<button class="abtn" data-id="surrender">Surrender (take the loss scene)</button>`;
  } else if (state.mode === "scene") {
    A.innerHTML = `<h3>Choose</h3><p class="small">Pick a card under the text.</p>`;
  } else if (inAmbush()) {
    A.innerHTML = `<h3>Trouble</h3><p class="small">There is nothing else to do right now.</p>`;   // an ambush offers only the fight and, if you qualify, the escape (both are cards)
  } else if (state.voyage) {
    A.innerHTML = `<h3>At sea</h3><p class="small">You are between ports. Something is happening on the water: pick a card.</p>` + `<h3 style="margin-top:12px">Yourself</h3>` + btn("Masturbate: relieve lust (now " + Math.round(state.player.lust) + ", 1h)", relieveWhy(state.player), "relieve", "relieve");
  } else if (state.aboard) {
    const sea = seaOptions();
    A.innerHTML = `<h3>Your ship</h3>` + btn("Sleep in your bunk (" + SHIP.sleepHours + "h, free)", null, "shipsleep") + btn("Look at yourself", null, "lookself") +
      btn("Masturbate: relieve lust (now " + Math.round(state.player.lust) + ", 1h)", relieveWhy(state.player), "relieve", "relieve") +
      `<h3 style="margin-top:12px">Set sail</h3>` + sea.map(t => btn("Sail to " + t.name + " (" + t.h + "h)", t.why, "t" + t.dest)).join("") +
      `<h3 style="margin-top:12px">Ashore</h3>` + btn("Disembark to the " + ISLANDS[state.loc].areas[ISLANDS[state.loc].dock].name.toLowerCase(), null, "disembark");
  } else {
    const sv = serviceActions(), ar = areaOptions();
    A.innerHTML = (sv.length ? `<h3>Services</h3>` + sv.map(a => btn(a.text + (a.h ? " (" + a.h + "h)" : ""), a.why, a.kind === "hunt" ? "hunt:" + a.key : a.kind === "board" ? "board" : "s" + a.i)).join("") : "") +
      (ar.length ? `<h3 style="margin-top:12px">Walk</h3>` + ar.map(a => btn("Go to " + a.name + " (" + a.h + "h)", null, "g" + a.id)).join("") : "") +
      `<h3 style="margin-top:12px">Yourself</h3>` + btn("Masturbate: relieve lust (now " + Math.round(state.player.lust) + ", 1h)", relieveWhy(state.player), "relieve", "relieve");
  }
  if (debugOn && devMode()) A.innerHTML += debugHtml();
  A.querySelectorAll("button[data-id]").forEach(b => { b.onclick = () => onAction(b.getAttribute("data-id")); });
  if (debugOn && devMode()) wireDebug();
}
function onAction(id) {
  if (id === "new") return startNew();
  if (id === "surrender") surrender();
  else if (id === "flee") flee();
  else if (id.startsWith("hunt:")) doHunt(id.slice(5));
  else if (id === "relieve") doRelieve();
  else if (id === "board") boardShip();
  else if (id === "disembark") disembark();
  else if (id === "shipsleep") shipSleep();
  else if (id === "lookself") { showLook(); return; }
  else if (id[0] === "c") chooseScene(+id.slice(1));
  else if (id[0] === "s") doService(+id.slice(1));
  else if (id[0] === "g") goArea(id.slice(1));
  else if (id[0] === "t") sail(id.slice(1));
  render();
}
function render() {
  if (!state) return;
  if (state.mode === "explore") curHand();   // settles a finished voyage before anything is drawn
  renderSheet(); renderLog(); renderCombat(); renderChoices(); renderEvents(); renderActions();
  $("btnDebug").classList.toggle("hidden", !devMode());
  $('hdrVer').textContent = 'v' + GAME_VERSION.replace(/\.0$/, '') + ' prototype · adults only';
}

// ---- overlays
function overlay(html, wire) { $("overlayBox").innerHTML = html; $("overlay").classList.remove("hidden"); if (wire) wire(); }
function closeOverlay() { $("overlay").classList.add("hidden"); }
// "Look at yourself": a menu with sub-buttons (tabs): Appearance, Measurements, Records. Everything read-only.
const LOOK_TABS = [["body", "Appearance"], ["measure", "Measurements"], ["records", "Records"], ["pack", "Pack"]];
function packHtml() {
  const p = state.player, have = Object.keys(p.items).filter(id => p.items[id] > 0 && ITEMS[id]);
  if (!have.length) return `<p class="small" style="font-family:var(--font-inline)" id="pack">Your pack is empty.</p>`;
  return `<div id="pack" style="font-family:var(--font-inline)">${have.map(id => { const it = ITEMS[id], ch = it.card ? Math.round((it.cardChance == null ? ITEM_CARD_CHANCE : it.cardChance) * 100) : 0;
    return `<div class="packrow" style="display:flex;gap:10px;align-items:center;border-bottom:1px solid var(--c-ui-packrow-border);padding:6px 0"><div style="flex:1"><b>${esc(it.name)}</b> <span class="small">x${p.items[id]}</span><div class="small">${esc(it.text.replace(/^\[placeholder item\]\s*/, ""))}${it.card ? ` <i>In a fight it may turn up as a card (${ch}% each): ${esc(it.card.text)}</i>` : ""}</div></div>
      ${itemUsable(id) ? `<button data-use="${id}"${state.mode === "explore" ? "" : " disabled"} title="${state.mode === "explore" ? "" : "Not while something is happening"}">Use</button>` : ""}</div>`; }).join("")}</div>`;
}
let lookTab = "body";
function lookContent(tab) {
  const d = derive(state.player);
  if (tab === "measure") return `<div class="small look-measure" id="measure" style="font-family:var(--font-inline)">${measurements().map(r => `<div class="mrow"><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join("")}</div>`;
  if (tab === "pack") return packHtml();
  if (tab === "records") return `<div style="font-family:var(--font-inline)" id="lookRecords">${recordsHtml()}</div>`;
  return `${state.player.name ? `<p class="small" id="lookName" style="font-family:var(--font-inline)">You go by <b>${esc(state.player.name)}</b>.</p>` : ""}${describeBody().map(p => `<p>${fmt(p)}</p>`).join("")}<p class="small" style="font-family:var(--font-inline)">Tags: ${[...d.tags].join(", ")}</p>`;
}
function showLook(tab) {
  if (!state) return;
  lookTab = LOOK_TABS.some(x => x[0] === tab) ? tab : (LOOK_TABS.some(x => x[0] === lookTab) ? lookTab : "body");
  overlay(`<h2>You, looked at closely</h2>
    <div class="looktabs">${LOOK_TABS.map(([id, label]) => `<button class="lookbtn${id === lookTab ? " on" : ""}" data-tab="${id}">${label}</button>`).join("")}</div>
    <div id="lookBody">${lookContent(lookTab)}</div><button id="ovClose" style="margin-top:10px">Close</button>`, () => {
    $("ovClose").onclick = closeOverlay;
    $("overlayBox").querySelectorAll("[data-tab]").forEach(b => { b.onclick = () => showLook(b.getAttribute("data-tab")); });
    $("overlayBox").querySelectorAll("[data-use]").forEach(b => { b.onclick = () => { useItem(b.getAttribute("data-use")); render(); showLook("pack"); }; });
  });
}
const showAppearance = () => showLook("body");
function settingsHtml() {
  return `<label><input type="checkbox" id="sHide" ${settings.hideExplicit ? "checked" : ""}> Hide explicit text (scenes fade to black; appearance is reduced to a summary)</label>
    <label><input type="checkbox" id="sTheft" ${settings.noTheft ? "checked" : ""}> Disable body swaps (the Imp does not offer the Deal)</label>
    <label><input type="checkbox" id="sBad" ${settings.noBadEnds ? "checked" : ""}> Disable bad ends (you are pulled back from the edge)</label>
    <label><input type="checkbox" id="sDev" ${settings.dev ? "checked" : ""}> Developer mode (shows transformation progress and the Debug button)</label>`;
}
function readSettings() { settings.hideExplicit = $("sHide").checked; settings.noTheft = $("sTheft").checked; settings.noBadEnds = $("sBad").checked; settings.dev = $("sDev").checked; saveSettings(); }
function showSettings() {
  overlay(`<h2>Content settings</h2>${settingsHtml()}<p class="small">Stored in this browser only. They apply immediately.</p><button id="ovClose">Done</button>`,
    () => { $("ovClose").onclick = () => { readSettings(); closeOverlay(); render(); }; });
}
function showGate() {   // v0.6: just the age confirmation; content settings live in the Settings menu
  overlay(`<h2>Formshift</h2><p>This is an adult game.</p><button id="ovEnter">I confirm I am 18+</button>`, () => {
    $("ovEnter").onclick = () => { settings.adultOk = true; saveSettings(); showCreation(); };
  });
}
const sel = (id, opts, cur) => `<select id="${id}">${opts.map(([v, l]) => `<option value="${v}"${v === cur ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
const PRO_OPTS = [["he", "he / him"], ["she", "she / her"], ["they", "they / them"]];
const ORIENT_OPTS = Object.keys(ORIENTATIONS).map(k => [k, ORIENTATIONS[k]]);
function originStats(o) { return STATS.map(s => STAT_NAMES[s] + " " + ORIGINS[o].stats[s]).join(", "); }
function showCreation() {
  overlay(`<h2>Who are you?</h2>
    <p class="small" style="font-family:var(--font-inline)">[placeholder: your people have chosen you as a tribute.] Everything here can be changed later in the game, and your original record is kept.</p>
    <label>Name <input type="text" id="cName" maxlength="24" value="" placeholder="Name"></label>
    <label>Pronouns ${sel("cPro", PRO_OPTS, "she")}</label>
    <label>Attracted to ${sel("cOrient", ORIENT_OPTS, "both")} <span class="small">(nudges lust dealt and taken against enemies you are, or are not, attracted to)</span></label>
    <label>Origin ${sel("cOrigin", Object.keys(ORIGINS).map(k => [k, ORIGINS[k].label]), "human")} <span class="small" id="cOriginStats"></span></label>
    <label>Body ${sel("cSex", [["f", "female (pussy, breasts)"], ["m", "male (cock, flat chest)"]], "f")}</label>
    <p class="small" style="font-family:var(--font-inline)">Origins are soft defaults: a starting body and stat lean. Any part of it can be transformed away.</p>
    <button id="ovBegin">Begin</button>`, () => {
    const upd = () => { $("cOriginStats").textContent = originStats($("cOrigin").value); }; $("cOrigin").onchange = upd; upd();
    $("cSex").onchange = () => { if (!$("cName").dataset.touchedPro) $("cPro").value = $("cSex").value === "f" ? "she" : "he"; };
    $("cPro").onchange = () => { $("cName").dataset.touchedPro = "1"; };
    $("ovBegin").onclick = () => { sessionOpts = { name: $("cName").value.trim() || "Wanderer", pro: $("cPro").value, orient: $("cOrient").value, origin: $("cOrigin").value, sex: $("cSex").value }; closeOverlay(); startNew(); };
  });
}
let sessionOpts = { sex: "f" };
function startNew() { newGame(sessionOpts); render(); }

// ---- debug (hidden behind the Debug toggle)
function debugHtml() {
  return `<div class="panel debugbox" style="margin-top:12px"><h3>Debug</h3>
    <button data-dbg="launcher" style="margin:4px 0">Open dev launcher</button>
    <div class="small">Shift form:</div>${Object.keys(FORMS).map(f => `<button data-dbg="form:${f}">${f}</button>`).join(" ")}
    <div class="small" style="margin-top:6px">Stats / items:</div>
    <button data-dbg="lust:+20">Lust +20</button> <button data-dbg="corr:+20">Corr +20</button> <button data-dbg="mental:-20">Mental -20</button> <button data-dbg="coin:+50">+50 coin</button> <button data-dbg="stats:+2">All stats +2</button>
    <div class="small" style="margin-top:6px">Fight:</div>${Object.keys(ENEMIES).map(f => `<button data-dbg="fight:${f}">${f}</button>`).join(" ")}
    <div class="small" style="margin-top:6px">Force an ambush here:</div>${Object.keys(ENEMIES).map(f => `<button data-dbg="ambush:${f}">${f}</button>`).join(" ")}</div>`;
}
function wireDebug() {
  $("actions").querySelectorAll("[data-dbg]").forEach(b => b.onclick = () => {
    const [k, v] = b.getAttribute("data-dbg").split(":"), p = state.player;
    if (k === "launcher") { devLauncher(); return; }
    if (k === "form") { const f = FORMS[v], sex = sexOf(p); Object.keys(f.parts).forEach(s => setPart(p, s, f.parts[s])); setPart(p, "genitals", f.species + "_" + sex); setPart(p, "torso", f.torso); log(`*(debug) Body set to ${f.name}.*`); }
    else if (k === "lust") p.lust = clamp(p.lust + 20, 0, 99);
    else if (k === "corr") { p.corruption = clamp(p.corruption + 20, 0, 99); }
    else if (k === "mental") p.mental = clamp(p.mental - 20, 1, 100);
    else if (k === "coin") p.coin += 50;
    else if (k === "stats") STATS.forEach(s => { p.stats[s] = clamp(p.stats[s] + 2, 1, STAT_MAX); });
    else if (k === "fight") { if (state.mode !== "combat") startCombat(v); }
    else if (k === "ambush") { if (state.mode === "explore") debugAmbush(v); }
    render();
  });
}

// ---- boot
if (typeof window !== "undefined") {
  Object.defineProperties(FS, Object.getOwnPropertyDescriptors({ get state() { return state; }, get settings() { return settings; }, set settings(v) { settings = v; }, newGame, startCombat, playCard, endTurn, surrender, chooseScene, sceneChoices, doHunt, curHand, drawHand, pickEvent, fightAmbush, escapeAmbush, rest, goArea, areaOptions, serviceActions, doService, seaOptions, sail, moveTo, islandLock, islandNotes, eventBadges, eventEligible, inAmbush, showLook, devMode, boardShip, disembark, shipSleep, finishVoyage, foeLook, makeFoeBody, kinkLine, cardFlavor, kinkShare, addKink, removeKink, addLibido, doSwap, doSwapBack, artOf, makeAmbushBody, showFoeLook, randomKink,
    advance, dayNow, hourNow, todNow, todOf, timeText, dateText, statOf, addStat, checkChance, rollCheck, attractedTo, orientMult, recordLines, recordOverwritten, setCurrentRecord, checkOverwrite, makeCreature,
    runScene, applyFx, describeBody, prose, derive, getMods, buildDeck, handSize, transformToward, transformPart, setPart, swapBodies, makeCreature, raceLabel, gainCorruption, addLust, addMental,
    useItem, itemCards, itemUsable, curThief, thiefFor, curScope, cockArea, fitState, prejudiceOf, nextScene, presentationOf, presentationScore, presentedPro, flee, canFlee, relieveWhy,
    saveGame, loadGame, migrate, updateTakeover, revertTakeover, takeoverLevel, takeoverStats, girthOf, ballOf, flareOf, bandOf, waistOf, hipsOf, bustOf, corr, fmt, doRelieve, relieveText, growBody, measurements, heightText, weightLb, cardType, cardSource, TYPE_LABEL, TYPE_GLYPH, syncChest,  checkEnds, checkCond, intentOf, enemyLustMult, isSexual, rand, render: typeof document !== "undefined" ? render : null,
    DATA: { SPECIES_LABEL, TF_PRIORITY, START_ISLAND, KINKS, SHIP, SEA, TRAVEL, MAX_KINKS, KINK_REMOVE_COST, LIBIDO_BASE, LIB_HOURLY, LIB_SCENE_DIV, CURSES, ISLANDS, EVENTS, NOTES, ORIGINS, STATS, STAT_NAMES, ORIENTATIONS, SEA_HOURS, RARITY_W, RARITY_LABEL, EVENT_HAND_SIZE, REST_HOURS, OVERWRITE_CORR, ORIENT_MULT, START_HOUR, GAME_VERSION, TAKEOVER_LOSS, TAKEOVER_STEP, TAKEOVER_MAX, GENITAL_SHAPE, BAND_BY_BUILD, RELIEVE, ENDOW_BASE, ENDOW_LIMITS, CUPS, COMBAT_MENTAL_FLOOR, ATTUNE_PARTS, TF_CURSES, TF_PRESSURE_THRESHOLD, MAX_CURSES, CARDS, PARTS, FORMS, ENEMIES, SCENES, STAT_CARDS, BASE_DECK, BAD_ENDS, ITEMS, SAVE_VERSION, SAVE_KEY }, addCurse, removeCurse, applyPressure, checkTfThresholds, addLustFn: addLust, applyCardFxFn: applyCardFx, endTurnFn: endTurn, playCardFn: playCard }));
  window.FS = FS;
}
