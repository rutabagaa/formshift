// ======================================================================
// UI (PC-98 skin): the one-screen layout. Top bar, STATUS, scene window, PLACES / PEOPLE / HERE, COMMAND strip.
// Presentation only: every button calls the same engine functions the Classic skin calls (onAction in src/ui.js).
// The skin is settings.theme ("pc98" default, "classic"); applyTheme() moves a few panels between parents so both skins share one DOM.
// ======================================================================
const isPc98 = () => settings.theme !== "classic";
const PC98_CARD_W = () => (window.innerWidth <= 1000 ? 118 : 136);   // must match .theme-pc98 .card widths in src/layout_pc98.css
let pcTab = "story", pcLast = null;
function applyTheme() {
  const pc = isPc98(), H = document.documentElement, put = (parent, ids) => ids.forEach(id => $(parent).appendChild($(id)));
  H.classList.toggle("theme-pc98", pc); H.classList.toggle("prose-plain", pc && settings.proseFont === "plain");
  if (pc) { put("center", ["sceneWin", "combatPanel", "log", "combatLog", "choicebar", "eventbar"]); put("right", ["side", "actions"]); put("cmdbar", ["cmdstrip", "handbar"]); }
  else { put("center", ["log", "choicebar", "eventbar", "handbar", "sceneWin"]); put("right", ["combatPanel", "combatLog", "actions", "side"]); put("cmdbar", ["cmdstrip"]); }
}
function pcFree() { return state.mode === "explore" && !inAmbush(); }
function pcAshore() { return pcFree() && !state.voyage && !state.aboard && !!state.loc; }
function renderPc98() {
  $("app").classList.toggle("m-combat", state.mode === "combat"); $("app").setAttribute("data-tab", pcTab);
  renderTop(); renderSceneWin(); renderSide(); renderCmd(); renderTabs(); pcHits();
}
function renderTop() {
  const sep = '<span class="sep">\u25B8</span>'; let h;
  if (state.voyage) h = `${US.atSea}${sep}${esc(ISLANDS[state.voyage.from].short)} \u2192 ${esc(ISLANDS[state.voyage.dest].short)}`;
  else if (!state.loc) h = US.atSea;
  else if (state.aboard) h = `${esc(ISLANDS[state.loc].name)}${sep}${US.yourShip}`;
  else { const I = ISLANDS[state.loc], A = I.areas[state.area], dg = dangerText(A); h = `${esc(I.name)}${sep}${esc(A.name)}${dg ? ` <span class="danger ${esc(A.danger)}">${esc(dg)}</span>` : ""}`; }
  $("topLoc").innerHTML = h; $("clockBox").textContent = timeText();
}
function renderSceneWin() {   // the slot for a future picture: who the scene is about, else where you are
  const sc = curScope(), who = sc && sc.npc && (NPCS[sc.npc] || ENEMIES[sc.npc]);
  let name, sub;
  if (who && (state.mode === "talk" || state.mode === "scene")) { name = who.name; sub = state.mode === "talk" ? US.talking : ""; }
  else if (state.voyage || !state.loc) { name = US.atSea; sub = ""; }
  else if (state.aboard) { name = US.yourShip; sub = ISLANDS[state.loc].name; }
  else { name = ISLANDS[state.loc].areas[state.area].name; sub = ISLANDS[state.loc].name; }
  $("sceneWin").innerHTML = `<div class="sw-art">${esc(US.picture(name))}</div><div class="sw-cap"><b>${esc(String(name).toUpperCase())}</b><div class="small">${esc(sub)}</div></div>`;
}
function renderSide() {
  const S = $("side"), free = pcFree(), off = free ? null : US.notNow, sv = pcAshore() ? serviceActions() : [];
  const b = (txt, why, id, extra) => `<button class="plink" data-id="${id}"${why ? " disabled" : ""}>${txt}${extra || ""}${why ? `<span class="why">${esc(why)}</span>` : ""}</button>`;
  let places = "";
  if (state.voyage || !state.loc) places = `<div class="small">${US.seaHint}</div>`;
  else if (state.aboard) places = `<div class="here">${US.yourShip}</div>` + seaOptions().map(t => b(esc(t.name), off || t.why, "t" + t.dest, ` <span class="h">${t.h}h</span>`)).join("") +
    b(esc(US.goAshore(ISLANDS[state.loc].areas[ISLANDS[state.loc].dock].name)), off, "disembark");
  else { const A = ISLANDS[state.loc].areas[state.area], ar = areaOptions();
    places = `<div class="here">${esc(A.name)}</div>` + (ar.length ? ar.map(a => b(esc(a.name) + (a.danger ? ` <span class="danger ${esc(ISLANDS[state.loc].areas[a.id].danger || "")}">${esc(a.danger)}</span>` : ""), off || a.why, "g" + a.id, ` <span class="h">${a.h}h</span>`)).join("") : `<div class="small">${US.noPlaces}</div>`); }
  let people = "";
  if (pcAshore()) { const ids = npcsHere();
    people = ids.length ? ids.map(n => `<div class="person"><div class="pn">${esc(NPCS[n].name)}</div>${sv.filter(a => a.kind === "talk" && a.npc === n).map(a => b(esc(a.text), off || a.why, "talk:" + a.npc + ":" + a.conv, ` <span class="h">${a.h}h</span>`)).join("")}</div>`).join("") : `<div class="small">${US.nobody}</div>`; }
  else people = `<div class="small">${US.nobody}</div>`;
  const here = sv.filter(a => a.kind !== "talk" && a.kind !== "board").map(a => b(esc(a.text), off || a.why, a.kind === "hunt" ? "hunt:" + a.key : "s" + a.i, a.h ? ` <span class="h">${a.h}h</span>` : "")).join("");
  S.innerHTML = `<div class="sec"><h3>${US.placesH}</h3>${places}</div><div class="sec"><h3>${US.peopleH}</h3>${people}</div>${here ? `<div class="sec"><h3>${US.hereH}</h3>${here}</div>` : ""}`;
  S.querySelectorAll("button[data-id]").forEach(x => { x.onclick = () => onAction(x.getAttribute("data-id")); });
}
function renderCmd() {
  const p = state.player, free = pcFree(), ashore = pcAshore(), h = free ? curHand() : null, I = state.loc ? ISLANDS[state.loc] : null;
  const talks = ashore ? serviceActions().filter(a => a.kind === "talk" && !a.why) : [];
  const restOk = free && (state.aboard || (ashore && h && h.kind !== "ship" && h.kind !== "ambush"));
  const V = [
    ["look", US.vLook, ashore && I.subAreas ? null : US.notNow],
    ["talk", US.vTalk, talks.length ? null : US.nobody],
    ["move", US.vMove, free && !state.voyage ? null : US.notNow],
    ["rest", state.aboard ? US.vSleep : US.vRest, restOk ? null : US.notNow],
    ["items", US.vItems, null], ["self", US.vSelf, null],
    ["relieve", US.vRelieve, free ? relieveWhy(p) : US.notNow, "lust"],
    ["ship", state.aboard ? US.vAshore : US.vShip, free && (state.aboard || (ashore && state.area === I.dock)) ? null : US.notNow],
  ];
  $("cmdstrip").innerHTML = `<span class="cmdlbl">${US.commandH}</span>` + V.map(([id, txt, why, cls]) => `<button class="verb ${cls || ""}" data-v="${id}" title="${esc(why || "")}"${why ? " disabled" : ""}>${esc(txt)}</button>`).join("") +
    (state.mode === "talk" ? `<span class="hint">${US.talkHint}</span>` : state.mode === "scene" ? `<span class="hint">${US.chooseHintPc}</span>` : "");
  $("cmdstrip").querySelectorAll("[data-v]").forEach(x => { x.onclick = () => pcVerb(x.getAttribute("data-v"), talks); });
  const C = $("combatCmds");
  if (state.mode === "combat") { C.innerHTML = (canFlee() ? `<button data-id="flee">${esc(US.flee(statOf(p, "grace") + statOf(p, "luck")))}</button>` : "") + `<button data-id="surrender">${US.surrender}</button>`;
    C.querySelectorAll("[data-id]").forEach(x => { x.onclick = () => onAction(x.getAttribute("data-id")); }); }
  else C.innerHTML = "";
}
function pcPing(id) { const el = $(id); el.classList.remove("ping"); void el.offsetWidth; el.classList.add("ping"); setTimeout(() => el.classList.remove("ping"), 600); }
function pcVerb(v, talks) {
  if (v === "items") return showLook("pack");
  if (v === "self") return showLook("body");
  if (v === "move" || (v === "talk" && talks.length > 1)) { pcTab = "places"; render(); pcPing("side"); return; }
  if (v === "talk") return onAction("talk:" + talks[0].npc + ":" + talks[0].conv);
  if (v === "look") return onAction("lookaround");
  if (v === "relieve") return onAction("relieve");
  if (v === "rest") { if (state.aboard) return onAction("shipsleep"); rest(); render(); return; }
  if (v === "ship") return onAction(state.aboard ? "disembark" : "board");
}
function renderTabs() {
  $("tabs").innerHTML = [["story", US.tabStory], ["status", US.tabStatus], ["places", US.tabPlaces]].map(([id, l]) => `<button data-t="${id}" class="${pcTab === id ? "on" : ""}">${esc(l)}</button>`).join("");
  $("tabs").querySelectorAll("[data-t]").forEach(x => { x.onclick = () => { pcTab = x.getAttribute("data-t"); render(); }; });
}
function sheetPc98() {   // STATUS: the bars, libido, form summary, curses; the long lists fold away
  const p = state.player, d = derive(p);
  const tags = [...d.tags].filter(t => ["taur", "winged", "tailed", "passing", "mixed", "monstrous", "small", "large", "corrupt", "furred", "horned", "elf", "orc"].includes(t));
  const act = new Set(d.passives.filter(x => checkCond(x.cond, p)).map(x => x.id));
  $("sheet").innerHTML = `<h3>${US.statusH}</h3><div class="pcname">${esc(p.name || US.you)}</div><div class="small">${esc(raceLabel(p))}</div>
    ${bar(US.hp, p.hp, d.maxHp, "f-hp")}${bar(US.lust, p.lust, 100, "f-lust")}${bar(US.corruption, p.corruption, 100, "f-corr")}${bar(US.mental, p.mental, 100, "f-mental")}
    <div class="small"><span title="${US.libidoTip((p.libido * LIB_HOURLY).toFixed(1))}">${US.libido}: <b>${p.libido}</b></span> &nbsp; ${US.coin}: <b>${p.coin}</b></div>
    ${statsHtml(p)}
    <h3 style="margin-top:8px">${US.formH}</h3><div class="small">${esc(d.bodyType)} &middot; ${esc(p.pro)}</div>
    <div style="margin:4px 0">${tags.map(t => `<span class="tag-pill${t === "corrupt" ? " corr" : ""}">${t}</span>`).join("")}</div>
    ${statusHtml()}${cursesHtml(p)}${kinksHtml(p)}${devMode() ? tfProgressHtml(p, d) : ""}
    <details><summary>${US.passives}</summary><div class="small">${d.passives.length ? d.passives.map(x => `<div style="${act.has(x.id) ? "" : "opacity:.45"}">&bull; ${corr(esc(x.text))}</div>`).join("") : US.none}</div></details>`;
}
function choicesPc98(end) {   // scene choices as numbered lines, like dialogue (number keys 1-9 pick them)
  const box = $("choiceCards");
  const items = end ? [{ id: "new", text: US.newRun, ok: true, badges: [] }]
    : sceneChoices().map(c => ({ id: "c" + c.i, text: c.text, ok: c.ok, why: c.why, badges: (c.check ? [US.checkBadge(c.check.label, c.check.dc, c.check.pct)] : []).concat(c.h ? [`+${c.h}h`] : [], c.corr ? [`+${c.corr} Corruption`] : []) }));
  items.forEach((c, n) => { const b = document.createElement("button"); b.className = "dchoice" + (c.ok ? "" : " off"); b.setAttribute("data-id", c.id); if (!c.ok) b.disabled = true;
    b.innerHTML = `<span class="dnum">${n + 1}.</span> ${esc(c.text)}${c.badges.length ? ` <span class="dcheck">[${corr(esc(c.badges.join(", ")))}]</span>` : ""}${c.ok ? "" : ` <span class="why">${esc(c.why)}</span>`}`;
    b.onclick = () => onAction(c.id); box.appendChild(b); });
}
function pcHits() {   // a short flash when HP drops (yours on STATUS, the foe's on its panel)
  const now = { me: state.player.hp, foe: state.combat && state.combat.enemy ? state.combat.enemy.hp : null };
  if (pcLast) { if (now.me < pcLast.me) pcFlash("sheet"); if (now.foe != null && pcLast.foe != null && now.foe < pcLast.foe) pcFlash("combatPanel"); }
  pcLast = now;
}
function pcFlash(id) { const el = $(id); el.classList.remove("hit"); void el.offsetWidth; el.classList.add("hit"); setTimeout(() => el.classList.remove("hit"), 320); }
function pcKeys(e) {   // 1-9 pick the numbered lines under the text
  if (!isPc98() || !state || !/^[1-9]$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (!$("overlay").classList.contains("hidden") || /INPUT|SELECT|TEXTAREA/.test((e.target && e.target.tagName) || "")) return;
  const b = [...$("choiceCards").querySelectorAll("button")][+e.key - 1]; if (b && !b.disabled) { e.preventDefault(); b.click(); }
}
