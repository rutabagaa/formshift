// ======================================================================
// UI (PC-98 skin): the one-screen layout. Top bar, STATUS, PLACES / PEOPLE / HERE, COMMAND strip. Sections fold (settings.collapsed).
// Presentation only: every button calls the same engine functions the Classic skin calls (onAction in src/ui.js).
// The skin is settings.theme ("pc98" default, "classic"); applyTheme() moves a few panels between parents so both skins share one DOM.
// ======================================================================
const isPc98 = () => settings.theme !== "classic";
const PC98_CARD_W = () => (window.innerWidth <= 1000 ? 118 : 136);   // must match .theme-pc98 .card widths in src/layout_pc98.css
let pcTab = "story", pcLast = null;
function applyTheme() {
  const pc = isPc98(), H = document.documentElement, put = (parent, ids) => ids.forEach(id => $(parent).appendChild($(id)));
  H.classList.toggle("theme-pc98", pc); H.classList.toggle("prose-plain", pc && settings.proseFont === "plain");
  if (pc) { put("center", ["combatPanel", "talkPanel", "log", "combatLog", "talkLog", "choicebar", "eventbar"]); put("right", ["side", "actions"]); put("cmdbar", ["cmdstrip", "handbar"]); }
  else { put("center", ["talkPanel", "log", "talkLog", "choicebar", "eventbar", "handbar"]); put("right", ["combatPanel", "combatLog", "actions", "side"]); put("cmdbar", ["cmdstrip"]); }
}
function pcFree() { return state.mode === "explore" && !inAmbush(); }
function pcAshore() { return pcFree() && !state.voyage && !state.aboard && !!state.loc; }
function renderPc98() {
  $("app").classList.toggle("m-combat", state.mode === "combat"); $("app").setAttribute("data-tab", pcTab);
  renderTop(); renderSide(); renderCmd(); renderTabs(); pcHits();
}
function renderTop() {
  const sep = '<span class="sep">\u25B8</span>', F = s => `<span class="fancy">${esc(s)}</span>`; let h;   // island and sub-area names in the blackletter
  if (state.voyage) h = `${F(US.atSea)}${sep}${F(ISLANDS[state.voyage.from].short)} \u2192 ${F(ISLANDS[state.voyage.dest].short)}`;
  else if (!state.loc) h = F(US.atSea);
  else if (state.aboard) h = `${F(ISLANDS[state.loc].name)}${sep}${F(US.yourShip)}`;
  else { const I = ISLANDS[state.loc], A = I.areas[state.area], dg = dangerText(A); const dv = delveText(); h = `${F(I.name)}${sep}${F(A.name)}${dv ? ` &middot; <span class="depth">${esc(dv)}</span>` : ""}${dg ? ` <span class="danger">${esc(dg)}</span>` : ""}`; }
  $("topLoc").innerHTML = h; $("clockBox").textContent = timeText();
}
// Collapsible sections: a gold title bar that folds its body; the closed keys are kept in settings.collapsed.
const pcSec = (key, title, body) => `<div class="sec${(settings.collapsed || {})[key] ? " closed" : ""}" data-sec="${key}"><h3 class="sech" data-fold="${key}">${title}</h3>${body}</div>`;
function pcWireFold(root) { root.querySelectorAll("[data-fold]").forEach(x => { x.onclick = () => { const k = x.getAttribute("data-fold"); settings.collapsed = Object.assign({}, settings.collapsed); settings.collapsed[k] = !settings.collapsed[k]; if (!settings.collapsed[k]) delete settings.collapsed[k]; saveSettings(); render(); }; }); }
// People: PEOPLE lists names only. Clicking one logs their intro and puts their openers (conversation labels) plus a "Leave them be" line
// inline under the text. pcPerson is UI state only (not saved); it clears when they leave, you move, or anything else starts.
let pcPerson = null;
const scopeNpc = (s, id) => String(s).replace(/\[((?:npc|Npc)\w*|liketag|disliketag)\]/g, `[$1:${id}]`);   // unscoped NPC tags point at this NPC
function pcOpenPerson(id) {
  pcTab = "story";
  const talks = serviceActions().filter(a => a.kind === "talk" && a.npc === id && !a.why);
  if (talks.length === 1) { pcPerson = null; onAction("talk:" + id + ":" + talks[0].conv); return; }   // one conversation: go straight in (its own opening line), no intro page first
  pcPerson = id; const d = NPCS[id];
  log("*" + prose(scopeNpc(d.intro || US.npcIntroMissing(npcName(id).toLowerCase()), id)) + "*"); render();
}
function personChoices() {
  if (!pcPerson) return null; const id = pcPerson;
  const open = serviceActions().filter(a => a.kind === "talk" && a.npc === id).map(a => ({ text: a.text, ok: !a.why, why: a.why, h: a.h, id: "talk:" + a.npc + ":" + a.conv }));
  open.push({ text: prose(scopeNpc(US.leaveNpc, id)), ok: true, id: "leave" });
  return { html: open.map((c, n) => choiceLine(c, n, c.id)).join(""), pick: x => {
    const c = open.find(o => o.id === x); pcPerson = null;
    if (x === "leave") { render(); return; }
    log(US.youName + ": " + plain(c.text)); onAction(x); } };
}
function renderSide() {
  const S = $("side"), free = pcFree(), off = free ? null : US.pcNotNow, sv = pcAshore() ? serviceActions() : [];
  const b = (txt, why, id, extra) => `<button class="plink" data-id="${id}"${why ? " disabled" : ""}>${txt}${extra || ""}${why ? `<span class="why">${esc(why)}</span>` : ""}</button>`;
  let places = "";
  if (pcPerson && (!pcAshore() || npcsHere().indexOf(pcPerson) < 0)) pcPerson = null;
  if (state.voyage || !state.loc) places = `<div class="small"></div>`;
  else if (state.aboard) places = `<div class="here">${US.yourShip}</div>` + seaOptions().map(t => b(esc(t.name), off || t.why, "t" + t.dest, ` <span class="h">${t.h}h</span>`)).join("") +
    b(esc(US.goAshore(ISLANDS[state.loc].areas[ISLANDS[state.loc].dock].name)), off, "disembark");
  else { const A = ISLANDS[state.loc].areas[state.area], ar = areaOptions();
    const dgHere = dangerText(A); const dvHere = delveText(); places = `<div class="here">${esc(A.name)}${dvHere ? ` <span class="depth">${esc(dvHere)}</span>` : ""}${dgHere ? ` <span class="danger">${esc(dgHere)}</span>` : ""}</div>` + (ar.length ? ar.map(a => a.back ? b(esc(a.text), off, "delveback", ` <span class="h">${a.h}h</span>`) : b(esc(a.name) + (a.danger ? ` <span class="danger">${esc(a.danger)}</span>` : ""), off || a.why, "g" + a.id, a.h ? ` <span class="h">${a.h}h</span>` : "")).join("") : `<div class="small">${US.noPlaces}</div>`); }
  let people = "";
  if (pcAshore()) { const ids = npcsHere();
    const away = npcAround().filter(n => !n.here).map(n => `<div class="small">${esc(US.elsewhere(n.name, n.areaName))}</div>`).join("");   // the ones you know who are elsewhere on the island now
    people = (ids.length ? ids.map(n => `<button class="plink person${pcPerson === n ? " on" : ""}" data-person="${n}"${off ? " disabled" : ""}><span class="pn">${esc(npcName(n))}</span></button>`).join("") : `<div class="small">${US.nobody}</div>`) + away; }
  else people = `<div class="small">${US.nobody}</div>`;
  const here = sv.filter(a => a.kind !== "talk" && a.kind !== "board").map(a => b(esc(a.text), off || a.why, a.kind === "hunt" ? "hunt:" + a.key : a.kind === "explore" ? "explore" : a.kind === "voy" ? "voy:" + a.dest : a.kind === "charter" ? "charter:" + a.dest : "s" + a.i, a.h ? ` <span class="h">${a.h}h</span>` : "")).join("");
  S.innerHTML = pcSec("places", US.placesH, places) + pcSec("people", US.peopleH, people) + (here ? pcSec("here", US.hereH, here) : "");
  S.querySelectorAll("button[data-id]").forEach(x => { x.onclick = () => { pcPerson = null; onAction(x.getAttribute("data-id")); }; });
  S.querySelectorAll("button[data-person]").forEach(x => { x.onclick = () => pcOpenPerson(x.getAttribute("data-person")); }); pcWireFold(S);
}
function renderCmd() {
  const p = state.player, free = pcFree(), ashore = pcAshore(), h = free ? curHand() : null, I = state.loc ? ISLANDS[state.loc] : null;
  const restOk = free && (state.aboard || (ashore && h && h.kind !== "ship" && h.kind !== "ambush"));
  const V = [
    ["look", US.vLook, ashore ? null : (state.voyage || state.aboard ? US.pcAtSea : US.pcNotNow)],
    ["map", US.mapBtn.toUpperCase(), ashore ? null : (state.voyage || state.aboard ? US.pcAtSea : US.pcNotNow)],
    ["move", US.vMove, free && !state.voyage ? null : US.pcNotNow],
    ["rest", state.aboard ? US.vSleep : US.vRest, restOk ? null : US.pcNotNow],
    ["items", US.vItems, null], ["self", US.vSelf, null],
    ["relieve", US.vRelieve, free ? relieveWhy(p) : US.pcNotNow, "lust"],
    ["ship", state.aboard ? US.vAshore : US.vShip, free && (state.aboard || (ashore && state.area === I.dock && !state.flags.ship_stolen)) ? null : state.flags.ship_stolen && !state.aboard ? US.shipStolen : US.pcNotNow],
  ];
  $("cmdstrip").innerHTML = `<span class="cmdlbl">${US.commandH}</span>` + V.map(([id, txt, why, cls]) => `<button class="verb ${cls || ""}" data-v="${id}" title="${esc(why || (id === "relieve" ? US.relieveTip : ""))}"${why ? " disabled" : ""}>${esc(txt)}</button>`).join("") +
     "";
  $("cmdstrip").querySelectorAll("[data-v]").forEach(x => { x.onclick = () => pcVerb(x.getAttribute("data-v")); });
  const C = $("combatCmds");
  if (state.mode === "combat") { C.innerHTML = (canFlee() ? `<button data-id="flee">${esc(US.flee(statOf(p, "grace") + statOf(p, "luck")))}</button>` : "") + `<button data-id="surrender">${surrenderArmed ? US.surrenderConfirm : US.surrender}</button>`;
    C.querySelectorAll("[data-id]").forEach(x => { x.onclick = () => onAction(x.getAttribute("data-id")); }); }
  else C.innerHTML = "";
}
function pcPing(id) { const el = $(id); el.classList.remove("ping"); void el.offsetWidth; el.classList.add("ping"); setTimeout(() => el.classList.remove("ping"), 600); }
function pcVerb(v) {
  if (v !== "items" && v !== "self") pcPerson = null;   // any verb that acts closes the person view
  if (v === "items") return showLook("pack");
  if (v === "self") return showLook("body");
  if (v === "move") { pcTab = "places"; if ((settings.collapsed || {}).places) { delete settings.collapsed.places; saveSettings(); } render(); pcPing("side"); return; }
  if (v === "look") return onAction("lookaround");
  if (v === "map") { showMap(); return; }
  if (v === "relieve") return onAction("relieve");
  if (v === "rest") { if (state.aboard) return onAction("shipsleep"); rest(); render(); return; }
  if (v === "ship") return onAction(state.aboard ? "disembark" : "board");
}
function renderTabs() {
  $("tabs").innerHTML = [["story", US.tabStory], ["status", US.tabStatus], ["places", US.tabPlaces]].map(([id, l]) => `<button data-t="${id}" class="${pcTab === id ? "on" : ""}">${esc(l)}</button>`).join("");
  $("tabs").querySelectorAll("[data-t]").forEach(x => { x.onclick = () => { pcTab = x.getAttribute("data-t"); render(); }; });
}
function sheetPc98() {   // STATUS: foldable sections. Bars, libido and stats; form; afflictions (statuses, curses, kinks); passives. Tags only in the Debug view.
  const p = state.player, d = derive(p), li = (name, text) => `<div class="small curse" title="${esc(text)}"><b>${esc(name)}</b>: ${esc(text)}</div>`;
  const tags = [...d.tags].filter(t => ["taur", "winged", "tailed", "passing", "mixed", "monstrous", "small", "large", "corrupt", "furred", "horned", "elf", "orc"].includes(t));
  const act = new Set(d.passives.filter(x => checkCond(x.cond, p)).map(x => x.id));
  const aff = Object.keys(Object.assign({}, STATUSES, state.status || {})).filter(hasStatus).map(id => { const I = statusInfo(id); return li(I.name, I.text + " (" + US.hoursLeft(Math.max(1, Math.ceil(I.until - state.clock))) + ")"); })
    .concat(shownCurses(p).map(id => li(curseName(id), curseBrief(id))), shownKinks(p).map(id => li(KINKS[id].name, kinkBrief(id)))).join("");
  $("sheet").innerHTML = pcSec("status", US.statusH, `<div class="pcname">${esc(nameNote() || US.you)}</div><div class="small">${esc(raceLabel(p))}</div>
      ${levelHtml(p)}${bar(US.hp, p.hp, d.maxHp, "f-hp")}${bar(US.lust, p.lust, maxLust(p), "f-lust")}${bar(lore("{{Corruption|" + US.corruption + "}}"), p.corruption, 100, "f-corr")}
      <div class="small"><span title="${US.libidoTip(Math.max(1, Math.round(p.libido * LIB_HOURLY)))}">${US.libido}: <b>${Math.round(p.libido)}${capOf(p, "libido") !== STAT_CAP_DEFAULT ? `<small class="cap">/${capOf(p, "libido")}</small>` : ""}</b></span> &nbsp; ${US.coin}: <b>${Math.round(p.coin)}</b></div>${statsHtml(p)}`) +
    pcSec("form", US.formH, `<div class="small">${esc(bodyFormLine(p))}</div>${dbgView() ? `<div style="margin:4px 0">${tags.map(t => `<span class="tag-pill${t === "corrupt" ? " corr" : ""}">${t}</span>`).join("")}</div>` : ""}`) +
    (aff ? pcSec("afflictions", US.effectsH, aff) : "") + (devMode() ? tfProgressHtml(p, d) : "") +
    pcSec("passives", US.passives, `<div class="small">${d.passives.length ? d.passives.map(x => `<div style="${act.has(x.id) ? "" : "opacity:.45"}">&bull; ${corr(esc(x.text))}</div>`).join("") : US.none}</div>`);
  pcWireFold($("sheet"));
}
function bodyFormLine(p) {   // BODY section: size word, build, and the single dominant species (origin if the body is still human)
  const d = derive(p), size = sizeOf(p).id;
  const build = buildName(p);
  const keys = Object.keys(d.species || {}).sort((a, b) => d.species[b] - d.species[a] || (a < b ? -1 : 1));
  const top = keys[0], sp = (!top || top === "human" || !d.nonhuman) ? ((ORIGINS[p.origin] && ORIGINS[p.origin].label) || "human") : (SPECIES_LABEL[top] || top);
  return size + " \u00b7 " + build + " \u00b7 " + sp;
}
function sceneInline() {   // PC-98: scene / creation choices (or a new run after a bad end) as numbered transcript lines; Continue becomes "1. Continue"
  const end = state.mode === "end", create = state.mode === "create";
  const items = end ? endItems().map(x => ({ id: x.id, text: x.text + (x.badges.length ? " (" + x.badges.join(", ") + ")" : ""), ok: true }))
    : create ? createChoices().map(c => ({ id: "cc:" + c.id, text: c.text, ok: true }))
    : sceneChoices().map(c => ({ id: "c" + c.i, text: c.text, ok: c.ok, why: c.why, badges: (c.check ? [US.checkBadge(c.check.label, c.check.dc, c.check.pct)] : []).concat(c.h ? [`+${c.h}h`] : [], c.corr ? [`+${c.corr} Corruption`] : []) }));
  const html = (create ? (typeof createNameField === "function" ? createNameField() : "") : "") + items.map((c, n) => `<button class="dchoice${c.ok ? "" : " off"}" data-id="${c.id}"${c.ok ? "" : " disabled"}><span class="dnum">${n + 1}.</span> ${esc(c.text)}${(c.badges || []).length ? ` <span class="dcheck">[${corr(esc(c.badges.join(", ")))}]</span>` : ""}${c.ok ? "" : ` <span class="why">${esc(c.why)}</span>`}</button>`).join("");
  const only = !end && items.length === 1 && items[0].ok && items[0].text === "Continue";   // nothing to choose: the blinking arrow is the prompt
  return { html, more: only ? items[0].id : null, pick: id => onAction(id) };
}
function pcHits() {   // a short flash when HP drops (yours on STATUS, the foe's on its panel)
  const now = { me: state.player.hp, foe: state.combat && state.combat.enemy ? state.combat.enemy.hp : null };
  if (pcLast) { if (now.me < pcLast.me) pcFlash("sheet"); if (now.foe != null && pcLast.foe != null && now.foe < pcLast.foe) pcFlash("combatPanel"); }
  pcLast = now;
}
function pcFlash(id) { const el = $(id); el.classList.remove("hit"); void el.offsetWidth; el.classList.add("hit"); setTimeout(() => el.classList.remove("hit"), 320); }
function pcKeys(e) {   // 1-9 pick the numbered lines (inline dialogue lines in both looks; scene lines in PC-98); Esc closes a menu
  if (e.key === "Escape" && !$("overlay").classList.contains("hidden")) { const c = $("ovClose"); if (c) { e.preventDefault(); c.click(); } return; }
  const more = $("log").querySelector(".morebtn");
  if (more && (e.key === "1" || ((e.key === " " || e.key === "Enter") && !/BUTTON|INPUT|SELECT|TEXTAREA/.test((e.target && e.target.tagName) || ""))) && $("overlay").classList.contains("hidden")) { e.preventDefault(); more.click(); return; }
  if (!state || !/^[1-9]$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (!$("overlay").classList.contains("hidden") || /INPUT|SELECT|TEXTAREA/.test((e.target && e.target.tagName) || "")) return;
  if (state.mode === "combat" && state.combat) { e.preventDefault(); if (state.combat.me.hand[+e.key - 1]) { playCard(+e.key - 1); render(); } return; }   // 1-9 play the card in that hand position
  const inl = [...document.querySelectorAll("#log .ichoices button, #talkLog .ichoices button")]; if (!inl.length && !isPc98()) return;
  const b = (inl.length ? inl : [...$("choiceCards").querySelectorAll("button")])[+e.key - 1]; if (b && !b.disabled) { e.preventDefault(); b.click(); }
}
