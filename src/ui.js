let surrenderArmed = false, surrenderTimer = null;

// ======================================================================
// UI  (DOM glue; the engine never touches the DOM)
// ======================================================================
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// Corruption is rare, and every place it is applied or shown goes through corr(): ONE css class, `.corr`.
// Engine strings may mark spans with {c}...{/c}; bare words (Corruption, corrupt, corrupted, corruption) are caught automatically.
const corr = s => String(s).replace(/\{c\}([\s\S]*?)\{\/c\}/g, '<span class="corr">$1</span>')
  .replace(/(^|[^\w>-])((?:Corruption|corruption|corrupt(?:ed|ion|ing)?))(?![\w-]*<\/span>)/g, (m, a, w) => a + '<span class="corr">' + w + "</span>");
// Hover lore: {{Name}} or {{Name|shown words}} in any text becomes a dotted span; hovering (tap on a phone) shows its FS.lore entry. The id is an index,
// so the corr() pass can't touch it. An unknown name is shown as plain text.
const LORE_IDS = Object.keys(LORE);
const lore = s => String(s).replace(/\{\{([^}|]+)(?:\|([^}]+))?\}\}/g, (m, name, shown) => { const id = LORE_AKA[name.trim().toLowerCase()];
  return id ? `<span class="lore" data-lore="${LORE_IDS.indexOf(id)}">${shown || name}</span>` : (shown || name); });
const unlore = s => String(s).replace(/\{\{([^}|]+)(?:\|([^}]+))?\}\}/g, (m, name, shown) => shown || name);
const fmt = s => corr(lore(esc(s))).replace(/~~([^~]+)~~/g, "<s>$1</s>").replace(/\*([^*]+)\*/g, "<em>$1</em>").replace(/\n/g, "<br>");   // ~~struck~~: a speech filter's original line
const plain = s => unlore(String(s).replace(/\{\/?c\}/g, ""));
let debugOn = false, urlDev = false;
// Dev mode (shows the transformation-progress panel and the Debug button): the Settings checkbox, or a #dev... URL hash.
const devMode = () => !!(settings.dev || urlDev);
const dbgView = () => debugOn && devMode();   // internal tags and ids are shown only with the Debug view on

function bar(label, v, max, cls) {
  return `<div class="bar"><div class="lbl"><span${cls === "f-corr" ? ' class="corr"' : ""}>${label}</span><span>${Math.round(v)}/${Math.round(max)}</span></div><div class="track"><div class="fill ${cls}" style="width:${clamp(max ? (v / max) * 100 : 0, 0, 100)}%"></div></div></div>`;
}
function statsHtml(p) {   // effective stats: base plus curse modifiers (a modified stat is outlined and explained on hover)
  return `<div class="stats">${STATS.map(s => { const v = statOf(p, s), mod = v - (p.stats[s] || 0), cap = capOf(p, s), capShown = cap < STAT_CAP_DEFAULT || v > STAT_CAP_DEFAULT;   // a raised cap (gear, species) stays quiet until the value passes the default; a lowered one shows
    return `<div class="stat${mod ? " modded" : ""}" title="${esc(STAT_USE[s] + (mod ? " (base " + p.stats[s] + ", other " + (mod > 0 ? "+" : "") + mod + ")" : "") + (capShown ? " (cap " + cap + ")" : ""))}"><span>${STAT_NAMES[s]}</span><b>${v}${capShown ? `<small class="cap">/${cap}</small>` : ""}</b></div>`; }).join("")}</div>`;
}
function recordsHtml() {   // read-only, ONE record: what your character understands about themselves now (the original is hidden backend truth), then your standing
  const R = recordLines();
  return `<div class="rec cur" id="recCur"><b>Your record</b>${R.record.map(l => `<div>${esc(l)}</div>`).join("")}<div style="margin-top:6px">${R.now.map(l => `<div>${esc(l)}</div>`).join("")}</div></div>${standingHtml()}`;
}
// Standing (moved here from the sidebar): factions (state.rep, -100..+100, plus any bounty on you) and people (NPCs you have met: how they feel about you).
function standingHtml() {
  const p = state.player, line = (name, val) => `<div class="small"><b>${esc(name)}</b>: ${esc(val)}</div>`;
  const facs = Object.keys(FACTIONS).map(f => { const n = clamp(Math.round((state.rep || {})[f] || 0), -100, 100), b = bountyOf(f, p);
    return line(FACTIONS[f], `${repWord(n)} (${n > 0 ? "+" : ""}${n})`) + (FACTION_DESC[f] ? `<div class="small"><i>${esc(FACTION_DESC[f])}</i></div>` : "") + (b > 0 ? `<div class="small">${esc(US.standingNotoriety(FACTIONS[f], notorietyWord(b), b))}</div>` : ""); }).join("");
  const ppl = Object.keys(NPCS).filter(id => { const r = (state.npcs || {})[id]; return r && ((r.talks || 0) > 0 || r.named) && npcUnlocked(id); })
    .map(id => line(npcName(id), relWord(npcRec(id).affection || 0))).join("") || `<div class="small">${esc(US.standingNone)}</div>`;
  return `<div class="rec" id="recStanding" style="margin-top:8px"><b>${US.standingH}</b><div class="small" style="margin-top:4px"><i>${US.standingFactions}</i></div>${facs}<div class="small" style="margin-top:4px"><i>${US.standingPeople}</i></div>${ppl}</div>`;
}
function statusHtml() {
  const on = Object.keys(Object.assign({}, STATUSES, state.status || {})).filter(hasStatus); if (!on.length) return "";
  return `<h3 style="margin-top:12px">${US.status}</h3>` + on.map(id => { const I = statusInfo(id); return `<div class="small curse" title="${esc(I.text)}"><b>${esc(I.name)}</b>: ${esc(I.text)} (${US.hoursLeft(Math.max(1, Math.ceil(I.until - state.clock)))})</div>`; }).join("");
}
// Afflictions: a curse or kink is listed only once it has done something (felt, src/player.js); the line is its short brief, the full text is Debug view only.
// Orientation kinks (straight / gay) are not afflictions: orientation shows on its own line.
const shownCurses = p => (p.curses || []).filter(id => CURSES[id] && (dbgView() || felt(p, id)));
const shownKinks = p => (p.kinks || []).filter(k => KINKS[k] && !KINKS[k].orient && (dbgView() || felt(p, "kink:" + k)));
const curseBrief = id => CURSES[id].brief || CURSES[id].text;
const kinkBrief = k => KINKS[k].brief || String(KINKS[k].text).split(/(?<=\.)\s/)[0];
function cursesHtml(p) {
  const cs = shownCurses(p);
  return cs.length ? `<h3 style="margin-top:12px">${US.curses}</h3>` + cs.map(id => `<div class="small curse" data-tip="curse:${esc(id)}"><b>${esc(curseName(id))}</b>: ${esc(curseBrief(id))}${dbgView() && (CURSES[id].tags || []).length ? ` <span class="ctags">[${esc(CURSES[id].tags.join(", "))}]</span>` : ""}</div>`).join("") : "";
}
function kinksHtml(p) {
  const ks = shownKinks(p);
  return ks.length ? `<h3 style="margin-top:12px">${US.kinks}</h3>` + ks.map(id => `<div class="small curse" title="${esc(dbgView() ? KINKS[id].text : kinkBrief(id))}"><b>${esc(KINKS[id].name)}</b>: ${esc(kinkBrief(id))}</div>`).join("") : "";
}
// level and XP (they belong to the mind); a waiting level pick shows a button that opens the choice
const levelHtml = c => `<div class="xpthin" aria-hidden="true"><span style="width:${clamp(Math.round(100 * (c.xp || 0) / xpNeed(c.level || 1)), 0, 100)}%"></span></div>` + (c === state.player && c.levelPending > 0 && state.mode === "explore" ? `<button class="lvpick" onclick="FS.openLevelUp()">${esc(US.levelPickBtn(c.levelPending))}</button>` : "");   // thin, unlabelled
function whereHtml() {
  if (state.voyage) return `<b>${US.atSea}</b><br>${esc(prose(SEA.desc))}`;
  const I = ISLANDS[state.loc]; if (!I) return `<b>${US.atSea}</b>`;
  if (state.aboard) return `<b>${US.yourShip}</b> &middot; ${US.dockedAt} ${esc(I.name)}<br>${esc(prose(SHIP.desc))}`;
  const dg = dangerText(I.areas[state.area]);
  const dv = delveText();
  return `<b>${esc(I.name)}</b> &middot; ${esc(I.areas[state.area].name)}${dv ? ` &middot; <span class="depth">${esc(dv)}</span>` : ""}${dg ? ` <span class="danger ${esc(dangerLevel(I.areas[state.area]))}">${esc(dg)}</span>` : ""}<br>${lore(esc(I.desc))}${islandNotes().map(n => `<div style="margin-top:4px">${esc(n)}</div>`).join("")}`;
}
function renderSheet() {
  if (isPc98()) return sheetPc98();
  const p = state.player, d = derive(p), mods = getMods(p);
  const tags = [...d.tags].filter(t => ["taur", "winged", "tailed", "passing", "mixed", "monstrous", "small", "large", "corrupt", "furred", "horned", "elf", "orc"].includes(t));
  const act = new Set(d.passives.filter(x => checkCond(x.cond, p)).map(x => x.id));
  const where = whereHtml();
  $("sheet").innerHTML = `<h3>${esc(nameNote() || US.you)} <span class="small">the ${esc(raceLabel(p))}</span></h3>
    <div class="small" id="clockTxt">${esc(timeText())}</div>
    ${bar(US.hp, p.hp, d.maxHp, "f-hp")}${bar(US.lust, p.lust, maxLust(p), "f-lust")}${bar(lore("{{Corruption|" + US.corruption + "}}"), p.corruption, 100, "f-corr")}
    ${levelHtml(p)}
    <div class="small">${US.coin}: <b>${p.coin}</b>${state.debt ? ` (${US.debtNow(state.debt)})` : ""} &nbsp; <span title="${US.libidoTip(Math.max(1, Math.round(p.libido * LIB_HOURLY)))}">${US.libido}: <b>${Math.round(p.libido)}${capOf(p, "libido") !== STAT_CAP_DEFAULT ? `<small class="cap">/${capOf(p, "libido")}</small>` : ""}</b></span> &nbsp; ${US.body}: ${d.bodyType} &nbsp; ${US.pronouns}: ${esc(proLabel(p.pro))} &nbsp; ${US.orientLbl}: ${esc(ORIENTATIONS[p.orient] || p.orient)}</div>
    ${statsHtml(p)}
    ${dbgView() ? `<div style="margin:6px 0">${tags.map(t => `<span class="tag-pill${t === "corrupt" ? " corr" : ""}">${t}</span>`).join("")}</div>` : ""}
    ${statusHtml()}${cursesHtml(p)}${kinksHtml(p)}
    ${devMode() ? tfProgressHtml(p, d) : ""}
    <div class="small" style="margin-top:8px">${Object.keys(p.items).filter(k => p.items[k] > 0).map(k => "&bull; " + esc(ITEMS[k].name)).join("<br>") || US.noItems}</div>
    <h3 style="margin-top:12px">${US.passives}</h3>
    <div class="small">${d.passives.length ? d.passives.map(x => `<div style="${act.has(x.id) ? "" : "opacity:.45"}">&bull; ${corr(esc(x.text))}</div>`).join("") : US.none}</div>
    <h3 style="margin-top:12px">${US.where}</h3><div class="small">${where}</div>
    <div style="margin-top:10px"><button id="btnLook2" style="width:100%">${US.lookSelf}</button></div>`;
  $("btnLook2").onclick = () => showLook();
}
function tfProgressHtml(p, d) {
  const rows = Object.keys(FORMS).filter(f => f !== "human").map(f => {
    const have = d.species[f] || 0, press = state.tfPressure[f] || 0;
    const total = Object.keys(FORMS[f].parts).filter(sl => PARTS[sl][FORMS[f].parts[sl]].species === f).length;
    if (!have && !press) return "";
    const pips = Array.from({ length: total }, (_, i) => `<i class="${i < have ? "on" : ""}"></i>`).join("");
    return `<div class="tfrow" data-form="${f}"><span class="tfname">${esc(SPECIES_LABEL[f])}</span><span class="pips">${pips}</span><span class="small">${have}/${total} parts &middot; pressure ${Math.round(press)}/${TF_PRESSURE_THRESHOLD}${have >= ATTUNE_PARTS ? " &middot; <b>attuned</b>" : ""}</span></div>`;
  }).join("");
  return rows ? `<h3 style="margin-top:12px">${US.tfProgress} <span class="small">${US.dev}</span></h3>${rows}` : "";
}
// The log is one continuous transcript. Dialogue (Disco style): "NAME: line" shows the name in caps and colour, "*WHO: line*" is a body voice,
// "YOU: line" is your echoed pick. While talking, the numbered choices are plain lines at the end of the text, and older exchanges are dimmed.
const SPEAKER = /^([A-Z][A-Z0-9 '.-]{1,40}): ([\s\S]*)$/, VOICE = /^\*([A-Z][A-Z0-9 '.-]{1,40}): ([\s\S]*)\*$/;
function logLine(m, cls) {
  let k = SPEAKER.exec(m);
  if (k) return `<p class="tl ${k[1] === US.youName ? "you" : "npc"}${cls}"><span class="who">${esc(k[1])}</span>${esc(US.sep)}${fmt(k[2])}</p>`;
  k = VOICE.exec(m);
  if (k) return `<p class="tl voice${cls}"><span class="who">${esc(k[1])}</span>${esc(US.sep)}<em>${fmt(k[2])}</em></p>`;
  if (m.charAt(0) === "~") return `<p class="sys${cls}">${fmt(m.slice(1))}</p>`;
  return `<p class="${m.charAt(0) === "*" && m.length < 90 ? "sys" : ""}${cls}">${fmt(m)}</p>`;
}
// Auto-scroll: any new text (or a new set of choices) snaps the view to the bottom; a re-render with nothing new keeps where you scrolled to.
let logSig = "";
function keepOrSnap(el, sig, prevTop) { if (sig !== el.dataset.sig) { el.dataset.sig = sig; el.scrollTop = el.scrollHeight; requestAnimationFrame(() => { el.scrollTop = el.scrollHeight; }); } else el.scrollTop = prevTop; }
function renderLog() {
  const L = $("log"), ch = inlineChoices(), n = state.log.length, top = L.scrollTop;
  let cut = -1; if (ch && ch.dim) for (let i = n - 1; i >= 0; i--) if (state.log[i].indexOf(US.youName + ": ") === 0) { cut = i; break; }
  let html = state.log.map((m, i) => logLine(m, (i < cut ? " old" : "") + (i === n - 1 ? " last" : ""))).join("");
  if (ch && ch.more) html = html.replace(/<\/p>$/, ` <button class="morebtn" data-id="${ch.more}" title="${esc(US.continueTip)}" aria-label="${esc(US.continueTip)}">\u25BC</button></p>`);   // only "Continue": the blinking arrow is the prompt
  else if (ch) html += `<div class="ichoices">${ch.html}</div>`;
  L.innerHTML = html;
  if (ch) L.querySelectorAll(".ichoices button[data-id], .morebtn").forEach(b => { b.onclick = () => ch.pick(b.getAttribute("data-id")); });
  keepOrSnap(L, n + "|" + (state.log[n - 1] || "") + "|" + (ch ? ch.html.length : 0), top);
}
function choiceLine(c, n, id) {   // one numbered inline choice: text, check odds, the reason it is greyed
  const ck = c.check ? ` <span class="dcheck${c.check.red ? " red" : ""}">[${esc(US.talkCheck(c.check))}]</span>` : c.h ? ` <span class="dcheck">[${c.h}h]</span>` : "";
  return `<button class="dchoice${c.voice ? " voice" : ""}${c.ok ? "" : " off"}" data-id="${esc(id)}"${c.ok ? "" : " disabled"}><span class="dnum">${n + 1}.</span> ${fmt(c.text)}${ck}${c.ok ? "" : ` <span class="why">${esc(c.why)}</span>`}</button>`;
}
function inlineChoices() {   // talk choices, or (PC-98) the person view: openers plus "Leave them be"
  if (isPc98() && (state.mode === "scene" || state.mode === "end" || state.mode === "create")) return sceneInline();   // PC-98: scene, creation and event choices are inline too
  return typeof personChoices === "function" ? personChoices() : null;
}
function cardFace(id, F, i) {   // the card's inner HTML (also used for the dissolve's old card and the Deck tab)
  const c = CARDS[id], type = cardType(id), cd = F ? cdLeft(F, id) : 0;
  const tx = corr(lore(esc(c.text))).replace(/\b(Exhaust|Unplayable|Clear your head|Ignores block|Cooldown \d+|Wound up a turn ahead)\b/g, '<span class="kw">$1</span>');
  const kf = c.kink ? cardFlavor(id) : "";
  return `<div class="nm${id.length > 13 ? " xlong" : id.length > 9 ? " long" : ""}"><span>${esc(id)}</span></div><div class="band">${esc(c.core || TYPE_LABEL[type])}${cd ? " · " + US.ready(cd) : ""}</div><div class="art"><div class="cost">${i == null ? (c.cd || "") : i + 1}</div>${TYPE_GLYPH[type]}</div><div class="tx">${tx}${kf ? `<div class="kf">${esc(kf)}</div>` : ""}</div><div class="src">${corr(esc(cardSource(id)))}</div>`;
}
function cardEl(id, i, cb) {
  const c = CARDS[id], type = cardType(id), sexual = isSexual(id), comp = isCompelled(id), cd = cdLeft(cb.me, id);
  const d = document.createElement("div");
  d.className = "card " + type + (c.unplayable ? " unplayable" : "") + (sexual ? " sexual" : "") + (cd ? " cant" : "") + (comp ? " compelled" : "");
  d.setAttribute("data-tip", "card:" + id); if (comp) d.setAttribute("data-tipx", "Compelled: you must play this.");   // the tags and rules show on a long hover / long press (tipHtml)
  d.innerHTML = cardFace(id, cb.me, i);
  if (cb.flash && cb.flash.indexOf(i) >= 0) d.classList.add("fresh");
  d.onclick = () => { if (tipEat()) return; playCard(i); render(); };
  return d;
}
// ---- tooltips: one floating box. Lore spans show on hover (tap on touch); [data-tip] elements (cards, status chips, Deck tab cards) show on a long hover / long press.
const TIP_HOLD = 550, LORE_HOLD = 150;
let tipTimer = null, tipEaten = 0;
const tipEat = () => { if (Date.now() - tipEaten < 600) { tipEaten = 0; return true; } return false; };   // a long press that opened a tip should not also play the card
function tagsHtml(list) { return list.length ? `<div class="tiptags">${list.map(x => `<div><b class="tg">${esc(x.t)}</b> ${fmt(x.text)}</div>`).join("")}</div>` : ""; }
function tipHtml(el) {
  if (el.hasAttribute("data-lore")) { const id = LORE_IDS[+el.getAttribute("data-lore")]; return id ? `<b>${esc(id)}</b><div>${fmt(LORE[id].text)}</div>` : ""; }
  const k = el.getAttribute("data-tip") || "", i = k.indexOf(":"), kind = k.slice(0, i), id = k.slice(i + 1), x = el.getAttribute("data-tipx");
  if (kind === "card" && CARDS[id]) { const c = CARDS[id], T = cardTip(id), kf = c.kink ? cardFlavor(id) : "";
    return `<b>${esc(id)}</b> <span class="small">${esc(c.core || TYPE_LABEL[cardType(id)])}${c.cd ? " · " + esc(US.cdTag(c.cd)) : ""}</span><div>${fmt(c.text)}</div>${kf ? `<div class="small"><i>${esc(kf)}</i></div>` : ""}${x ? `<div class="small">${esc(x)}</div>` : ""}
      ${tagsHtml(T.tags)}${T.stat.length ? `<div class="tipstat"><b>${US.tipStats}</b>${T.stat.map(l => `<div>${esc(l)}</div>`).join("")}</div>` : ""}<div class="small">${US.tipFrom}: ${corr(esc(cardSource(id)))}</div>`; }
  if (kind === "curse" && CURSES[id]) return dbgView() ? `<b>${esc(curseName(id))}</b><div>${fmt(CURSES[id].text)}</div>${tagsHtml((CURSES[id].tags || []).map(t => ({ t, text: TAGS[t].text })))}` : `<b>${esc(curseName(id))}</b><div>${esc(curseBrief(id))}</div>`;
  if (kind === "text") return fmt(id);
  return "";
}
function tipBox() { let t = $("fsTip"); if (!t) { t = document.createElement("div"); t.id = "fsTip"; document.body.appendChild(t); } return t; }
function showTip(el, x, y) {
  const h = tipHtml(el); if (!h) return; const t = tipBox(); t.innerHTML = h; t.className = "show";
  const r = el.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, tw = Math.min(300, W - 16);
  t.style.maxWidth = tw + "px"; const bw = t.offsetWidth, bh = t.offsetHeight;
  let left = clamp((x != null ? x : r.left + r.width / 2) - bw / 2, 8, W - bw - 8), top = r.top - bh - 8; if (top < 8) top = Math.min(H - bh - 8, r.bottom + 8);
  t.style.left = left + "px"; t.style.top = top + "px";
}
function hideTip() { clearTimeout(tipTimer); const t = $("fsTip"); if (t) t.className = ""; }
const tipTarget = e => e.target && e.target.closest ? e.target.closest(".lore, [data-tip]") : null;
function wireTips() {
  document.addEventListener("mouseover", e => { const el = tipTarget(e); if (!el || e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return;
    clearTimeout(tipTimer); tipTimer = setTimeout(() => showTip(el), el.classList.contains("lore") ? LORE_HOLD : TIP_HOLD); });
  document.addEventListener("mouseout", e => { const el = tipTarget(e); if (el && !(e.relatedTarget && el.contains(e.relatedTarget))) hideTip(); });
  document.addEventListener("touchstart", e => { const el = tipTarget(e); hideTip(); if (!el || el.classList.contains("lore")) return;
    tipTimer = setTimeout(() => { showTip(el); tipEaten = Date.now(); }, TIP_HOLD); }, { passive: true });
  document.addEventListener("touchend", () => clearTimeout(tipTimer), { passive: true });
  document.addEventListener("touchmove", () => clearTimeout(tipTimer), { passive: true });
  document.addEventListener("click", e => { const el = e.target && e.target.closest ? e.target.closest(".lore") : null;   // tapping lore shows it (and does not press what it sits in)
    if (el && (e.pointerType === "touch" || "ontouchstart" in window)) { e.preventDefault(); e.stopPropagation(); showTip(el); } }, true);
  document.addEventListener("scroll", hideTip, true);
}
// ---- the pixel-dither dissolve: the old card is masked away through a 4x4 Bayer pattern, cell by cell, showing the new card under it
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const ditherMask = k => { let r = ""; BAYER4.forEach((v, j) => { if (v >= k) r += `<rect x="${j % 4}" y="${j >> 2}" width="1" height="1"/>`; });
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='4' height='4' shape-rendering='crispEdges'>${r}</svg>`)}")`; };
function dissolveEl(el, delay) {
  let k = 0; const step = () => { k++; const m = ditherMask(k); el.style.webkitMaskImage = m; el.style.maskImage = m; el.style.webkitMaskSize = el.style.maskSize = "8px 8px";
    if (k >= 16) el.remove(); else setTimeout(step, 55); };
  setTimeout(step, delay || 350);
}
function overlayOld(host, fromId, type) { const o = document.createElement("div"); o.className = "card dis " + cardType(fromId) + (type ? " " + type : ""); o.innerHTML = cardFace(fromId); host.appendChild(o); dissolveEl(o); }
// Deck changes outside a fight (or off-hand ones in a fight) show in a small reveal box: old card dissolving into the new one
function showReveal() {
  const q = (state.reveal || []).splice(0, 4); if (!q.length) return;
  let box = $("reveal"); if (!box) { box = document.createElement("div"); box.id = "reveal"; document.body.appendChild(box); }
  box.innerHTML = `<div class="rvh">${esc(US.revealH)}</div><div class="rvrow"></div>`; box.className = "show";
  const row = box.querySelector(".rvrow");
  q.forEach(x => { const w = document.createElement("div"); w.className = "card rv " + cardType(x.to); w.innerHTML = cardFace(x.to); row.appendChild(w); overlayOld(w, x.from); });
  box.onclick = () => { box.className = ""; };
  clearTimeout(showReveal.t); showReveal.t = setTimeout(() => { box.className = ""; if ((state.reveal || []).length) showReveal(); }, 3200);
}
function showBanner() {
  const b = state.banner; if (!b) return; state.banner = null;
  let el = $("fsBanner"); if (!el) { el = document.createElement("div"); el.id = "fsBanner"; document.body.appendChild(el); }
  el.className = ""; void el.offsetWidth; el.className = (b.win ? "win" : "lose") + " show";
  el.innerHTML = `<div class="bp"><b>${esc(b.win ? US.victory : US.defeat)}</b><small>${esc(b.win ? US.byCause[b.cause] || "" : US.lostCause[b.cause] || "")}</small></div>`;
  clearTimeout(showBanner.t); showBanner.t = setTimeout(() => { el.className = b.win ? "win" : "lose"; }, 2200);
}
const iconsHtml = list => list.length ? `<div class="sticons">${list.map(x => `<span class="sti ${x.cls || ""}" data-tip="${esc(x.curse ? "curse:" + x.curse : "text:" + (x.tip || ""))}"><i>${x.g}</i>${esc(x.t)}</span>`).join("")}</div>` : "";
// ---- the talk header (real dialogue): who they are, faction + your rep, how they feel about you (a word), their level, a few status tags,
// and Look / Smell / Compare (free: no time passes). NPC fields: desc, faction, level, look, smell, compare, height, build.
const relWord = n => US.rel[n <= -30 ? 0 : n < -5 ? 1 : n < 10 ? 2 : n < 30 ? 3 : n < 60 ? 4 : 5];
const repWord = n => US.repW[n <= -10 ? 0 : n < 0 ? 1 : n < 5 ? 2 : n < 15 ? 3 : n < 30 ? 4 : 5];
function npcHeightCm(id) { const d = npcDef(id), b = npcBody(id); return b ? derive(b).heightCm : 170; }
function compareLines(id) {
  const d = npcDef(id); if (d.compare) return prose(d.compare);
  const r = derive(state.player).heightCm / npcHeightCm(id);
  const h = r >= 3 ? US.cmp.palmThem : r >= 1.6 ? US.cmp.tower : r >= 1.15 ? US.cmp.taller : r > 0.87 ? US.cmp.even : r > 0.62 ? US.cmp.shorter : r > 0.34 ? US.cmp.towered : US.cmp.palmYou;
  const b = npcBody(id), nb = b ? PARTS.torso[buildOf(b)].name : null, pb = PARTS.torso[buildOf(state.player)];
  let sz = ""; const nm = npcMods(id);   // size category and (unless explicit text is hidden) how you would fit each other: words only
  if (nm) { const me = modsOf(state.player); sz = " " + US.cmp.size(me.cat, nm.cat, SIZE_IDX[me.cat] - SIZE_IDX[nm.cat]);
    if (!settings.hideExplicit) {
      const hin = me.hasPussy ? "vag" : "ass", st = holeState("in", hin, id); if (US.cmp.fitIn[st]) sz += " " + US.cmp.fitIn[st];
      if (me.hasCock) { const hout = nm.hasPussy ? "vag" : "ass", st2 = holeState("out", hout, id); if (US.cmp.fitOut[st2]) sz += " " + US.cmp.fitOut[st2]; } } }
  return prose(h + (nb && pb ? " " + US.cmp.build(pb.name.replace(/ build$/, ""), String(nb).replace(/ build$/, "")) : "") + sz);
}
function talkPeek(kind) {   // Look / Smell / Compare: a line in the log, no time
  const t = state.talk; if (!t) return; const d = npcDef(t.npc);
  const line = kind === "compare" ? compareLines(t.npc) : prose(d[kind] || US.peekNone[kind]);
  log("*" + line + "*"); render();
}
function renderTalkPanel() {
  const P = $("talkPanel"), t = state.mode === "talk" && state.talk, d = t && npcDef(t.npc);
  $("app").classList.toggle("m-talk", !!d); $("talkLog").classList.toggle("hidden", !d);
  if (d) { const L = $("talkLog"), lines = t.lines || [], top = L.scrollTop; let cut = -1;   // the conversation's own log; older exchanges dim
    for (let i = lines.length - 1; i >= 0; i--) if (lines[i].indexOf(US.youName + ": ") === 0) { cut = i; break; }
    const ch = talkChoices().map((c, n) => choiceLine(c, n, "d" + c.i)).join("");   // choices stay inline at the end of the conversation
    L.innerHTML = lines.map((m, i) => logLine(m, (i < cut ? " old" : "") + (i === lines.length - 1 ? " last" : ""))).join("") + `<div class="ichoices">${ch}</div>`;
    L.querySelectorAll(".ichoices button[data-id]").forEach(b => { b.onclick = () => onAction(b.getAttribute("data-id")); });
    keepOrSnap(L, lines.length + "|" + (lines[lines.length - 1] || "") + "|" + ch.length, top); }
  P.classList.toggle("hidden", !d); if (!d) return;
  const id = t.npc, r = npcRec(id), tags = [];
  if (isWanted("crown")) tags.push(US.tWanted);
  if (misnamed() && !npcKnowsYou(id)) tags.push(US.tMisnames(perceivedName())); else if (npcKnowsYou(id)) tags.push(US.tKnowsName);
  if (d.attracted && npcWants(id)) tags.push(US.tAttracted); if ((r.lust || 0) >= 30) tags.push(US.tInterested);
  const fac = d.faction && FACTIONS[d.faction] ? `${esc(FACTIONS[d.faction])} · ${esc(repWord(((state.rep || {})[d.faction]) || 0))}` : esc(US.noFaction);
  P.innerHTML = `<h3>${esc(npcName(id))} <span class="tp-lv">${esc(US.lv(d.level || 1))}</span></h3>
    <div class="small tp-desc">${esc(prose(d.desc || US.npcDescNone))}</div>
    <div class="small tp-row"><span>${fac}</span><span class="tp-rel">${esc(relWord(r.affection || 0))}</span></div>
    ${tags.length ? `<div class="tp-tags">${tags.map(x => `<span>${esc(x)}</span>`).join("")}</div>` : ""}
    <div class="tp-btns"><button data-peek="look">${US.peek.look}</button><button data-peek="smell">${US.peek.smell}</button><button data-peek="compare">${US.peek.compare}</button></div>`;
  P.querySelectorAll("[data-peek]").forEach(b => { b.onclick = () => talkPeek(b.getAttribute("data-peek")); });
}
function renderCombat() {
  const cb = state.combat, show = state.mode === "combat" && cb;
  ["combatPanel", "combatLog", "handbar"].forEach(id => $(id).classList.toggle("hidden", !show));
  if (!show) return;
  const e = cb.enemy, me = cb.me, def = ENEMIES[cb.enemyId], L = def.lust;
  const lustInfo = L.max <= 0 ? `<div class="small">${US.foeLustImmune}${dbgView() ? " " + esc(L.note) : ""}</div>`   // trait notes and the attraction line: Debug view only
    : bar(US.foeLustBar, e.lust, e.lustMax, "f-lust") + (!dbgView() ? "" : `<div class="small">${L.resist >= 0.5 ? US.resistsLust : L.resist < 0 ? US.weakToLust : US.normalLust}${L.likes.length ? ` · ${US.likes}: ` + L.likes.join(", ") : ""}${L.dislikes.length ? ` · ${US.dislikes}: ` + L.dislikes.join(", ") : ""}. ${esc(L.note)}</div>`);
  const att = attractedTo(state.player, cb.body), orientInfo = att === null || !dbgView() ? "" : `<div class="small">${att ? US.attracted((1 + ORIENT_MULT).toFixed(1)) : US.notAttracted((1 - ORIENT_MULT).toFixed(1))}</div>`;
  const pl = e.plan, big = pl && (pl.windup || pl.fire);
  $("combatPanel").innerHTML = `<h3>${esc(e.name)}${e.block ? " &nbsp;" + US.guard(e.block) : ""}</h3>${bar(US.hp, e.hp, e.maxHp, "f-hp")}${lustInfo}${orientInfo}${iconsHtml(statusIcons(e))}<div class="intent${big ? " big" : ""}">${US.next}: ${esc(planText(e))}</div><button id="btnLookFoe" style="margin-top:6px">${esc(US.lookAt(def.name))}</button>`;
  $("btnLookFoe").onclick = () => showFoeLook(cb.enemyId, cb.body);
  const lines = (cb.log || []).slice(-40), CL = $("combatLog"), top = CL.scrollTop;
  CL.innerHTML = `<h3>${US.combatLog}</h3>` + lines.map(m => `<p class="${/^You play /.test(m) ? "me" : ""}">${fmt(m)}</p>`).join("");
  keepOrSnap(CL, (cb.log || []).length + "|" + (lines[lines.length - 1] || ""), top);
  { const dr = (me.fightStats || {}).will || 0; $("energyOrb").textContent = willOf(state.player); $("orbLbl").textContent = US.mentalLbl + (dr < 0 ? " " + dr : ""); } $("blockTxt").textContent = US.block + " " + me.block;
  $("energy").title = US.mentalTip;
  const ts = takeoverStats(cb), lvl = cb.takeLevel || 0;
  $("tkMeter").innerHTML = `${US.takeover} <b>${lvl}/${TAKEOVER_MAX}</b> &middot; ${US.takeoverSwapped(ts.swapped, ts.total)}<div class="pips">${Array.from({ length: TAKEOVER_MAX }, (_, i) => `<i class="${i < lvl ? "on" : ""}"></i>`).join("")}</div>${iconsHtml(statusIcons(me))}`;
  $("pileTxt").innerHTML = `<span>${US.draw} ${me.draw.length}</span><span>${US.discard} ${me.discard.length}</span><span>${US.exhaust} ${me.exhaust.length}</span><span>${US.turn} ${cb.turn}</span>`;
  const hand = $("hand"); hand.innerHTML = "";
  me.hand.forEach((id, i) => hand.appendChild(cardEl(id, i, cb)));
  (cb.dissolve || []).forEach(x => { if (x.side === "me" && hand.children[x.i] && me.hand[x.i] === x.to) overlayOld(hand.children[x.i], x.from); });
  cb.flash = []; cb.dissolve = [];
  const avail = hand.clientWidth, n = me.hand.length, cardW = isPc98() ? PC98_CARD_W() : 100, gap = 6;
  if (avail > 0 && n > 1 && n * cardW + (n - 1) * gap > avail) {   // more cards than fit: overlap them, never scroll
    const over = Math.ceil((n * cardW + (n - 1) * gap - avail) / (n - 1));
    [...hand.children].forEach((c, i) => { c.style.marginLeft = i ? "-" + over + "px" : "0"; });
  }
  $("endTurn").textContent = US.pass; $("endTurn").title = US.passTip;
  $("endTurn").onclick = () => { endTurn(); render(); };
}
// ---- event hand: its own container and classes (never shares #hand / .card with combat)
const RARITY_GLYPH = { common: "\u25C7", local: "\u2302", timed: "\u25F7", unique: "\u2605", fixed: "\u263C", ambush: "\u2694" };
const clip = s => (s.length > 120 ? s.slice(0, 118).replace(/\s+\S*$/, "") + "..." : s);
// Event card titles: up to two lines; longer titles step down a size so every title in the data fits the field (see .ecard .et in the CSS)
const titleFit = t => (String(t || "").length > 22 ? " xlong" : String(t || "").length > 14 ? " long" : "");
// Heavy content (event field warn): its own colour (.ecard.warn) and a corner symbol per kind; the word for it is on hover only
const WARN_GLYPH = { tf: "\u25C8", badend: "\u2620", kink: "\u2665" };
function eventCardEl(opts) {
  const d = document.createElement("div");
  d.className = "ecard " + opts.cls + (opts.sea ? " sea" : "") + (opts.warn ? " warn" : "") + (opts.disabled ? " cant" : "");   // sea: a blue frame, a wave glyph and a Sea label (events at sea, an event with sea: true, a fight at sea)
  d.innerHTML = `<div class="eh">${opts.h == null ? "" : opts.h + "h"}</div>${opts.warn ? `<div class="ewarn" title="${esc(US.warnTip[opts.warn] || "")}">${WARN_GLYPH[opts.warn] || "!"}</div>` : ""}<div class="eband">${opts.sea ? US.seaWave + " " : ""}${esc(opts.label || (opts.sea ? US.seaBand : ""))}</div><div class="et${titleFit(opts.title)}">${esc(opts.title)}</div><div class="eart"${!opts.sea && US.rarityTip[opts.cls] ? ` title="${esc(US.rarityTip[opts.cls])}"` : ""}>${opts.sea ? US.seaWave : RARITY_GLYPH[opts.cls] || ""}</div>
    <div class="etx">${esc(opts.text)}</div><div class="ebad">${(opts.badges || []).map(b => `<span class="${/Corruption/.test(b) ? "corr" : ""}">${esc(b)}</span>`).join("")}</div><div class="esrc">${esc(opts.src)}</div>`;
  d.title = opts.h == null ? opts.title : opts.title + " (" + (opts.label ? opts.label + ", " : "") + opts.h + " hours)" + (opts.warn ? " " + (US.warnTip[opts.warn] || "") : "");
  d.onclick = opts.onclick; return d;
}
function showMap() {   // the island map (Phase D): places you know, where people are, what is left to find, your leads. A place you can walk to has a Go button.
  if (!state.loc || state.voyage) return; const M = mapData();
  overlay(`<h2>${esc(M.island)}</h2><div class="small">${esc(US.mapWeather(M.weather))}</div>` +
    M.rows.map(r => `<div class="mrow"><span>${esc(r.name)}${r.danger ? ` <span class="danger">${esc(r.danger)}</span>` : ""}${r.people.length ? ` &middot; ${esc(r.people.join(", "))}` : ""}</span>${r.here ? `<b>${US.mapHere}</b>` : r.go ? `<button data-go="${r.id}">${US.mapGo}${r.h ? ` (${r.h}h)` : ""}</button>` : `<b class="small">${esc(r.why || "")}</b>`}</div>`).join("") +
    (M.hidden ? `<p class="small">${esc(US.mapHidden(M.hidden))}</p>` : "") +
    (M.leads.length ? `<h3>${US.mapLeads}</h3>` + M.leads.map(l => `<p class="small">${fmt(l)}</p>`).join("") : "") +
    `<button id="ovClose" style="margin-top:6px">${US.close}</button>`, () => { $("ovClose").onclick = closeOverlay;
      document.querySelectorAll("#overlayBox [data-go]").forEach(b => { b.onclick = () => { closeOverlay(); goArea(b.getAttribute("data-go")); render(); }; }); });
}
function showFoeLook(id, body) {   // "Look at" a foe: third person, the same part model as you
  const L = foeLook(id, body);
  overlay(`<h2>${esc(L.name)}</h2><div class="small" style="font-family:var(--font-inline)" id="foeSub">${esc(L.species)}, ${esc(L.archetype)}, ${esc(L.sex)}</div>
    <div id="foeLook">${L.paras.map(p => `<p>${fmt(p)}</p>`).join("")}</div>
    <div class="small look-measure" style="font-family:var(--font-inline)">${L.parts.map(r => `<div class="mrow"><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join("")}</div>
    <div class="small look-measure" id="foeMeasure" style="font-family:var(--font-inline);margin-top:8px">${L.rows.map(r => `<div class="mrow"><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join("")}</div>
    <p class="small" style="font-family:var(--font-inline)" id="foeFlags">${dbgView() ? (L.flags.length ? US.flags + ": " + esc(L.flags.join(", ")) + "." : US.noFlags) + " " + US.reason + ": " + esc(L.reason) + "." : ""}</p>
    <button id="ovClose" style="margin-top:6px">${US.close}</button>`, () => { $("ovClose").onclick = closeOverlay; });
}
function renderEvents() {
  const bar = $("eventbar"), h = state.mode === "explore" ? curHand() : null;
  bar.classList.toggle("hidden", !h);
  if (!h) return;
  const sea = !!state.voyage, I = state.loc ? ISLANDS[state.loc] : null, A = sea ? SEA : (I ? I.areas[state.area] : SEA);
  const place = sea ? `<b>${US.atSea}</b> &middot; ${esc(ISLANDS[state.voyage.from].short)} to ${esc(ISLANDS[state.voyage.dest].short)}` : h.kind === "ship" ? `<b>${US.yourShip}</b> &middot; ${US.dockedAt} ${esc(I.name)}` : `<b>${esc(I.name)}</b> &middot; ${esc(A.name)}`;
  $("eventStrip").innerHTML = isPc98() ? (h.kind === "ambush" ? `<span class="trouble">${US.troubleFinds}</span>` : "")   // PC-98: the top bar already shows place and time
    : `${place} &nbsp;|&nbsp; ${esc(timeText())}` + (h.kind === "ambush" ? ` <span class="trouble">${US.troubleFinds}</span>` : "");
  $("eventStrip").classList.toggle("hidden", isPc98() && h.kind !== "ambush");
  const box = $("eventHand"); box.innerHTML = "";
  const srcName = sea ? US.atSea : I.name + " · " + A.name;
  if (h.kind === "ship") {
    SHIP.slots.forEach(s => box.appendChild(eventCardEl({ cls: "common", label: US.ship, title: s.name, h: 0, text: s.text, badges: [US.notBuilt], src: US.yourShip, disabled: true, onclick: () => {} })));
    $("eventExtra").innerHTML = "";
  } else if (h.kind === "ambush") {
    const def = ENEMIES[h.enemy];
    box.appendChild(eventCardEl({ cls: "ambush", sea, label: US.fight, title: US.fightFoe(def.name), h: 1, text: clip(unlore(def.desc)), badges: [US.fight], src: srcName, onclick: () => { fightAmbush(); render(); } }));
    if (h.escape) box.appendChild(eventCardEl({ cls: "common", label: US.escape, title: h.escape.text, h: h.escape.h || 1, text: US.escapeText, badges: h.escape.check ? [US.checkBadge(STAT_NAMES[h.escape.check.stat], h.escape.check.dc, Math.round(checkChance(h.escape.check.stat, h.escape.check.dc) * 100))] : [], src: srcName, onclick: () => { escapeAmbush(); render(); } }));
    $("eventExtra").innerHTML = "";   // no "Look at" on the Trouble card (it is in the fight's foe panel)
  } else {
    h.cards.forEach((id, i) => { const e = EVENTS[id];
      box.appendChild(eventCardEl({ cls: e.r, sea: sea || e.at === "sea" || !!e.sea, label: dbgView() ? RARITY_LABEL[e.r] : "", warn: e.warn, title: e.title, h: e.h || 1, text: e.blurb ? unlore(e.blurb) : clip(unlore(e.text).replace(/\n[\s\S]*$/, "").replace(/^"[\s\S]*$/, "")), badges: (e.hours ? [US.openHours(e.hours.from, e.hours.to)] : e.time ? [e.time.join("/") + US.only] : []).concat(h.left && h.left[i] != null ? [US.leavesIn(h.left[i])] : [], eventBadges(id)),
        src: e.r === "common" ? (sea ? US.atSea : US.anywhere) : sea ? US.onRoute : I.areas[e.area || state.area].name + (e.area ? "" : US.island), onclick: () => { pickEvent(i); render(); } })); });
    if (!h.cards.length) box.appendChild(eventCardEl({ cls: "empty", label: "", title: US.emptyTitle, h: null, text: (!sea && flavourLine(true)) || US.emptyText, badges: [], src: srcName, disabled: true, onclick: () => {} }));   // nothing left here: the wait / rest button below still works
    if (isPc98()) {   // PC-98: a small corner button that lets an hour pass (REST stays in the COMMAND strip)
      $("eventExtra").innerHTML = sea ? "" : `<button id="btnWait" class="waitbtn" title="${esc(US.waitTip)}" aria-label="${esc(US.waitTip)}">${esc(US.waitIcon)}</button>`;
      if (!sea) $("btnWait").onclick = () => { pcPerson = null; waitHour(); render(); };
    } else { $("eventExtra").innerHTML = sea ? "" : `<button id="btnRest">${US.rest(REST_HOURS)}</button>`; if (!sea) $("btnRest").onclick = () => { rest(); render(); }; }
  }
}
// Scene progression as a row of pseudo-cards under the main text (events, intro, combat aftermath, Continue, a new run after a bad end).
// The side menu keeps travel, locations, the ship and Look at yourself.
function createNameField() {   // tiny inline name field on the Name and pronouns step
  const o = state.create && state.create.opts; if (!createNeedsName()) return "";
  return `<label class="cname">${esc(US.name)} <input type="text" id="cName" maxlength="24" value="${esc(o.name || "")}" placeholder="${esc(US.create.namePh)}"></label>`;
}
function renderChoices() {
  const bar = $("choicebar"), box = $("choiceCards"), scene = state.mode === "scene", end = state.mode === "end", create = state.mode === "create", talk = state.mode === "talk";
  const show = (scene || end || create) && !isPc98();   // talk choices (and in PC-98, scene / creation choices too) are inline in the transcript (renderLog)
  bar.classList.toggle("hidden", !show); box.innerHTML = ""; if (!show) return;
  const items = end ? endItems()
    : create ? createChoices().map(c => ({ id: "cc:" + c.id, text: c.text, ok: true, why: "", cls: c.id === "confirm" ? "cont" : "", badges: [] }))
    : sceneChoices().map(c => ({ id: "c" + c.i, text: c.text, ok: c.ok, why: c.why, cls: c.text === "Continue" ? "cont" : "",
      badges: (c.check ? [US.checkBadge(c.check.label, c.check.dc, c.check.pct)] : []).concat(c.h ? [`+${c.h}h`] : [], c.corr ? [`+${c.corr} Corruption`] : []) }));
  if (create) box.insertAdjacentHTML("beforeend", createNameField());
  items.forEach(c => { const b = document.createElement("button"); b.className = "pcard " + c.cls; b.setAttribute("data-id", c.id); if (!c.ok) b.disabled = true;
    b.innerHTML = `<div class="ptx">${lore(esc(c.text))}</div>${c.badges.length ? `<div class="pbad">${c.badges.map(x => `<span class="${/Corruption/.test(x) ? "corr" : ""}">${esc(x)}</span>`).join("")}</div>` : ""}${c.ok ? "" : `<div class="pwhy">${esc(c.why)}</div>`}`;
    b.onclick = () => onAction(c.id); box.appendChild(b); });
}
function renderActions() {
  const A = $("actions"); let h = "";
  const btn = (txt, why, id, cls, corrN) => `<button class="abtn ${cls || ""}" data-id="${id}" ${why ? "disabled" : ""}>${esc(txt)}${corrN ? ` <span class="corr">[+${corrN} Corruption]</span>` : ""}${why ? `<span class="why">${esc(why)}</span>` : ""}</button>`;
  if (state.mode === "end") {
    const e = BAD_ENDS[state.endId];
    A.innerHTML = `<h3>${esc(e.title)}</h3>`;   // the bad end text itself is in the log (badEnd)
  } else if (state.mode === "combat") {
    A.innerHTML = `<h3>${US.combat}</h3>${dbgNote(corr(US.combatHelp) + " " + US.combatHelp2)}${canFlee() ? btn(US.flee(statOf(state.player, "grace") + statOf(state.player, "luck")), null, "flee") : `<p class="small">${US.noFlee}</p>`}<button class="abtn" data-id="surrender">${surrenderArmed ? US.surrenderConfirm : US.surrender}</button>`;
  } else if (state.mode === "talk") {
    A.innerHTML = `<h3>${US.talking}</h3>`;
  } else if (state.mode === "scene" || state.mode === "create") {
    A.innerHTML = `<h3>${state.mode === "create" ? US.whoTitle : US.choose}</h3>`;
  } else if (inAmbush()) {
    A.innerHTML = `<h3>${US.trouble}</h3>`;   // an ambush offers only the fight and, if you qualify, the escape (both are cards)
  } else if (isPc98()) {
    A.innerHTML = "";   // PC-98: walking, services, the ship and yourself live in PLACES / PEOPLE / HERE and the COMMAND strip (src/ui_pc98.js)
  } else if (state.voyage) {
    A.innerHTML = `<h3>${US.atSea}</h3>` + `<h3 style="margin-top:12px">${US.yourself}</h3>` + btn(US.masturbate(Math.round(state.player.lust)), relieveWhy(state.player), "relieve", "relieve");
  } else if (state.aboard) {
    const sea = seaOptions();
    A.innerHTML = `<h3>${US.yourShip}</h3>` + btn(US.sleepBunk(SHIP.sleepHours), null, "shipsleep") + btn(US.lookSelf, null, "lookself") +
      btn(US.masturbate(Math.round(state.player.lust)), relieveWhy(state.player), "relieve", "relieve") +
      `<h3 style="margin-top:12px">${US.setSail}</h3>` + sea.map(t => btn(US.sailTo(t.name, t.h), t.why, "t" + t.dest)).join("") +
      `<h3 style="margin-top:12px">${US.ashore}</h3>` + btn(US.disembark(ISLANDS[state.loc].areas[ISLANDS[state.loc].dock].name.toLowerCase()), null, "disembark");
  } else {
    const sv = serviceActions(), ar = areaOptions();
    A.innerHTML = (sv.length ? `<h3>${US.services}</h3>` + sv.map(a => btn(a.text + (a.h ? " (" + a.h + "h)" : ""), a.why, a.kind === "hunt" ? "hunt:" + a.key : a.kind === "talk" ? "talk:" + a.npc + ":" + a.conv : a.kind === "board" ? "board" : a.kind === "explore" ? "explore" : a.kind === "voy" ? "voy:" + a.dest : a.kind === "charter" ? "charter:" + a.dest : "s" + a.i)).join("") : "") +
      (ar.length ? `<h3 style="margin-top:12px">${US.walk}</h3>` + ar.map(a => a.back ? btn(a.text + " (" + a.h + "h)", null, "delveback") : btn(US.goTo(a.name, a.h) + (a.danger ? " · " + a.danger : ""), a.why || null, "g" + a.id)).join("") : "") +
      btn(US.lookAround, null, "lookaround") + btn(US.mapBtn, null, "map") +
      (npcAround().length ? `<h3 style="margin-top:12px">${US.aroundH}</h3>` + npcAround().map(n => `<div class="small">${esc(n.here ? n.name : US.elsewhere(n.name, n.areaName))}</div>`).join("") : "") +
      `<h3 style="margin-top:12px">${US.yourself}</h3>` + btn(US.masturbate(Math.round(state.player.lust)), relieveWhy(state.player), "relieve", "relieve");
  }
  if (isPc98() && state.mode === "combat") A.innerHTML = dbgView() ? `<h3>${US.combat}</h3>${dbgNote(corr(US.combatHelp) + " " + US.combatHelp2)}` : "";   // flee and surrender sit by End Turn
  if (debugOn && devMode()) A.innerHTML += debugHtml();
  A.classList.toggle("hidden", isPc98() && !A.innerHTML);
  A.querySelectorAll("button[data-id]").forEach(b => { b.onclick = () => onAction(b.getAttribute("data-id")); });
  if (debugOn && devMode()) wireDebug();
}
function onAction(id) {
  if (typeof pcTab !== "undefined" && isPc98()) pcTab = "story";   // narrow screens: after any action, show the text
  if (id === "load") return showSaves(null);
  if (id === "endmore") return endContinue();
  if (id === "rescue") return endRescue();   // after a bad end: the primary button
  if (id === "new") return startNew();
  if (id.slice(0, 3) === "cc:") { chooseCreate(id.slice(3)); render(); return; }
  if (id !== "surrender") surrenderArmed = false;
  if (id === "surrender") { if (!surrenderArmed) { surrenderArmed = true; clearTimeout(surrenderTimer); surrenderTimer = setTimeout(() => { surrenderArmed = false; render(); }, 4000); render(); return; } surrenderArmed = false; surrender(); }   // first click arms, second confirms
  else if (id === "flee") flee();
  else if (id.startsWith("hunt:")) doHunt(id.slice(5));
  else if (id.startsWith("charter:")) charter(id.slice(8));
  else if (id.startsWith("talk:")) { const [, n, cv] = id.split(":"); startTalk(n, cv); }
  else if (id === "lookaround") lookAround();
  else if (id === "map") { showMap(); return; }
  else if (id === "explore") explore();
  else if (id.startsWith("voy:")) quickSail(id.slice(4));
  else if (id[0] === "d" && /^d\d+$/.test(id)) chooseTalk(+id.slice(1));
  else if (id === "relieve") doRelieve();
  else if (id === "board") boardShip();
  else if (id === "disembark") disembark();
  else if (id === "shipsleep") shipSleep();
  else if (id === "lookself") { showLook(); return; }
  else if (id[0] === "c") chooseScene(+id.slice(1));
  else if (id[0] === "s") doService(+id.slice(1));
  else if (id === "delveback") delveBack();
  else if (id[0] === "g") goArea(id.slice(1));
  else if (id[0] === "t") sail(id.slice(1));
  render();
}
function render() {
  if (!state) return;
  hideTip();   // a re-render can remove the hovered card (combat end, panel switch), so never leave its tooltip floating
  delveSettle();   // a finished delve step: deeper by 1, logged after the event / encounter text
  if (state.mode === "explore") curHand();   // settles a finished voyage before anything is drawn
  endMoreCheck();   // a bad end's continuation scene has finished: back to the end screen
  noteDeckChanges();   // a TF that changed your deck logs it before the log is drawn
  renderSheet(); renderLog(); renderCombat(); renderTalkPanel(); renderChoices(); renderEvents(); renderActions();
  if (isPc98()) renderPc98();
  if (typeof autosaveTick === "function") autosaveTick();
  showBanner(); if ((state.reveal || []).length && !($("reveal") && $("reveal").className === "show")) showReveal();
  $("btnDebug").classList.toggle("hidden", !devMode());
  $('hdrVer').textContent = US.version(GAME_VERSION.replace(/\.0$/, ''));
}

// ---- overlays
function overlay(html, wire) { $("overlayBox").innerHTML = html; $("overlay").classList.remove("hidden"); if (wire) wire(); }
function closeOverlay() { $("overlay").classList.add("hidden"); }
// "Look at yourself": a menu with sub-buttons (tabs): Appearance, Measurements, Records. Everything read-only.
const LOOK_TABS = ["body", "measure", "deck", "records", "pack"].map(id => [id, US.tabs[id]]);
function packHtml() {
  const p = state.player, have = Object.keys(p.items).filter(id => p.items[id] > 0 && ITEMS[id]), gear = p.gear || [];
  if (!have.length && !gear.length) return `<p class="small" style="font-family:var(--font-inline)" id="pack">${US.packEmpty}</p>`;
  const row = (inner, btn) => `<div class="packrow" style="display:flex;gap:10px;align-items:center;border-bottom:1px solid var(--c-ui-packrow-border);padding:6px 0"><div style="flex:1">${inner}</div>${btn}</div>`;
  const gearRows = gear.map(g => { const it = ITEMS[g.id], card = g.on ? p.deck.find(x => x.item === g.u) : g.card, why = g.on ? (state.mode === "combat" ? US.notNow : null) : equipWhy(p, g);
    const sl = it.equip.wear ? ` <span class="small">(${esc(US.clothSlot[g.slot || it.equip.slot || "upper"] || US.clothSlot.acc)})</span>` : "";
    return row(`<b>${esc(it.name)}</b>${sl}${card ? ` <span class="small">${esc(US.gives(card.id))}</span>` : ""}<div class="small">${esc(it.text.replace(/^\[placeholder item\]\s*/, ""))}</div>`,
      `<button data-gear="${g.u}"${why ? ` disabled title="${esc(why)}"` : ""}>${it.equip.wear ? (g.on ? US.unwear : US.wear) : (g.on ? US.unequip : US.equip)}</button>`); });
  return `<div id="pack" style="font-family:var(--font-inline)">${gearRows.join("")}${have.map(id => { const it = ITEMS[id];
    return row(`<b>${esc(it.name)}</b> <span class="small">x${p.items[id]}</span><div class="small">${esc(it.text.replace(/^\[placeholder item\]\s*/, ""))}</div>`,
      itemUsable(id) ? `<button data-use="${id}"${state.mode === "explore" ? "" : " disabled"} title="${state.mode === "explore" ? "" : US.notNow}">${US.use}</button>` : ""); }).join("")}</div>`;
}
// A small faded explainer line: Debug view only (the game is learned by playing; see docs/FORMATS.md)
const dbgNote = s => (dbgView() ? `<p class="small">${s}</p>` : "");
function deckHtml() {   // SELF > Deck: the stored card instances, with their item, and protected / locked chips
  const p = state.player, charm = (p.gear || []).find(g => g.on && ITEMS[g.id].equip.protect);
  return `<div id="deckList" style="font-family:var(--font-inline)">${dbgNote(esc(US.handSizeIs(handSize(p))))}<div class="decklist">${(p.deck || []).map(inst => {
    const g = inst.item && gearOf(p, inst.item), lk = lockedBy(p, inst), prot = protectedInst(p, inst);
    const chips = [g ? `<span class="chip">${esc(ITEMS[g.id].name)}</span>` : "", inst.from ? `<span class="chip">${esc(US.chipWas(inst.from))}</span>` : "",
      prot ? `<span class="chip prot">${US.chipProt}</span>` : "", lk ? `<span class="chip lock" data-tip="curse:${esc(lk)}">${US.chipLock}</span>` : ""].join("");
    return `<div class="dslot"><div class="card mini ${cardType(inst.id)}" data-tip="card:${esc(inst.id)}">${cardFace(inst.id)}</div><div class="dchips">${chips}${charm && !prot ? `<button class="wardbtn" data-ward="${charm.u}:${inst.u}">${US.ward}</button>` : ""}</div></div>`; }).join("")}</div></div>`;
}
// The character sheet's rule under the name: a manuscript-style rubricated line with a small pixel ornament in tarnished gold (crisp pixels, no smoothing)
const RUBRIC = `<div class="rubric" aria-hidden="true"><span class="rl"></span><svg width="45" height="11" viewBox="0 0 15 11" shape-rendering="crispEdges">
  <rect x="7" y="0" width="1" height="1" fill="#a8893a"/><rect x="6" y="1" width="3" height="1" fill="#a8893a"/><rect x="5" y="2" width="5" height="1" fill="#a8893a"/>
  <rect x="4" y="3" width="2" height="1" fill="#a8893a"/><rect x="7" y="3" width="1" height="1" fill="#8b2a1f"/><rect x="9" y="3" width="2" height="1" fill="#a8893a"/>
  <rect x="2" y="4" width="3" height="1" fill="#6b5a2a"/><rect x="6" y="4" width="3" height="1" fill="#8b2a1f"/><rect x="10" y="4" width="3" height="1" fill="#6b5a2a"/>
  <rect x="0" y="5" width="3" height="1" fill="#a8893a"/><rect x="5" y="5" width="5" height="1" fill="#8b2a1f"/><rect x="12" y="5" width="3" height="1" fill="#a8893a"/>
  <rect x="2" y="6" width="3" height="1" fill="#6b5a2a"/><rect x="6" y="6" width="3" height="1" fill="#8b2a1f"/><rect x="10" y="6" width="3" height="1" fill="#6b5a2a"/>
  <rect x="4" y="7" width="2" height="1" fill="#a8893a"/><rect x="7" y="7" width="1" height="1" fill="#8b2a1f"/><rect x="9" y="7" width="2" height="1" fill="#a8893a"/>
  <rect x="5" y="8" width="5" height="1" fill="#a8893a"/><rect x="6" y="9" width="3" height="1" fill="#a8893a"/><rect x="7" y="10" width="1" height="1" fill="#a8893a"/></svg><span class="rl"></span></div>`;
let lookTab = "body";
function lookContent(tab) {
  const d = derive(state.player);
  if (tab === "measure") return `<div class="small look-measure" id="measure" style="font-family:var(--font-inline)">${measurements().map(r => `<div class="mrow"><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join("")}</div>`;
  if (tab === "pack") return packHtml();
  if (tab === "deck") return deckHtml();
  if (tab === "records") return `<div style="font-family:var(--font-inline)" id="lookRecords">${recordsHtml()}</div>`;
  const who = `<p class="small" id="lookWho" style="font-family:var(--font-inline)">${esc(US.proLabel)}: <b>${esc(proLabel(state.player.pro))}</b>. ${esc(US.attractedTo)}: <b>${esc(ORIENTATIONS[state.player.orient] || state.player.orient)}</b>.</p>`;
  return `${perceivedName() ? `<p class="small" id="lookName" style="font-family:var(--font-inline)">${US.goBy} <b>${esc(nameNote() || perceivedName())}</b>.</p>${misnamed() && !mindTaken() ? `<p class="small" id="lookCalled" style="font-family:var(--font-inline)">${esc(US.knownAs(perceivedName()))}</p>` : ""}` : ""}${who}${describeBody().map(p => `<p>${fmt(p)}</p>`).join("")}${dbgView() ? `<p class="small" style="font-family:var(--font-inline)">${US.tags}: ${[...d.tags].join(", ")}</p>` : ""}`;
}
function showLook(tab) {
  if (!state) return;
  lookTab = LOOK_TABS.some(x => x[0] === tab) ? tab : (LOOK_TABS.some(x => x[0] === lookTab) ? lookTab : "body");
  overlay(`<h2>${esc(US.lookTitle(nameNote() || US.you))}</h2>${RUBRIC}<div class="small look-level">${levelHtml(state.player)}</div>
    <div class="looktabs">${LOOK_TABS.map(([id, label]) => `<button class="lookbtn${id === lookTab ? " on" : ""}" data-tab="${id}">${label}</button>`).join("")}</div>
    <div id="lookBody">${lookContent(lookTab)}</div><button id="ovClose" style="margin-top:10px">${US.close}</button>`, () => {
    $("ovClose").onclick = closeOverlay;
    $("overlayBox").querySelectorAll("[data-tab]").forEach(b => { b.onclick = () => showLook(b.getAttribute("data-tab")); });
    $("overlayBox").querySelectorAll("[data-use]").forEach(b => { b.onclick = () => { useItem(b.getAttribute("data-use")); render(); showLook("pack"); }; });
    $("overlayBox").querySelectorAll("[data-gear]").forEach(b => { b.onclick = () => { const u = b.getAttribute("data-gear"), g = gearOf(state.player, u); if (g.on) unequipGear(state.player, u); else equipGear(state.player, u); render(); showLook("pack"); }; });
    $("overlayBox").querySelectorAll("[data-ward]").forEach(b => { b.onclick = e => { e.stopPropagation(); const [gu, cu] = b.getAttribute("data-ward").split(":"); setProtect(state.player, gu, cu); showLook("deck"); }; });
  });
}
const showAppearance = () => showLook("body");
function settingsHtml() {
  return `<label>${US.setUnits} ${sel("sUnits", [["imperial", US.unitsImperial], ["metric", US.unitsMetric]], settings.units === "metric" ? "metric" : "imperial")} <span class="small">${US.unitsNote}</span></label>
    <label><input type="checkbox" id="sHide" ${settings.hideExplicit ? "checked" : ""}> ${US.setHide}</label>
    <label><input type="checkbox" id="sTheft" ${settings.noTheft ? "checked" : ""}> ${US.setTheft}</label>
    <label><input type="checkbox" id="sBad" ${settings.noBadEnds ? "checked" : ""}> ${US.setBad}</label>
    <label><input type="checkbox" id="sDev" ${settings.dev ? "checked" : ""}> ${US.setDev}</label>
    <label>${US.setTheme} ${sel("sTheme", [["pc98", US.themePc98], ["classic", US.themeClassic]], isPc98() ? "pc98" : "classic")}</label>
    <label>${US.setProse} ${sel("sProse", [["pixel", US.prosePixel], ["plain", US.prosePlain]], settings.proseFont === "plain" ? "plain" : "pixel")} <span class="small">${US.proseNote}</span></label>`;
}
function readSettings() { settings.hideExplicit = $("sHide").checked; settings.noTheft = $("sTheft").checked; settings.noBadEnds = $("sBad").checked; settings.dev = $("sDev").checked; settings.theme = $("sTheme").value; settings.proseFont = $("sProse").value; settings.units = $("sUnits").value; saveSettings(); applyTheme(); }
function showSettings() {
  overlay(`<h2>${US.settingsTitle}</h2>${settingsHtml()}<button id="ovClose">${US.done}</button>`,
    () => { $("ovClose").onclick = () => { readSettings(); closeOverlay(); render(); }; });
}
const sel = (id, opts, cur) => `<select id="${id}">${opts.map(([v, l]) => `<option value="${v}"${v === cur ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
const PRO_OPTS = US.proOpts;
const ORIENT_OPTS = Object.keys(ORIENTATIONS).map(k => [k, ORIENTATIONS[k]]);
function originStats(o) { return STATS.map(s => STAT_NAMES[s] + " " + ORIGINS[o].stats[s]).join(", "); }
const showCreation = () => { closeOverlay(); beginCreation(); render(); };   // Menu > New: the clinical in-UI sequence (src/create.js), not a floating form
let sessionOpts = { sex: "f" };
function startNew() { newGame(sessionOpts); render(); }   // a New run after a bad end reuses the last confirmed character

// ---- debug (hidden behind the Debug toggle)
function debugHtml() {
  return `<div class="panel debugbox" style="margin-top:12px"><h3>Debug</h3>
    <button data-dbg="launcher" style="margin:4px 0">Open dev launcher</button>
    <div class="small">Shift form:</div>${Object.keys(FORMS).map(f => `<button data-dbg="form:${f}">${f}</button>`).join(" ")}
    <div class="small" style="margin-top:6px">Stats / items:</div>
    <button data-dbg="lust:+20">Lust +20</button> <button data-dbg="corr:+20">Corr +20</button> <button data-dbg="mental:-20">Will strain +5</button> <button data-dbg="coin:+50">+50 coin</button> <button data-dbg="stats:+10">All stats +10</button>
    <div class="small" style="margin-top:6px">Fight:</div>${Object.keys(ENEMIES).map(f => `<button data-dbg="fight:${f}">${f}</button>`).join(" ")}
    <div class="small" style="margin-top:6px">Force an ambush here:</div>${Object.keys(ENEMIES).map(f => `<button data-dbg="ambush:${f}">${f}</button>`).join(" ")}</div>`;
}
function wireDebug() {
  $("actions").querySelectorAll("[data-dbg]").forEach(b => b.onclick = () => {
    const [k, v] = b.getAttribute("data-dbg").split(":"), p = state.player;
    if (k === "launcher") { devLauncher(); return; }
    if (k === "form") devForm(v);
    else if (k === "lust") p.lust = clamp(p.lust + 20, 0, 99);
    else if (k === "corr") { p.corruption = clamp(p.corruption + 20, 0, 99); }
    else if (k === "mental") addStrain(5);
    else if (k === "coin") p.coin += 50;
    else if (k === "stats") STATS.forEach(s => { p.stats[s] = Math.max(0, p.stats[s] + 10); });
    else if (k === "fight") { if (state.mode !== "combat") startCombat(v); }
    else if (k === "ambush") { if (state.mode === "explore") debugAmbush(v); }
    render();
  });
}

// ---- boot
if (typeof window !== "undefined") {
  Object.defineProperties(FS, Object.getOwnPropertyDescriptors({ get state() { return state; }, get settings() { return settings; }, set settings(v) { settings = v; }, newGame, startCombat, playCard, endTurn, surrender, chooseScene, sceneChoices, doHunt, curHand, drawHand, pickEvent, fightAmbush, escapeAmbush, rest, goArea, areaOptions, serviceActions, doService, seaOptions, sail, moveTo, islandLock, islandNotes, eventBadges, eventEligible, inAmbush, showLook, devMode, boardShip, disembark, shipSleep, finishVoyage, foeLook, makeFoeBody, kinkLine, cardFlavor, kinkShare, addKink, removeKink, addLibido, doSwap, doSwapBack, artOf, makeAmbushBody, showFoeLook, randomKink,
    advance, dayNow, hourNow, todNow, todOf, timeText, dateText, statOf, addStat, checkChance, rollCheck, attractedTo, orientMult, recordLines, recordOverwritten, setCurrentRecord, checkOverwrite, makeCreature,
    runScene, applyFx, describeBody, prose, derive, getMods, deckIds, deriveDeck, genDeck, deckStepToward, applyKit, deckRoll, deckBreak, deckSync, addGear, equipGear, unequipGear, setGearSkill, setProtect, cleanseCard, poolEntries, handSize, transformToward, transformPart, setPart, swapBodies, makeCreature, raceLabel, gainCorruption, addLust, addMental,
    useItem, itemUsable, noteDeckChanges, statusIcons, cardTags, cardTip, statBonus, willOf, openLevelUp, levelPick, levelDrain, leaveLock, slotLocked, lore, tipHtml, startTalk, chooseTalk, talkChoices, endTalk, npcRec, npcPro, stageOf, npcWhere, npcsHere, meetNpc, speechRule, playerLine, goArea, areaOptions, lookAround, serviceActions, curThief, thiefFor, curScope, cockArea, fitState, prejudiceOf, nextScene, presentationOf, femOf, femWord, swellTick, swellReset, presentedPro, flee, canFlee, relieveWhy,
    saveGame, loadGame, migrate, updateTakeover, revertTakeover, takeoverLevel, takeoverStats, girthOf, ballOf, flareOf, bandOf, waistOf, hipsOf, bustOf, corr, fmt, doRelieve, relieveText, growBody, measurements, heightText, weightLb, cardType, cardSource, TYPE_LABEL, TYPE_GLYPH, genderOf, runGoal, goalOf, organFx, cocksOf, cockOf, pussyOf, ballsOf, rowsOf, buildOf, partOf, growValue, bodyWords,  checkEnds, checkCond, planText, enemyLustMult, isSexual, rand, render: typeof document !== "undefined" ? render : null,
    DATA: { DECK_TEMPLATES, CARD_POOLS, TAGS, LORE, LORE_AKA, BASE_SPARE, SPECIES_LABEL, TF_PRIORITY, START_ISLAND, KINKS, SHIP, SEA, TRAVEL, MAX_KINKS, KINK_REMOVE_COST, LIBIDO_BASE, LIB_HOURLY, LIB_SCENE_DIV, CURSES, ISLANDS, EVENTS, NOTES, ORIGINS, STATS, STAT_NAMES, ORIENTATIONS, SEA_HOURS, RARITY_W, RARITY_LABEL, EVENT_HAND_SIZE, REST_HOURS, OVERWRITE_CORR, ORIENT_MULT, START_HOUR, GAME_VERSION, TAKEOVER_LOSS, TAKEOVER_STEP, TAKEOVER_MAX, GENITAL_SHAPE, BUILD_RULES, BUILD_PRESETS, RELIEVE, ENDOW_BASE, ENDOW_FLOORS, CUPS, WILL_BREAK, ATTUNE_PARTS, TF_CURSES, TF_PRESSURE_THRESHOLD, MAX_CURSES, CARDS, PARTS, FORMS, ENEMIES, SCENES, BASE_DECK, BAD_ENDS, ITEMS, SAVE_VERSION, SAVE_KEY }, addCurse, removeCurse, applyPressure, checkTfThresholds, addLustFn: addLust, applyCardFn: applyCard, endTurnFn: endTurn, playCardFn: playCard }));
  window.FS = FS;
}

